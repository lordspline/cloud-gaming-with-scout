# Cloud Gaming MVP

A minimal viable cloud gaming stack built with Rust (server) and TypeScript (client) using WebRTC for low-latency desktop streaming.

## 🎯 Project Overview

This project implements a complete cloud gaming solution that captures desktop video, encodes it in real-time, and streams it to web clients with bidirectional input handling. The architecture is designed for scalability and hardware acceleration support.

### Key Features

- **Real-time Desktop Streaming**: X11 desktop capture with H.264 encoding
- **WebRTC Integration**: Low-latency peer-to-peer video streaming  
- **Input Handling**: Mouse, keyboard, and scroll event injection
- **Web Client**: Modern TypeScript client with responsive UI
- **Hardware Acceleration Ready**: Supports NVENC/VAAPI with software fallback

## 📋 Current Status

### ✅ Completed (Phase 1: Infrastructure)

- [x] **Project Structure**: Complete workspace setup with Rust server and TypeScript client
- [x] **Basic Configuration**: Centralized config management with sensible defaults
- [x] **Signaling Framework**: WebSocket-based signaling server for WebRTC negotiation
- [x] **Module Scaffolding**: All core modules implemented with placeholder logic
- [x] **Web Client**: Complete UI with WebRTC client and input handling
- [x] **Build System**: Vite + TypeScript setup with proper configuration
- [x] **Scripts**: Setup and run scripts for easy development

### 🚧 In Progress (Next Steps)

- [ ] **FFmpeg Integration**: Implement actual desktop capture with X11grab
- [ ] **H.264 Encoding**: Complete video encoder with hardware acceleration detection
- [ ] **WebRTC Streaming**: Integrate video tracks with RTP packet streaming
- [ ] **Input Injection**: Implement evdev-based input device creation
- [ ] **End-to-End Testing**: Full streaming pipeline validation

### 🎯 Upcoming (Phase 2+)

- [ ] **Performance Optimization**: Latency measurement and optimization
- [ ] **Hardware Acceleration**: NVENC/VAAPI encoder integration
- [ ] **Multiple Clients**: Session management and multi-user support
- [ ] **Audio Streaming**: Pulseaudio capture and WebRTC audio tracks
- [ ] **Authentication**: Basic user authentication and session security

## 🏗️ Architecture

```
┌─────────────────┐ WebRTC ┌─────────────────┐
│ Web Client      │ ◄─────► │ Rust Server     │
│ (TypeScript)    │         │                 │
│ • WebRTC        │         │ ┌─────────────┐ │
│ • Input capture │         │ │ X11 Capture │ │
│ • Video display │         │ └─────────────┘ │
│ • Signaling     │         │ ┌─────────────┐ │
└─────────────────┘         │ │ H.264 Encode│ │
                            │ └─────────────┘ │
                            │ ┌─────────────┐ │
                            │ │WebRTC Server│ │
                            │ └─────────────┘ │
                            │ ┌─────────────┐ │
                            │ │Input Handler│ │
                            │ └─────────────┘ │
                            └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Ubuntu 22.04+ (or compatible Linux distribution)
- X11 display server
- Sudo privileges for system dependencies

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url> cloud-gaming-mvp
   cd cloud-gaming-mvp
   ```

2. **Run setup script**
   ```bash
   ./scripts/setup
   ```
   This will install Rust, Node.js, system dependencies, and build the project.

### Running the System

1. **Start the server** (Terminal 1)
   ```bash
   ./scripts/run-server
   ```

2. **Start the client** (Terminal 2)  
   ```bash
   ./scripts/run-client
   ```

3. **Open in browser**
   ```
   http://localhost:5173
   ```

4. **Click "Connect" to test the signaling connection**

## 🛠️ Development

### Project Structure

