/**
 * Extract the first balanced JSON object or array from raw LLM text output.
 * String-aware so braces/brackets inside JSON string literals never skew depth matching.
 */
export function extractJsonFromLLM(rawText, expectArray = false) {
  if (typeof rawText !== 'string') {
    throw new Error('LLM returned non-string response');
  }

  const trimmed = rawText
    .replace(/^[\uFEFF\s]+|[\s]+$/g, '')
    .replace(/^```(?:json|JSON)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!trimmed) {
    throw new Error('LLM returned empty response');
  }

  try {
    const direct = JSON.parse(trimmed);
    if (expectArray ? Array.isArray(direct) : (direct && typeof direct === 'object' && !Array.isArray(direct))) {
      return direct;
    }
  } catch {
    // Fall through to balanced scanner when prose surrounds JSON.
  }

  const openChar = expectArray ? '[' : '{';
  const closeChar = expectArray ? ']' : '}';

  for (let start = 0; start < trimmed.length; start += 1) {
    if (trimmed[start] !== openChar) continue;

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < trimmed.length; i += 1) {
      const ch = trimmed[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\' && inString) {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;

      if (ch === openChar) {
        depth += 1;
      } else if (ch === closeChar) {
        depth -= 1;
        if (depth === 0) {
          const candidate = trimmed.slice(start, i + 1);
          try {
            const parsed = JSON.parse(candidate);
            if (expectArray ? Array.isArray(parsed) : (parsed && typeof parsed === 'object' && !Array.isArray(parsed))) {
              return parsed;
            }
          } catch {
            // Try next candidate start if this span wasn't valid JSON.
          }
          break;
        }
      }
    }
  }

  throw new Error(`No valid JSON ${expectArray ? 'array' : 'object'} found in LLM output`);
}

/**
 * Clean HTML entities, stray markup tags, and delimiter noise AFTER JSON parsing.
 */
export function sanitizeAiField(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/::[a-z0-9_.-]+::/gi, '')
    .trim();
}

/**
 * Validate and normalize user-provided text bound for local AI IPC prompts.
 */
export function sanitizeUserText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export default {
  extractJsonFromLLM,
  sanitizeAiField,
  sanitizeUserText,
};
