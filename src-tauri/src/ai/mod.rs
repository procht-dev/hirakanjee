pub mod cloud;
pub mod json_utils;
pub mod local_llama;

use crate::ai::cloud::CloudAiClient;
use crate::ai::json_utils::{extract_json_from_llm, sanitize_ai_field, sanitize_user_text};
use crate::ai::local_llama::{ChatMessage, LocalLlamaRunner};
use crate::db::clamp_score;
use serde_json::{json, Value};
use std::path::PathBuf;

pub struct AiState {
    pub local: LocalLlamaRunner,
    pub cloud: CloudAiClient,
}

impl AiState {
    pub fn new(search_dirs: Vec<PathBuf>) -> Self {
        Self {
            local: LocalLlamaRunner::new(search_dirs),
            cloud: CloudAiClient::new(),
        }
    }

    async fn query_best_provider(
        &self,
        messages: &[ChatMessage],
        max_tokens: u32,
        temperature: f32,
        timeout_ms: u64,
    ) -> Result<String, String> {
        // Phase 6 will pass the signed-in Pro user's JWT to `self.cloud.query_chat(...)` first.
        if self.cloud.is_configured() {
            if let Ok(reply) = self
                .cloud
                .query_chat(None, messages, max_tokens, temperature, timeout_ms)
                .await
            {
                if !reply.trim().is_empty() {
                    return Ok(reply);
                }
            }
        }
        self.local
            .query_chat(messages, max_tokens, temperature, timeout_ms)
            .await
    }
}

#[tauri::command]
pub async fn ai_get_status(state: tauri::State<'_, AiState>) -> Result<Value, String> {
    Ok(json!({
        "isAvailable": state.local.is_available() || state.cloud.is_configured(),
        "isRunning": state.local.is_running(),
        "isReady": state.local.is_ready(),
        "cloudConfigured": state.cloud.is_configured(),
        "modelName": "Qwen 2.5 1.5B Instruct",
        "port": state.local.current_port(),
        "host": "127.0.0.1",
    }))
}

#[tauri::command]
#[allow(non_snake_case)]
pub async fn ai_check_sentence(
    state: tauri::State<'_, AiState>,
    sentence: String,
    targetLevel: Option<String>,
) -> Result<Option<Value>, String> {
    let clean_sentence = sanitize_user_text(&sentence, 500);
    if clean_sentence.is_empty() {
        return Ok(None);
    }
    let clean_level = match targetLevel.as_deref() {
        Some(l @ ("N5" | "N4" | "N3" | "N2" | "N1")) => l,
        _ => "N5",
    };

    let system_prompt = format!(
        r#"You are a Japanese grammar expert and teacher. Analyze the user's Japanese sentence according to JLPT standards.
Output MUST be strict JSON only, with no markdown code blocks or text outside JSON:
{{
  "original": "<the user sentence verbatim>",
  "overallVerdict": "Natural Japanese",
  "score": 95,
  "politenessLevel": "Polite (丁寧語)",
  "targetLevel": "{clean_level}",
  "particles": [
    {{ "particle": "は", "romaji": "wa", "role": "Topic Marker", "note": "Marks topic" }}
  ],
  "grammarPoints": [
    {{ "point": "Verb Pattern", "explanation": "Grammar rule explanation" }}
  ],
  "corrections": [],
  "nativeAlternative": "Natural sentence phrasing",
  "encouragement": "Encouraging tip"
}}"#
    );

    let messages = vec![
        ChatMessage {
            role: "system".to_string(),
            content: system_prompt,
        },
        ChatMessage {
            role: "user".to_string(),
            content: format!("Target Level: {clean_level}\nAnalyze this Japanese sentence:\n{clean_sentence}"),
        },
    ];

    let raw_text = match state.query_best_provider(&messages, 700, 0.2, 12000).await {
        Ok(t) => t,
        Err(_) => return Ok(None),
    };

    let parsed = match extract_json_from_llm(&raw_text, false) {
        Ok(v) => v,
        Err(_) => return Ok(None),
    };

    let particles: Vec<Value> = parsed
        .get("particles")
        .and_then(|v| v.as_array())
        .map(|arr| {
            arr.iter()
                .take(16)
                .filter_map(|p| {
                    let particle = sanitize_ai_field(p.get("particle").and_then(|v| v.as_str()).unwrap_or(""));
                    if particle.is_empty() {
                        return None;
                    }
                    Some(json!({
                        "particle": particle,
                        "romaji": sanitize_ai_field(p.get("romaji").and_then(|v| v.as_str()).unwrap_or("")),
                        "role": sanitize_ai_field(p.get("role").and_then(|v| v.as_str()).unwrap_or("")),
                        "note": sanitize_ai_field(p.get("note").and_then(|v| v.as_str()).unwrap_or("")),
                    }))
                })
                .collect()
        })
        .unwrap_or_default();

    let grammar_points: Vec<Value> = parsed
        .get("grammarPoints")
        .and_then(|v| v.as_array())
        .map(|arr| {
            arr.iter()
                .take(8)
                .filter_map(|g| {
                    let point = sanitize_ai_field(g.get("point").and_then(|v| v.as_str()).unwrap_or(""));
                    let explanation = sanitize_ai_field(g.get("explanation").and_then(|v| v.as_str()).unwrap_or(""));
                    if point.is_empty() && explanation.is_empty() {
                        return None;
                    }
                    Some(json!({ "point": point, "explanation": explanation }))
                })
                .collect()
        })
        .unwrap_or_default();

    let corrections: Vec<String> = parsed
        .get("corrections")
        .and_then(|v| v.as_array())
        .map(|arr| {
            arr.iter()
                .take(8)
                .filter_map(|c| {
                    let s = if let Some(s) = c.as_str() {
                        s
                    } else {
                        c.get("explanation")
                            .or_else(|| c.get("issue"))
                            .and_then(|v| v.as_str())
                            .unwrap_or("")
                    };
                    let clean = sanitize_ai_field(s);
                    if clean.is_empty() { None } else { Some(clean) }
                })
                .collect()
        })
        .unwrap_or_default();

    let verdict = sanitize_ai_field(parsed.get("overallVerdict").and_then(|v| v.as_str()).unwrap_or(""));
    let politeness = sanitize_ai_field(parsed.get("politenessLevel").and_then(|v| v.as_str()).unwrap_or(""));
    let native_alt = sanitize_ai_field(parsed.get("nativeAlternative").and_then(|v| v.as_str()).unwrap_or(""));
    let encouragement = sanitize_ai_field(parsed.get("encouragement").and_then(|v| v.as_str()).unwrap_or(""));
    let raw_score = parsed.get("score").and_then(|v| v.as_f64()).unwrap_or(80.0);

    Ok(Some(json!({
        "original": clean_sentence,
        "overallVerdict": if verdict.is_empty() { "Analysis Complete".to_string() } else { verdict },
        "score": clamp_score(raw_score),
        "politenessLevel": if politeness.is_empty() { "Mixed / Neutral".to_string() } else { politeness },
        "targetLevel": clean_level,
        "particles": particles,
        "grammarPoints": grammar_points,
        "corrections": corrections,
        "nativeAlternative": if native_alt.is_empty() { clean_sentence } else { native_alt },
        "encouragement": if encouragement.is_empty() { "Keep practicing sentence construction daily!".to_string() } else { encouragement },
        "isFallback": false,
    })))
}

