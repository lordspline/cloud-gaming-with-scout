export interface SignalingMessage {
    type: 'offer' | 'answer' | 'ice-candidate' | 'join';
    offer?: string;
    answer?: string;
    candidate?: string;
    session_id: string;
}

export class SignalingClient {
    private ws: WebSocket | null = null;
    private url: string;
    
    public onMessage?: (message: SignalingMessage) => void;
    public onConnected?: () => void;
    public onDisconnected?: () => void;

    constructor(url: string) {
        this.url = url;
    }

    async connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                console.log('Connecting to signaling server:', this.url);
                this.ws = new WebSocket(this.url);

                this.ws.onopen = () => {
                    console.log('Signaling WebSocket connected');
                    this.onConnected?.();
                    resolve();
                };

                this.ws.onmessage = (event) => {
                    try {
                        const message: SignalingMessage = JSON.parse(event.data);
                        console.log('Received signaling message:', message.type);
                        this.onMessage?.(message);
                    } catch (error) {
                        console.error('Failed to parse signaling message:', error);
                    }
                };

                this.ws.onclose = () => {
                    console.log('Signaling WebSocket disconnected');
                    this.onDisconnected?.();
                    this.ws = null;
                };

                this.ws.onerror = (error) => {
                    console.error('Signaling WebSocket error:', error);
                    reject(new Error('WebSocket connection failed'));
                };

            } catch (error) {
                reject(error);
            }
        });
    }

    disconnect() {
        if (this.ws) {
            console.log('Disconnecting from signaling server');
            this.ws.close();
            this.ws = null;
        }
    }

    send(message: SignalingMessage) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            const json = JSON.stringify(message);
            console.log('Sending signaling message:', message.type);
            this.ws.send(json);
        } else {
            console.error('Cannot send message: WebSocket not connected');
        }
    }

    isConnected(): boolean {
        return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    }
}