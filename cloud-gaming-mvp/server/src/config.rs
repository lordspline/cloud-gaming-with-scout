use anyhow::Result;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Config {
    pub capture: CaptureConfig,
    pub encoding: EncodingConfig,
    pub webrtc: WebRTCConfig,
    pub signaling: SignalingConfig,
    pub input: InputConfig,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CaptureConfig {
    pub display: String,
    pub width: u32,
    pub height: u32,
    pub framerate: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EncodingConfig {
    pub codec: String,
    pub bitrate: u64,
    pub preset: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct WebRTCConfig {
    pub ice_servers: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SignalingConfig {
    pub port: u16,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct InputConfig {
    pub mouse_sensitivity: f32,
    pub keyboard_repeat_delay: u64,
}

impl Config {
    pub fn new() -> Result<Self> {
        // Default configuration - in production would load from file
        Ok(Config {
            capture: CaptureConfig {
                display: ":0".to_string(),
                width: 1920,
                height: 1080,
                framerate: 30,
            },
            encoding: EncodingConfig {
                codec: "auto".to_string(),
                bitrate: 5_000_000, // 5 Mbps
                preset: "ultrafast".to_string(),
            },
            webrtc: WebRTCConfig {
                ice_servers: vec!["stun:stun.l.google.com:19302".to_string()],
            },
            signaling: SignalingConfig {
                port: 8080,
            },
            input: InputConfig {
                mouse_sensitivity: 1.0,
                keyboard_repeat_delay: 250,
            },
        })
    }
}