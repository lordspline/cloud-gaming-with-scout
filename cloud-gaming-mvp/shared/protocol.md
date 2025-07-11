# Cloud Gaming MVP Protocol Documentation

## Signaling Messages

### WebRTC Signaling Protocol

All signaling messages are sent as JSON over WebSocket.

#### Message Types

**Join Session**
```json
{
  "type": "join",
  "session_id": "default"
}
```

**Offer (Client → Server)**
```json
{
  "type": "offer",
  "offer": "{\"type\":\"offer\",\"sdp\":\"...\"}",
  "session_id": "default"
}
```

**Answer (Server → Client)**
```json
{
  "type": "answer",
  "answer": "{\"type\":\"answer\",\"sdp\":\"...\"}",
  "session_id": "default"
}
```

**ICE Candidate (Bidirectional)**
```json
{
  "type": "ice-candidate",
  "candidate": "{\"candidate\":\"...\",\"sdpMid\":\"...\",\"sdpMLineIndex\":0}",
  "session_id": "default"
}
```

## Input Events

### Input Event Protocol

Input events are sent over WebRTC data channels as JSON.

#### Event Types

**Mouse Movement**
```json
{
  "type": "mouse_move",
  "delta_x": 10,
  "delta_y": -5
}
```

**Mouse Click**
```json
{
  "type": "mouse_click",
  "button": 0,
  "pressed": true
}
```

Button mapping:
- 0: Left button
- 1: Middle button  
- 2: Right button

**Key Press**
```json
{
  "type": "key_press",
  "key": "KeyA",
  "pressed": true
}
```

Key codes follow the Web API KeyboardEvent.code standard.

**Scroll**
```json
{
  "type": "scroll",
  "delta_x": 0,
  "delta_y": -1
}
```

## Video Streaming

### WebRTC Video Track

- **Codec**: H.264 (baseline profile)
- **Resolution**: 1920x1080 (configurable)
- **Framerate**: 30 FPS (configurable)
- **Bitrate**: 5 Mbps (configurable)

### RTP Configuration

- **Clock Rate**: 90000 Hz
- **Packetization Mode**: 1
- **Level Asymmetry**: Allowed

## Connection Flow

1. Client connects to WebSocket signaling server
2. Client creates WebRTC offer
3. Server receives offer, creates answer
4. ICE candidate exchange
5. WebRTC connection established
6. Server starts video streaming
7. Client sends input events via data channel

## Error Handling

### Connection Errors

- WebSocket connection failures
- WebRTC negotiation failures
- ICE connection failures

### Recovery Mechanisms

- Automatic reconnection attempts
- ICE restart capability
- Graceful degradation for network issues