use serde_json::Value;

/// Extract the first balanced JSON object or array from raw LLM text output.
/// String-aware so braces/brackets inside JSON string literals never skew depth matching.
pub fn extract_json_from_llm(raw_text: &str, expect_array: bool) -> Result<Value, String> {
    let mut trimmed = raw_text.trim().trim_start_matches('\u{feff}').trim();

    if let Some(rest) = trimmed.strip_prefix("```") {
        let rest = rest.trim_start();
        let rest = if rest.len() >= 4 && rest[..4].eq_ignore_ascii_case("json") {
            &rest[4..]
        } else {
            rest
        };
        trimmed = rest.trim_start();
    }
    if let Some(rest) = trimmed.strip_suffix("```") {
        trimmed = rest.trim_end();
    }
    trimmed = trimmed.trim();

    if trimmed.is_empty() {
        return Err("LLM returned empty response".to_string());
    }

    if let Ok(direct) = serde_json::from_str::<Value>(trimmed) {
        let valid = if expect_array {
            direct.is_array()
        } else {
            direct.is_object()
        };
        if valid {
            return Ok(direct);
        }
    }

    let open_char = if expect_array { '[' } else { '{' };
    let close_char = if expect_array { ']' } else { '}' };

    let char_indices: Vec<(usize, char)> = trimmed.char_indices().collect();
    for start_idx in 0..char_indices.len() {
        if char_indices[start_idx].1 != open_char {
            continue;
        }
        let start_byte = char_indices[start_idx].0;
        let mut depth: i32 = 0;
        let mut in_string = false;
        let mut escaped = false;

        for &(byte_pos, ch) in &char_indices[start_idx..] {
            if escaped {
                escaped = false;
                continue;
            }
            if ch == '\\' && in_string {
                escaped = true;
                continue;
            }
            if ch == '"' {
                in_string = !in_string;
                continue;
            }
            if in_string {
                continue;
            }

            if ch == open_char {
                depth += 1;
            } else if ch == close_char {
                depth -= 1;
                if depth == 0 {
                    let end_byte = byte_pos + ch.len_utf8();
                    let candidate = &trimmed[start_byte..end_byte];
                    if let Ok(parsed) = serde_json::from_str::<Value>(candidate) {
                        let valid = if expect_array {
                            parsed.is_array()
                        } else {
                            parsed.is_object()
                        };
                        if valid {
                            return Ok(parsed);
                        }
                    }
                    break;
                }
            }
        }
    }

    Err(format!(
        "No valid JSON {} found in LLM output",
        if expect_array { "array" } else { "object" }
    ))
}

/// Clean HTML entities, stray markup tags, and delimiter noise AFTER JSON parsing.
pub fn sanitize_ai_field(text: &str) -> String {
    // Strip HTML/XML-like tags <...>
    let mut no_tags = String::with_capacity(text.len());
    let mut chars = text.chars().peekable();
    while let Some(c) = chars.next() {
        if c == '<' {
            if let Some(&next) = chars.peek() {
                if next == '/' || next.is_ascii_alphabetic() {
                    let mut consumed = false;
                    let mut buf = String::new();
                    for tc in chars.by_ref() {
                        if tc == '>' {
                            consumed = true;
                            break;
                        }
                        buf.push(tc);
                    }
                    if !consumed {
                        no_tags.push('<');
                        no_tags.push_str(&buf);
                    }
                    continue;
                }
            }
        }
        no_tags.push(c);
    }

    let decoded = no_tags
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&mdash;", "—")
        .replace("&ndash;", "–")
        .replace("&amp;", "&")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&apos;", "'");

    // Strip ::token:: delimiter noise
    let mut out = String::with_capacity(decoded.len());
    let bytes = decoded.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if i + 2 < bytes.len() && &bytes[i..i + 2] == b"::" {
            let mut j = i + 2;
            while j < bytes.len()
                && (bytes[j].is_ascii_alphanumeric()
                    || bytes[j] == b'_'
                    || bytes[j] == b'.'
                    || bytes[j] == b'-')
            {
                j += 1;
            }
            if j > i + 2 && j + 1 < bytes.len() && &bytes[j..j + 2] == b"::" {
                i = j + 2;
                continue;
            }
        }
        if let Some(ch) = decoded[i..].chars().next() {
            out.push(ch);
            i += ch.len_utf8();
        } else {
            break;
        }
    }

    out.trim().to_string()
}

/// Validate and normalize user-provided text bound for local AI IPC prompts.
pub fn sanitize_user_text(value: &str, max_len: usize) -> String {
    value
        .chars()
        .filter(|&c| {
            let code = c as u32;
            !(code <= 0x08 || code == 0x0B || code == 0x0C || (0x0E..=0x1F).contains(&code) || code == 0x7F)
        })
        .collect::<String>()
        .trim()
        .chars()
        .take(max_len)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn extracts_fenced_json_ignoring_braces_in_strings() {
        let raw = "Sure! Here is the JSON:\n```json\n{\"text\": \"use {wa} here\", \"score\": 91}\n```\nHope this helps!";
        let parsed = extract_json_from_llm(raw, false).unwrap();
        assert_eq!(parsed["score"], 91);
        assert_eq!(parsed["text"], "use {wa} here");
    }

    #[test]
    fn sanitizes_html_entities_and_control_chars() {
        assert_eq!(
            sanitize_ai_field("<b>Hello</b> &mdash; ::tag:: world"),
            "Hello —  world"
        );
        assert_eq!(sanitize_user_text("  abc\x00def\x07  ", 5), "abcde");
    }
}
