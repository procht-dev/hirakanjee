use serde_json::{json, Value};
use std::io::{BufRead, BufReader};
use std::net::TcpListener;
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[derive(Debug, Clone)]
pub struct ChatMessage {
    pub role: String,
    pub content: String,
}

pub struct LocalLlamaRunner {
    search_dirs: Vec<PathBuf>,
    child: Mutex<Option<Child>>,
    port: Mutex<u16>,
    is_ready: Arc<AtomicBool>,
    http_client: reqwest::Client,
}

impl LocalLlamaRunner {
    pub fn new(search_dirs: Vec<PathBuf>) -> Self {
        let http_client = reqwest::Client::builder()
            .timeout(Duration::from_secs(15))
            .build()
            .unwrap_or_default();
        Self {
            search_dirs,
            child: Mutex::new(None),
            port: Mutex::new(8080),
            is_ready: Arc::new(AtomicBool::new(false)),
            http_client,
        }
    }

    pub fn get_binary_path(&self) -> Option<PathBuf> {
        let binary_name = if cfg!(target_os = "windows") {
            "llama-server.exe"
        } else {
            "llama-server"
        };
        for dir in &self.search_dirs {
            let p = dir.join("bin").join(binary_name);
            if p.exists() {
                return Some(p);
            }
        }
        None
    }

    pub fn get_model_path(&self) -> Option<PathBuf> {
        let model_name = "Qwen2.5-1.5B-Instruct.Q4_K_M.gguf";
        for dir in &self.search_dirs {
            for sub in ["models", "resources/models", "python"] {
                let p = dir.join(sub).join(model_name);
                if p.exists() {
                    return Some(p);
                }
            }
        }
        None
    }

    pub fn is_available(&self) -> bool {
        self.get_binary_path().is_some() && self.get_model_path().is_some()
    }

    pub fn is_running(&self) -> bool {
        if let Ok(mut guard) = self.child.lock() {
            if let Some(ref mut proc) = *guard {
                if let Ok(None) = proc.try_wait() {
                    return true;
                }
            }
        }
        false
    }

    pub fn is_ready(&self) -> bool {
        self.is_running() && self.is_ready.load(Ordering::Relaxed)
    }

    pub fn current_port(&self) -> u16 {
        self.port.lock().map(|p| *p).unwrap_or(8080)
    }

    pub fn start_if_available(&self) {
        let (bin_path, model_path) = match (self.get_binary_path(), self.get_model_path()) {
            (Some(b), Some(m)) => (b, m),
            _ => return,
        };

        if self.is_running() {
            return;
        }

        let Some(avail_port) = find_available_port(8080, 10) else {
            return;
        };

        if let Ok(mut p) = self.port.lock() {
            *p = avail_port;
        }

        let mut cmd = Command::new(&bin_path);
        cmd.args([
            "-m",
            &model_path.to_string_lossy(),
            "--host",
            "127.0.0.1",
            "--port",
            &avail_port.to_string(),
            "-c",
            "2048",
            "-n",
            "512",
            "--threads",
            "4",
        ])
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());

        if let Some(parent) = bin_path.parent() {
            cmd.current_dir(parent);
        }

        #[cfg(target_os = "windows")]
        {
            use std::os::windows::process::CommandExt;
            const CREATE_NO_WINDOW: u32 = 0x0800_0000;
            cmd.creation_flags(CREATE_NO_WINDOW);
        }

        if let Ok(mut spawned) = cmd.spawn() {
            let ready_flag = Arc::clone(&self.is_ready);
            if let Some(stdout) = spawned.stdout.take() {
                let flag = Arc::clone(&ready_flag);
                std::thread::spawn(move || {
                    for line in BufReader::new(stdout).lines().flatten() {
                        if line.contains("HTTP server listening")
                            || line.contains("server is listening on")
                            || line.contains("all slots are idle")
                        {
                            flag.store(true, Ordering::Relaxed);
                        }
                    }
                });
            }
            if let Some(stderr) = spawned.stderr.take() {
                std::thread::spawn(move || {
                    for line in BufReader::new(stderr).lines().flatten() {
                        if line.contains("HTTP server listening")
                            || line.contains("server is listening on")
                            || line.contains("all slots are idle")
                        {
                            ready_flag.store(true, Ordering::Relaxed);
                        }
                    }
                });
            }

            if let Ok(mut guard) = self.child.lock() {
                *guard = Some(spawned);
            }
        }
    }

    pub fn stop(&self) {
        self.is_ready.store(false, Ordering::Relaxed);
        if let Ok(mut guard) = self.child.lock() {
            if let Some(mut proc) = guard.take() {
                let _ = proc.kill();
                let _ = proc.wait();
            }
        }
    }

    pub async fn query_chat(
        &self,
        messages: &[ChatMessage],
        max_tokens: u32,
        temperature: f32,
        timeout_ms: u64,
    ) -> Result<String, String> {
        if !self.is_running() {
            return Err("Local LLM server is not running".to_string());
        }
        let port = self.current_port();
        let url = format!("http://127.0.0.1:{port}/v1/chat/completions");

        let msg_json: Vec<Value> = messages
            .iter()
            .map(|m| json!({ "role": m.role, "content": m.content }))
            .collect();

        let body = json!({
            "messages": msg_json,
            "temperature": temperature,
            "max_tokens": max_tokens,
            "stream": false,
        });

        let resp = self
            .http_client
            .post(&url)
            .timeout(Duration::from_millis(timeout_ms))
            .json(&body)
            .send()
            .await
            .map_err(|e| format!("LLM HTTP request failed: {e}"))?;

        if !resp.status().is_success() {
            return Err(format!("LLM server returned HTTP {}", resp.status()));
        }

        let parsed: Value = resp
            .json()
            .await
            .map_err(|e| format!("Failed parsing LLM JSON response: {e}"))?;

        Ok(parsed
            .pointer("/choices/0/message/content")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string())
    }
}

fn find_available_port(start_port: u16, max_attempts: u16) -> Option<u16> {
    for offset in 0..max_attempts {
        let port = start_port + offset;
        if TcpListener::bind(("127.0.0.1", port)).is_ok() {
            return Some(port);
        }
    }
    None
}
