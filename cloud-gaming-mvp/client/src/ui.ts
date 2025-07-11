export class UI {
    private videoElement: HTMLVideoElement;
    private statusElement: HTMLElement;
    private connectBtn: HTMLButtonElement;
    private disconnectBtn: HTMLButtonElement;
    private videoOverlay: HTMLElement;
    private connectionStatus: HTMLElement;
    private latencyElement: HTMLElement;
    private qualityElement: HTMLElement;

    public onConnect?: () => void;
    public onDisconnect?: () => void;

    constructor() {
        this.videoElement = document.getElementById('gameVideo') as HTMLVideoElement;
        this.statusElement = document.getElementById('status') as HTMLElement;
        this.connectBtn = document.getElementById('connectBtn') as HTMLButtonElement;
        this.disconnectBtn = document.getElementById('disconnectBtn') as HTMLButtonElement;
        this.videoOverlay = document.querySelector('.video-overlay') as HTMLElement;
        this.connectionStatus = document.getElementById('connectionStatus') as HTMLElement;
        this.latencyElement = document.getElementById('latency') as HTMLElement;
        this.qualityElement = document.getElementById('quality') as HTMLElement;

        this.setupEventListeners();
        this.validateElements();
    }

    private validateElements() {
        const elements = [
            this.videoElement,
            this.statusElement,
            this.connectBtn,
            this.disconnectBtn,
            this.videoOverlay,
            this.connectionStatus,
            this.latencyElement,
            this.qualityElement
        ];

        for (const element of elements) {
            if (!element) {
                console.error('Required UI element not found');
                throw new Error('Failed to initialize UI: missing required elements');
            }
        }

        console.log('All UI elements found and validated');
    }

    private setupEventListeners() {
        this.connectBtn.onclick = () => {
            console.log('Connect button clicked');
            this.onConnect?.();
        };

        this.disconnectBtn.onclick = () => {
            console.log('Disconnect button clicked');
            this.onDisconnect?.();
        };

        // Show/hide overlay on video interactions
        this.videoElement.addEventListener('mouseenter', () => {
            if (this.videoElement.srcObject) {
                this.showVideoOverlay();
            }
        });

        this.videoElement.addEventListener('mouseleave', () => {
            if (this.videoElement.srcObject) {
                this.hideVideoOverlay();
            }
        });
    }

    updateStatus(message: string) {
        this.statusElement.textContent = message;
        
        // Update status color based on content
        this.statusElement.classList.remove('connected');
        if (message.toLowerCase().includes('connected') && 
            !message.toLowerCase().includes('disconnected')) {
            this.statusElement.classList.add('connected');
        }
        
        console.log('Status updated:', message);
    }

    setVideoStream(stream: MediaStream | null) {
        this.videoElement.srcObject = stream;
        
        if (stream) {
            console.log('Video stream set');
            this.videoElement.play().catch(console.error);
        } else {
            console.log('Video stream cleared');
        }
    }

    showVideoOverlay() {
        this.videoOverlay.classList.remove('hidden');
    }

    hideVideoOverlay() {
        this.videoOverlay.classList.add('hidden');
    }

    setConnectButtonEnabled(enabled: boolean) {
        this.connectBtn.disabled = !enabled;
    }

    setDisconnectButtonEnabled(enabled: boolean) {
        this.disconnectBtn.disabled = !enabled;
    }

    updateConnectionStatus(status: string) {
        this.connectionStatus.textContent = status;
        
        // Update quality based on connection state
        if (status === 'connected') {
            this.qualityElement.textContent = '1080p30';
            this.startLatencyUpdates();
        } else {
            this.qualityElement.textContent = 'N/A';
            this.stopLatencyUpdates();
            this.latencyElement.textContent = 'N/A';
        }
    }

    private latencyInterval?: number;

    private startLatencyUpdates() {
        this.stopLatencyUpdates();
        
        this.latencyInterval = window.setInterval(() => {
            // Simulate latency measurement (in real implementation, this would be calculated)
            const simulatedLatency = Math.floor(Math.random() * 50) + 20; // 20-70ms
            this.latencyElement.textContent = `${simulatedLatency}ms`;
        }, 1000);
    }

    private stopLatencyUpdates() {
        if (this.latencyInterval) {
            clearInterval(this.latencyInterval);
            this.latencyInterval = undefined;
        }
    }
}