#[tauri::command]
pub async fn ai_explain_mistake(
    state: tauri::State<'_, AiState>,
    data: Value,
) -> Result<Option<Value>, String> {
    let prompt = sanitize_user_text(data.get("prompt").and_then(|v| v.as_str()).unwrap_or(""), 400);
    let selected = sanitize_user_text(data.get("selectedOption").and_then(|v| v.as_str()).unwrap_or(""), 200);
    let correct = sanitize_user_text(data.get("correctOption").and_then(|v| v.as_str()).unwrap_or(""), 200);
    let explanation = sanitize_user_text(data.get("explanation").and_then(|v| v.as_str()).unwrap_or(""), 500);
    let category = sanitize_user_text(data.get("category").and_then(|v| v.as_str()).unwrap_or(""), 100);
    if correct.is_empty() {
        return Ok(None);
    }

    let sel_display = if selected.is_empty() { "the other option" } else { &selected };
    let system_prompt = format!(
        r#"You are a warm, encouraging Japanese tutor helping an English-speaking student understand why their quiz answer was incorrect.
Explain clearly in simple, natural English why "{correct}" is the correct answer and how it differs from "{sel_display}".
Never output HTML entities or HTML/XML tags. Write plain, friendly English with Japanese script and romaji.
Output MUST be strict JSON only with no markdown:
{{
  "title": "AI Coach Breakdown",
  "explanation": "Clear explanation of why the correct answer is right and why the chosen option doesn't fit",
  "tip": "Helpful grammar rule, pronunciation tip, or memory trick",
  "nextStep": "One practical practice tip"
}}"#
    );

    let user_prompt = format!(
        "Question: \"{prompt}\"\nUser chose: \"{}\"\nCorrect answer: \"{correct}\"\nCategory: {}\nLesson Note: {}",
        if selected.is_empty() { "Skipped" } else { &selected },
        if category.is_empty() { "Japanese Grammar" } else { &category },
        if explanation.is_empty() { "None" } else { &explanation }
    );

    let messages = vec![
        ChatMessage { role: "system".to_string(), content: system_prompt },
        ChatMessage { role: "user".to_string(), content: user_prompt },
    ];

    let raw_text = match state.query_best_provider(&messages, 450, 0.2, 12000).await {
        Ok(t) => t,
        Err(_) => return Ok(None),
    };

    let parsed = match extract_json_from_llm(&raw_text, false) {
        Ok(v) => v,
        Err(_) => return Ok(None),
    };

    let res_expl = sanitize_ai_field(parsed.get("explanation").and_then(|v| v.as_str()).unwrap_or(""));
    if res_expl.chars().count() < 15 {
        return Ok(None);
    }

    let title = sanitize_ai_field(parsed.get("title").and_then(|v| v.as_str()).unwrap_or(""));
    let tip = sanitize_ai_field(parsed.get("tip").and_then(|v| v.as_str()).unwrap_or(""));
    let next_step = sanitize_ai_field(parsed.get("nextStep").and_then(|v| v.as_str()).unwrap_or(""));

    Ok(Some(json!({
        "title": if title.is_empty() { "AI Coach Breakdown".to_string() } else { title },
        "explanation": res_expl,
        "tip": if tip.is_empty() { format!("Remember: \"{correct}\" is the correct form here.") } else { tip },
        "nextStep": if next_step.is_empty() { "Practice pronouncing the correct expression aloud.".to_string() } else { next_step },
    })))
}

