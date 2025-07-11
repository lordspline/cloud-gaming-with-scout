import { SignalingClient, SignalingMessage } from './signaling-client';

export class WebRTCClient {
    private pc: RTCPeerConnection;
    private signalingClient: SignalingClient;
    private dataChannel?: RTCDataChannel;

    public onRemoteStream?: (stream: MediaStream) => void;
    public onConnectionStateChange?: (state: string) => void;
    public onDataChannelOpen?: () => void;

    constructor(signalingClient: SignalingClient) {
        this.signalingClient = signalingClient;
        
        // Create peer connection with STUN servers
        this.pc = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        });

        this.setupPeerConnection();
        this.setupSignalingHandlers();
    }

    private setupPeerConnection() {
        // Handle incoming video tracks
        this.pc.ontrack = (event) => {
            console.log('Received remote track:', event.track.kind);
            if (event.streams.length > 0) {
                this.onRemoteStream?.(event.streams[0]);
            }
        };

        // Handle ICE candidates
        this.pc.onicecandidate = (event) => {
            if (event.candidate) {
                console.log('Sending ICE candidate');
                this.signalingClient.send({
                    type: 'ice-candidate',
                    candidate: JSON.stringify(event.candidate.toJSON()),
                    session_id: 'default'
                });
            }
        };

        // Handle connection state changes
        this.pc.onconnectionstatechange = () => {
            const state = this.pc.connectionState;
            console.log('WebRTC connection state:', state);
            this.onConnectionStateChange?.(state);
        };

        // Handle data channels (for input)
        this.pc.ondatachannel = (event) => {
            const channel = event.channel;
            console.log('Received data channel:', channel.label);

            if (channel.label === 'input') {
                this.dataChannel = channel;

                channel.onopen = () => {
                    console.log('Input data channel opened');
                    this.onDataChannelOpen?.();
                };

                channel.onclose = () => {
                    console.log('Input data channel closed');
                };
            }
        };
    }

    private setupSignalingHandlers() {
        this.signalingClient.onMessage = async (message: SignalingMessage) => {
            try {
                switch (message.type) {
                    case 'offer':
                        console.log('Received offer, creating answer');
                        const offer = JSON.parse(message.offer!);
                        await this.pc.setRemoteDescription(new RTCSessionDescription(offer));

                        const answer = await this.pc.createAnswer();
                        await this.pc.setLocalDescription(answer);

                        this.signalingClient.send({
                            type: 'answer',
                            answer: JSON.stringify(answer.toJSON()),
                            session_id: message.session_id
                        });
                        break;

                    case 'ice-candidate':
                        console.log('Received ICE candidate');
                        const candidate = JSON.parse(message.candidate!);
                        await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
                        break;
                }
            } catch (error) {
                console.error('Error handling signaling message:', error);
            }
        };
    }

    async connect() {
        console.log('Creating WebRTC offer');
        
        // Create offer and start connection
        const offer = await this.pc.createOffer({
            offerToReceiveVideo: true,
            offerToReceiveAudio: false
        });
        
        await this.pc.setLocalDescription(offer);

        this.signalingClient.send({
            type: 'offer',
            offer: JSON.stringify(offer.toJSON()),
            session_id: 'default'
        });
    }

    disconnect() {
        console.log('Closing WebRTC connection');
        
        this.dataChannel?.close();
        this.pc.close();
        
        // Recreate peer connection for next use
        this.pc = new RTCPeerConnection({
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        });
        
        this.setupPeerConnection();
    }

    sendInput(data: any) {
        if (this.dataChannel && this.dataChannel.readyState === 'open') {
            this.dataChannel.send(JSON.stringify(data));
        } else {
            console.warn('Cannot send input: data channel not open');
        }
    }

    getConnectionState(): RTCPeerConnectionState {
        return this.pc.connectionState;
    }
}