use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::{mpsc, RwLock};
use tokio_tungstenite::{accept_async, tungstenite::Message};
use serde::{Deserialize, Serialize};
use anyhow::Result;
use tokio::net::TcpStream;
use futures_util::{SinkExt, StreamExt};

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "type")]
pub enum SignalingMessage {
    #[serde(rename = "offer")]
    Offer { offer: String, session_id: String },
    #[serde(rename = "answer")]
    Answer { answer: String, session_id: String },
    #[serde(rename = "ice-candidate")]
    IceCandidate { candidate: String, session_id: String },
    #[serde(rename = "join")]
    Join { session_id: String },
}

pub struct SignalingServer {
    clients: Arc<RwLock<HashMap<String, mpsc::UnboundedSender<Message>>>>,
}

impl SignalingServer {
    pub fn new() -> Self {
        Self {
            clients: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub async fn handle_connection(
        &self,
        stream: TcpStream,
        client_id: String,
    ) -> Result<()> {
        let ws_stream = accept_async(stream).await?;
        let (mut ws_sender, mut ws_receiver) = ws_stream.split();
        let (tx, mut rx) = mpsc::unbounded_channel();

        // Store client sender
        self.clients.write().await.insert(client_id.clone(), tx);

        // Handle outgoing messages
        tokio::spawn(async move {
            while let Some(msg) = rx.recv().await {
                if let Err(_) = ws_sender.send(msg).await {
                    break;
                }
            }
        });

        // Handle incoming messages
        while let Some(msg) = ws_receiver.next().await {
            match msg? {
                Message::Text(text) => {
                    if let Ok(signaling_msg) = serde_json::from_str::<SignalingMessage>(&text) {
                        self.route_message(signaling_msg, &client_id).await;
                    }
                }
                Message::Close(_) => break,
                _ => {}
            }
        }

        // Remove client on disconnect
        self.clients.write().await.remove(&client_id);
        Ok(())
    }

    async fn route_message(&self, msg: SignalingMessage, from_client: &str) {
        let clients = self.clients.read().await;
        
        // For MVP, broadcast to all other clients
        // In production, route based on session_id
        for (client_id, sender) in clients.iter() {
            if client_id != from_client {
                let json = serde_json::to_string(&msg).unwrap();
                let _ = sender.send(Message::Text(json));
            }
        }
    }
}