#[tauri::command]
pub async fn ai_chat(
    state: tauri::State<'_, AiState>,
    data: Value,
) -> Result<Option<Value>, String> {
    let user_msg = sanitize_user_text(data.get("userMessage").and_then(|v| v.as_str()).unwrap_or(""), 500);
    if user_msg.is_empty() {
        return Ok(None);
    }

    let scenario_context = match data.get("scenarioId").and_then(|v| v.as_str()) {
        Some("ramen-shop") => "Scenario: Ordering at a Japanese ramen shop. You are the friendly ramen shop clerk (店員). Keep dialogue realistic to ordering noodles, toppings, size, or paying.",
        Some("station-directions") => "Scenario: Asking for directions at a Japanese train station. You are a helpful station attendant (駅員). Guide the learner with simple platform, line, or exit phrases.",
        Some("hotel-checkin") => "Scenario: Hotel front-desk check-in. You are the courteous hotel receptionist. Help the learner with reservation name, room key, breakfast hours, or Wi-Fi.",
        _ => "Scenario: Everyday polite Japanese conversation.",
    };

    let system_instruction = format!(
        "{scenario_context}\nSpeak simple, natural Japanese suitable for learners (1-2 short sentences), followed by an English translation in parentheses.\nPrefer responding as strict JSON: {{\"reply\": \"<Japanese response (English translation)>\", \"feedback\": \"<one concise grammar/politeness tip on the learner's last message, or null>\"}}"
    );

    let mut messages = vec![ChatMessage {
        role: "system".to_string(),
        content: system_instruction,
    }];

    if let Some(history) = data.get("history").and_then(|v| v.as_array()) {
        let start = history.len().saturating_sub(12);
        for m in &history[start..] {
            if let Some(content) = m.get("content").and_then(|v| v.as_str()) {
                let clean = sanitize_user_text(content, 500);
                if !clean.is_empty() {
                    let role = if m.get("role").and_then(|v| v.as_str()) == Some("user") {
                        "user"
                    } else {
                        "assistant"
                    };
                    messages.push(ChatMessage {
                        role: role.to_string(),
                        content: clean,
                    });
                }
            }
        }
    }

    messages.push(ChatMessage {
        role: "user".to_string(),
        content: user_msg,
    });

    let reply = match state.query_best_provider(&messages, 250, 0.5, 12000).await {
        Ok(r) => r,
        Err(_) => return Ok(None),
    };

    if let Ok(parsed) = extract_json_from_llm(&reply, false) {
        let content = sanitize_ai_field(
            parsed
                .get("reply")
                .or_else(|| parsed.get("content"))
                .and_then(|v| v.as_str())
                .unwrap_or(""),
        );
        if !content.is_empty() {
            let fb = sanitize_ai_field(parsed.get("feedback").and_then(|v| v.as_str()).unwrap_or(""));
            let feedback = if !fb.is_empty() && !fb.eq_ignore_ascii_case("null") {
                Value::String(fb)
            } else {
                Value::Null
            };
            return Ok(Some(json!({
                "role": "assistant",
                "content": content,
                "feedback": feedback,
            })));
        }
    }

    let clean_reply = sanitize_ai_field(&reply);
    if clean_reply.is_empty() {
        return Ok(None);
    }
    Ok(Some(json!({
        "role": "assistant",
        "content": clean_reply,
        "feedback": null,
    })))
}

