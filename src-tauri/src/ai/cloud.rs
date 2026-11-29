use crate::ai::local_llama::ChatMessage;
use serde_json::{json, Value};
use std::time::Duration;

/// Cloud AI provider stub wired for Phase 6 (Supabase Edge Function AI proxy).
/// Remains inactive unless `HIRAKANJEE_CLOUD_AI_URL` and a user bearer token are configured.
pub struct CloudAiClient {
    endpoint_url: Option<String>,
    http_client: reqwest::Client,
}

impl CloudAiClient {
    pub fn new() -> Self {
        let endpoint_url = std::env::var("HIRAKANJEE_CLOUD_AI_URL")
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty());
        let http_client = reqwest::Client::builder()
            .timeout(Duration::from_secs(15))
            .build()
            .unwrap_or_default();
        Self {
            endpoint_url,
            http_client,
        }
    }

    pub fn is_configured(&self) -> bool {
        self.endpoint_url.is_some()
    }

    pub async fn query_chat(
        &self,
        bearer_token: Option<&str>,
        messages: &[ChatMessage],
        max_tokens: u32,
        temperature: f32,
        timeout_ms: u64,
    ) -> Result<String, String> {
        let url = self
            .endpoint_url
            .as_deref()
            .ok_or_else(|| "Cloud AI endpoint is not configured".to_string())?;
        let token = bearer_token.ok_or_else(|| "User is not authenticated for Cloud AI".to_string())?;

        let msg_json: Vec<Value> = messages
            .iter()
            .map(|m| json!({ "role": m.role, "content": m.content }))
            .collect();

        let resp = self
            .http_client
            .post(url)
            .bearer_auth(token)
            .timeout(Duration::from_millis(timeout_ms))
            .json(&json!({
                "messages": msg_json,
                "max_tokens": max_tokens,
                "temperature": temperature,
            }))
            .send()
            .await
            .map_err(|e| format!("Cloud AI request failed: {e}"))?;

        if !resp.status().is_success() {
            return Err(format!("Cloud AI returned HTTP {}", resp.status()));
        }

        let parsed: Value = resp
            .json()
            .await
            .map_err(|e| format!("Failed parsing Cloud AI response: {e}"))?;

        Ok(parsed
            .pointer("/choices/0/message/content")
            .or_else(|| parsed.get("content"))
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string())
    }
}
