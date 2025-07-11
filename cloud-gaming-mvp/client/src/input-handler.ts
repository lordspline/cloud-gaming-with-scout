import { WebRTCClient } from './webrtc-client';

interface InputEvent {
    type: 'mouse_move' | 'mouse_click' | 'key_press' | 'scroll';
    delta_x?: number;
    delta_y?: number;
    button?: number;
    pressed?: boolean;
    key?: string;
}

export class InputHandler {
    private webrtcClient: WebRTCClient;
    private enabled = false;
    private videoElement?: HTMLVideoElement;
    private lastMouseX = 0;
    private lastMouseY = 0;

    constructor(webrtcClient: WebRTCClient) {
        this.webrtcClient = webrtcClient;
    }

    enable() {
        if (this.enabled) return;
        
        console.log('Enabling input capture');
        this.enabled = true;
        this.videoElement = document.getElementById('gameVideo') as HTMLVideoElement;
        
        if (this.videoElement) {
            this.attachEventListeners();
        }
    }

    disable() {
        if (!this.enabled) return;
        
        console.log('Disabling input capture');
        this.enabled = false;
        
        if (this.videoElement) {
            this.detachEventListeners();
        }
    }

    private attachEventListeners() {
        if (!this.videoElement) return;

        // Mouse events
        this.videoElement.addEventListener('mousemove', this.handleMouseMove);
        this.videoElement.addEventListener('mousedown', this.handleMouseDown);
        this.videoElement.addEventListener('mouseup', this.handleMouseUp);
        this.videoElement.addEventListener('wheel', this.handleWheel);
        this.videoElement.addEventListener('contextmenu', this.preventDefault);

        // Keyboard events (on document for global capture)
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('keyup', this.handleKeyUp);

        // Prevent default behaviors
        this.videoElement.addEventListener('dragstart', this.preventDefault);
        this.videoElement.addEventListener('selectstart', this.preventDefault);

        // Focus the video element to receive keyboard events
        this.videoElement.tabIndex = 0;
        this.videoElement.focus();

        console.log('Input event listeners attached');
    }

    private detachEventListeners() {
        if (!this.videoElement) return;

        // Mouse events
        this.videoElement.removeEventListener('mousemove', this.handleMouseMove);
        this.videoElement.removeEventListener('mousedown', this.handleMouseDown);
        this.videoElement.removeEventListener('mouseup', this.handleMouseUp);
        this.videoElement.removeEventListener('wheel', this.handleWheel);
        this.videoElement.removeEventListener('contextmenu', this.preventDefault);

        // Keyboard events
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);

        // Other events
        this.videoElement.removeEventListener('dragstart', this.preventDefault);
        this.videoElement.removeEventListener('selectstart', this.preventDefault);

        console.log('Input event listeners detached');
    }

    private handleMouseMove = (event: MouseEvent) => {
        if (!this.enabled) return;

        const deltaX = event.clientX - this.lastMouseX;
        const deltaY = event.clientY - this.lastMouseY;
        
        this.lastMouseX = event.clientX;
        this.lastMouseY = event.clientY;

        if (Math.abs(deltaX) > 0 || Math.abs(deltaY) > 0) {
            this.sendInputEvent({
                type: 'mouse_move',
                delta_x: deltaX,
                delta_y: deltaY
            });
        }
    };

    private handleMouseDown = (event: MouseEvent) => {
        if (!this.enabled) return;
        
        event.preventDefault();
        this.sendInputEvent({
            type: 'mouse_click',
            button: event.button,
            pressed: true
        });
    };

    private handleMouseUp = (event: MouseEvent) => {
        if (!this.enabled) return;
        
        event.preventDefault();
        this.sendInputEvent({
            type: 'mouse_click',
            button: event.button,
            pressed: false
        });
    };

    private handleWheel = (event: WheelEvent) => {
        if (!this.enabled) return;
        
        event.preventDefault();
        this.sendInputEvent({
            type: 'scroll',
            delta_x: Math.sign(event.deltaX),
            delta_y: Math.sign(event.deltaY)
        });
    };

    private handleKeyDown = (event: KeyboardEvent) => {
        if (!this.enabled) return;
        
        // Don't capture certain system keys
        if (event.key === 'F12' || (event.ctrlKey && event.shiftKey && event.key === 'I')) {
            return;
        }
        
        event.preventDefault();
        this.sendInputEvent({
            type: 'key_press',
            key: event.code,
            pressed: true
        });
    };

    private handleKeyUp = (event: KeyboardEvent) => {
        if (!this.enabled) return;
        
        event.preventDefault();
        this.sendInputEvent({
            type: 'key_press',
            key: event.code,
            pressed: false
        });
    };

    private preventDefault = (event: Event) => {
        event.preventDefault();
    };

    private sendInputEvent(inputEvent: InputEvent) {
        this.webrtcClient.sendInput(inputEvent);
    }
}