```
cloud-gaming-mvp/
├── Cargo.toml              # Rust workspace configuration
├── README.md
├── .gitignore
├── server/                 # Rust server code
│   ├── Cargo.toml
│   ├── src/
│   │   ├── main.rs         # Server entry point
│   │   ├── capture.rs      # Desktop capture module
│   │   ├── encoder.rs      # Video encoding module
│   │   ├── webrtc_server.rs # WebRTC peer connection handling
│   │   ├── input_handler.rs # Input event processing
│   │   ├── signaling.rs    # WebRTC signaling server
│   │   └── config.rs       # Configuration management
│   └── examples/
│       └── test_capture.rs # Standalone capture testing
├── client/                 # TypeScript web client
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   ├── src/
│   │   ├── main.ts         # Client entry point
│   │   ├── webrtc-client.ts # WebRTC peer connection
│   │   ├── input-handler.ts # Input capture and sending
│   │   ├── signaling-client.ts # WebRTC signaling client
│   │   └── ui.ts           # UI management
│   └── public/
│       └── style.css
├── shared/                 # Shared types and protocols
│   └── protocol.md         # Input event and signaling message formats
└── scripts/
    ├── setup               # Environment setup script
    ├── run-server          # Server startup script
    └── run-client          # Client development server
```

### Key Components

#### Server (Rust)

- **Config**: Centralized configuration with YAML support
- **Signaling**: WebSocket server for WebRTC negotiation
- **Capture**: X11 desktop capture (placeholder implementation)
- **Encoder**: H.264 video encoding with hardware acceleration detection
- **WebRTC**: Peer connection management and video streaming
- **Input Handler**: Virtual device creation and input injection

#### Client (TypeScript)

- **Main**: Application orchestration and lifecycle management
- **WebRTC Client**: Peer connection setup and stream handling
- **Signaling Client**: WebSocket communication with server
- **Input Handler**: Mouse/keyboard capture with proper event mapping
- **UI**: Responsive interface with connection status and controls

### Testing

Run the capture test example:
```bash
cd server
cargo run --example test_capture
```

Build and test the client:
```bash
cd client
npm run build
```

## 📊 Performance Targets

- **Video Quality**: 1080p30 minimum, visually clear
- **Latency**: <100ms input-to-display (local network)
- **Stability**: No crashes during 30-minute sessions
- **Compatibility**: Chrome 90+, Firefox 88+
- **Resource Usage**: <4GB RAM, <80% CPU

## 🔧 Configuration

Default configuration (will be loaded from `server/config.yaml` in production):

```yaml
capture:
  display: ":0"
  width: 1920
  height: 1080
  framerate: 30

encoding:
  codec: "auto"           # auto-detect best available
  bitrate: 5000000        # 5 Mbps
  preset: "ultrafast"

webrtc:
  ice_servers:
    - "stun:stun.l.google.com:19302"

signaling:
  port: 8080

input:
  mouse_sensitivity: 1.0
  keyboard_repeat_delay: 250
```

## 🤝 Contributing

This is an MVP project following the implementation guide phases:

1. **Phase 1**: Basic Infrastructure ✅
2. **Phase 2**: Video Capture & Encoding 🚧
3. **Phase 3**: WebRTC Integration
4. **Phase 4**: Input Handling  
5. **Phase 5**: Web Client Polish

Each phase has specific deliverables and success criteria. See the original implementation guide for detailed requirements.

## 📝 License

This project is a minimal viable product for educational and development purposes.

## 🔗 Resources

- [WebRTC Documentation](https://webrtc.org/)
- [FFmpeg Documentation](https://ffmpeg.org/documentation.html)
- [Rust WebRTC Crate](https://github.com/webrtc-rs/webrtc)
- [Original Implementation Guide](./cloud-gaming-mvp-guide.md.pdf)

---

**Status**: Phase 1 Complete - Ready for Phase 2 Implementation  
**Last Updated**: $(date)  
**Version**: 0.1.0

---

## 🧪 Testing PR Attachment Feature

This is a temporary addition to test the PR attachment functionality in Scout's message output system. This section will be removed after testing is complete.