#[tauri::command]
pub async fn ai_generate_lesson_quiz(
    state: tauri::State<'_, AiState>,
    data: Value,
) -> Result<Option<Value>, String> {
    let title = {
        let t = sanitize_user_text(data.get("title").and_then(|v| v.as_str()).unwrap_or(""), 120);
        if t.is_empty() { "Japanese Lesson".to_string() } else { t }
    };
    let short_title = sanitize_user_text(data.get("shortTitle").and_then(|v| v.as_str()).unwrap_or(""), 80);
    let subtitle = sanitize_user_text(data.get("subtitle").and_then(|v| v.as_str()).unwrap_or(""), 160);
    let level = match data.get("level").and_then(|v| v.as_str()) {
        Some(l @ ("N5" | "N4" | "N3")) => l,
        _ => "N5",
    };
    let count = data
        .get("count")
        .and_then(|v| v.as_u64())
        .unwrap_or(8)
        .clamp(1, 15) as usize;

    let display_title = if short_title.is_empty() { &title } else { &short_title };
    let system_prompt = format!(
        r#"You are a Japanese pedagogical exam generator for JLPT {level}.
Generate {count} fresh, educational quiz questions for the lesson "{display_title}".
Output MUST be strict JSON only (an array of question objects), with NO markdown formatting:
[
  {{
    "id": "ai-gen-1",
    "type": "multiple-choice",
    "prompt": "Complete the sentence with the correct form:",
    "question": "Example sentence...",
    "romaji": "Example romaji...",
    "options": ["Choice A", "Choice B", "Choice C", "Choice D"],
    "romajiOptions": ["Romaji A", "Romaji B", "Romaji C", "Romaji D"],
    "correctAnswer": 1,
    "explanation": "Clear grammatical explanation"
  }}
]"#
    );

    let user_prompt = format!(
        "Lesson: {title} ({subtitle})\nGenerate {count} varied quiz questions adhering to the format."
    );

    let messages = vec![
        ChatMessage { role: "system".to_string(), content: system_prompt },
        ChatMessage { role: "user".to_string(), content: user_prompt },
    ];

    let raw_text = match state.query_best_provider(&messages, 1400, 0.4, 15000).await {
        Ok(r) => r,
        Err(_) => return Ok(None),
    };

    let parsed = match extract_json_from_llm(&raw_text, true) {
        Ok(Value::Array(arr)) => arr,
        _ => return Ok(None),
    };

    let mut valid = Vec::new();
    for (idx, q) in parsed.iter().enumerate() {
        if valid.len() >= count {
            break;
        }
        let question = sanitize_ai_field(q.get("question").and_then(|v| v.as_str()).unwrap_or(""));
        let Some(opts_arr) = q.get("options").and_then(|v| v.as_array()) else {
            continue;
        };
        if question.is_empty() || opts_arr.len() < 2 || opts_arr.len() > 6 {
            continue;
        }
        let clean_options: Vec<String> = opts_arr
            .iter()
            .filter_map(|o| o.as_str().map(sanitize_ai_field))
            .filter(|s| !s.is_empty())
            .collect();
        if clean_options.len() != opts_arr.len() {
            continue;
        }
        let Some(correct_idx) = q.get("correctAnswer").and_then(|v| v.as_u64()) else {
            continue;
        };
        if (correct_idx as usize) >= clean_options.len() {
            continue;
        }

        let id = sanitize_ai_field(q.get("id").and_then(|v| v.as_str()).unwrap_or(""));
        let prompt = sanitize_ai_field(q.get("prompt").and_then(|v| v.as_str()).unwrap_or(""));
        let romaji = sanitize_ai_field(q.get("romaji").and_then(|v| v.as_str()).unwrap_or(""));
        let explanation = sanitize_ai_field(q.get("explanation").and_then(|v| v.as_str()).unwrap_or(""));

        let mut obj = serde_json::Map::new();
        obj.insert("id".into(), json!(if id.is_empty() { format!("ai-gen-{}", idx + 1) } else { id }));
        obj.insert("type".into(), json!("multiple-choice"));
        obj.insert("prompt".into(), json!(if prompt.is_empty() { "Choose the best answer:".to_string() } else { prompt }));
        obj.insert("question".into(), json!(question));
        obj.insert("romaji".into(), json!(romaji));
        obj.insert("options".into(), json!(clean_options));
        obj.insert("correctAnswer".into(), json!(correct_idx));
        obj.insert("explanation".into(), json!(explanation));

        if let Some(ro_arr) = q.get("romajiOptions").and_then(|v| v.as_array()) {
            if ro_arr.len() == opts_arr.len() {
                let clean_ro: Vec<String> = ro_arr
                    .iter()
                    .map(|r| sanitize_ai_field(r.as_str().unwrap_or("")))
                    .collect();
                obj.insert("romajiOptions".into(), json!(clean_ro));
            }
        }
        valid.push(Value::Object(obj));
    }

    if valid.is_empty() {
        Ok(None)
    } else {
        Ok(Some(Value::Array(valid)))
    }
}
