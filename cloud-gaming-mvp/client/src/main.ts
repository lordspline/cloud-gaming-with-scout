import { WebRTCClient } from './webrtc-client';
import { SignalingClient } from './signaling-client';
import { InputHandler } from './input-handler';
import { UI } from './ui';

class CloudGamingClient {
    private webrtcClient: WebRTCClient;
    private signalingClient: SignalingClient;
    private inputHandler: InputHandler;
    private ui: UI;

    constructor() {
        console.log('Initializing Cloud Gaming Client v0.1.0');
        
        this.ui = new UI();
        this.signalingClient = new SignalingClient('ws://localhost:8080/ws');
        this.webrtcClient = new WebRTCClient(this.signalingClient);
        this.inputHandler = new InputHandler(this.webrtcClient);
        
        this.setupEventHandlers();
        this.ui.updateStatus('Ready to connect');
        
        console.log('Cloud Gaming Client initialized successfully');
    }

    private setupEventHandlers() {
        // WebRTC events
        this.webrtcClient.onRemoteStream = (stream: MediaStream) => {
            this.ui.setVideoStream(stream);
            this.ui.updateStatus('Connected - Streaming active');
            this.ui.hideVideoOverlay();
        };

        this.webrtcClient.onConnectionStateChange = (state: string) => {
            this.ui.updateConnectionStatus(state);
            console.log('WebRTC connection state:', state);
        };

        this.webrtcClient.onDataChannelOpen = () => {
            this.inputHandler.enable();
            console.log('Input handling enabled');
        };

        // Signaling events
        this.signalingClient.onConnected = () => {
            this.ui.updateStatus('Signaling connected');
            console.log('Signaling server connected');
        };

        this.signalingClient.onDisconnected = () => {
            this.ui.updateStatus('Signaling disconnected');
            console.log('Signaling server disconnected');
        };

        // UI events
        this.ui.onConnect = async () => {
            await this.connect();
        };

        this.ui.onDisconnect = () => {
            this.disconnect();
        };
    }

    private async connect() {
        try {
            this.ui.updateStatus('Connecting...');
            this.ui.setConnectButtonEnabled(false);
            
            console.log('Starting connection process...');
            
            await this.signalingClient.connect();
            await this.webrtcClient.connect();
            
            this.ui.setDisconnectButtonEnabled(true);
            
        } catch (error) {
            console.error('Connection failed:', error);
            this.ui.updateStatus(`Connection failed: ${error}`);
            this.ui.setConnectButtonEnabled(true);
        }
    }

    private disconnect() {
        console.log('Disconnecting...');
        
        this.inputHandler.disable();
        this.webrtcClient.disconnect();
        this.signalingClient.disconnect();
        
        this.ui.setVideoStream(null);
        this.ui.showVideoOverlay();
        this.ui.updateStatus('Disconnected');
        this.ui.setConnectButtonEnabled(true);
        this.ui.setDisconnectButtonEnabled(false);
        this.ui.updateConnectionStatus('Not connected');
        
        console.log('Disconnected successfully');
    }
}

// Initialize the client when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CloudGamingClient();
});