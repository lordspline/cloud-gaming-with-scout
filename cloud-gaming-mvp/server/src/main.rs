use anyhow::Result;
use tracing::{info, error};
use tracing_subscriber;

mod config;
mod signaling;
mod capture;
mod encoder;
mod webrtc_server;
mod input_handler;

use config::Config;
use signaling::SignalingServer;

#[tokio::main]
async fn main() -> Result<()> {
    // Initialize logging
    tracing_subscriber::init();
    
    info!("Starting Cloud Gaming Server v0.1.0");
    
    // Load configuration
    let config = Config::new()?;
    info!("Server configuration loaded");
    
    // Initialize signaling server
    let signaling_server = SignalingServer::new();
    info!("Signaling server initialized");
    
    // TODO: Initialize other components
    // - Desktop capture
    // - Video encoder  
    // - WebRTC server
    // - Input handler
    
    info!("Cloud Gaming Server started successfully");
    info!("WebSocket signaling available on ws://localhost:8080/ws");
    
    // Keep server running
    tokio::signal::ctrl_c().await?;
    info!("Shutting down server...");
    
    Ok(())
}