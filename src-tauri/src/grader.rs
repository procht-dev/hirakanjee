use ab_glyph::{Font, FontVec, PxScale, ScaleFont};
use base64::Engine;
use image::imageops::FilterType;
use image::{GenericImageView, GrayImage, Luma};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Mutex;
use tract_onnx::prelude::*;

const MAX_IMAGE_DIMENSION: u32 = 2048;
const MAX_DATA_URL_LEN: usize = 2_500_000;
const MAX_TARGET_CHAR_LEN: usize = 16;

const HIGH_SIMILARITY_KATAKANA: [char; 8] = ['ソ', 'ン', 'シ', 'ツ', 'ア', 'マ', 'ウ', 'ラ'];
const COMPLEX_KANJI: &str = "語間聞話勉強読駅食飲校買曜書新電道帰漢朝高答黒勝寒暑遊";

type RunnableOnnxModel = SimplePlan<TypedFact, Box<dyn TypedOp>, Graph<TypedFact, Box<dyn TypedOp>>>;

#[derive(Debug, Deserialize)]
struct ClassLabels {
    chars: Vec<String>,
    char_to_id: HashMap<String, usize>,
}

struct LoadedGrader {
    model: RunnableOnnxModel,
    labels: ClassLabels,
    font: Option<FontVec>,
}

pub struct GraderState {
    model_dirs: Vec<PathBuf>,
    loaded: Mutex<Option<LoadedGrader>>,
}

impl GraderState {
    pub fn new(model_dirs: Vec<PathBuf>) -> Self {
        Self {
            model_dirs,
            loaded: Mutex::new(None),
        }
    }

    fn find_file(&self, filename: &str) -> Option<PathBuf> {
        for dir in &self.model_dirs {
            let candidate = dir.join(filename);
            if candidate.exists() {
                return Some(candidate);
            }
        }
        None
    }

    fn ensure_loaded<'a>(
        &self,
        guard: &'a mut Option<LoadedGrader>,
    ) -> Result<&'a LoadedGrader, String> {
        if guard.is_none() {
            let model_path = self
                .find_file("kanji_ETL9G.onnx")
                .ok_or_else(|| "Model file not found: kanji_ETL9G.onnx".to_string())?;
            let labels_path = self
                .find_file("class_labels.json")
                .ok_or_else(|| "Class labels file not found: class_labels.json".to_string())?;

            let labels_raw = std::fs::read_to_string(&labels_path)
                .map_err(|e| format!("Failed reading class_labels.json: {e}"))?;
            let labels: ClassLabels = serde_json::from_str(&labels_raw)
                .map_err(|e| format!("Failed parsing class_labels.json: {e}"))?;

            let model = tract_onnx::onnx()
                .model_for_path(&model_path)
                .map_err(|e| format!("Failed loading ONNX model: {e}"))?
                .with_input_fact(0, f32::fact([1, 1, 64, 64]).into())
                .map_err(|e| format!("Failed setting ONNX input shape: {e}"))?
                .into_optimized()
                .map_err(|e| format!("Failed optimizing ONNX model: {e}"))?
                .into_runnable()
                .map_err(|e| format!("Failed preparing ONNX runnable plan: {e}"))?;

            let font = load_japanese_font(&self.model_dirs);

            *guard = Some(LoadedGrader {
                model,
                labels,
                font,
            });
        }

        Ok(guard.as_ref().unwrap())
    }

    pub fn grade_data_url(
        &self,
        data_url: &str,
        target_char: Option<&str>,
        script: Option<&str>,
    ) -> Value {
        if !is_valid_image_data_url(data_url) {
            return error_result("Invalid canvas image payload.");
        }
        if data_url.len() > MAX_DATA_URL_LEN {
            return error_result("Canvas image exceeds maximum allowed size.");
        }
        if let Some(s) = script {
            if !s.is_empty() && s != "hiragana" && s != "katakana" && s != "kanji" {
                return error_result("Invalid script parameter.");
            }
        }

        let clean_target: Option<String> = target_char
            .map(|t| t.trim().chars().take(MAX_TARGET_CHAR_LEN).collect::<String>())
            .filter(|t| !t.is_empty());
        let clean_script = script.filter(|s| *s == "hiragana" || *s == "katakana" || *s == "kanji");

        let mut guard = match self.loaded.lock() {
            Ok(g) => g,
            Err(_) => return error_result("Handwriting grader lock poisoned."),
        };

        let grader = match self.ensure_loaded(&mut guard) {
            Ok(g) => g,
            Err(e) => return error_result(&format!("Failed to initialize AI model: {e}")),
        };

        let payload = match data_url.split_once(',') {
            Some((_, b64)) => b64,
            None => return error_result("Invalid base64 image payload."),
        };

        let raw_bytes = match base64::engine::general_purpose::STANDARD.decode(payload.trim()) {
            Ok(b) => b,
            Err(e) => return error_result(&format!("Invalid input image: {e}")),
        };

        let (input_grid, stroke_density) = match preprocess_image_bytes(&raw_bytes) {
            Ok(Some(res)) => res,
            Ok(None) => {
                return json!({
                    "identity": {
                        "target": clean_target,
                        "predicted_char": "",
                        "predicted_class_index": "None",
                        "confidence": 0.0,
                        "is_correct": false,
                    },
                    "quality": {
                        "percent": 0.0,
                        "score": 0.0,
                    },
                    "message": "No character detected. Please draw on the pad before grading."
                });
            }
            Err(e) => return error_result(&format!("Invalid input image: {e}")),
        };

        grade_preprocessed(
            grader,
            &input_grid,
            stroke_density,
            clean_target.as_deref(),
            clean_script,
        )
    }
}

fn error_result(msg: &str) -> Value {
    json!({
        "error": msg,
        "identity": null,
        "quality": { "percent": 0.0 }
    })
}

fn is_valid_image_data_url(data_url: &str) -> bool {
    let lower = data_url.get(..32).unwrap_or(data_url).to_ascii_lowercase();
    lower.starts_with("data:image/png;base64,")
        || lower.starts_with("data:image/jpeg;base64,")
        || lower.starts_with("data:image/webp;base64,")
}

fn load_japanese_font(model_dirs: &[PathBuf]) -> Option<FontVec> {
    let mut candidates: Vec<PathBuf> = Vec::new();

    #[cfg(target_os = "windows")]
    {
        let windir = std::env::var("WINDIR").unwrap_or_else(|_| "C:\\Windows".to_string());
        let fonts_dir = PathBuf::from(windir).join("Fonts");
        for name in ["meiryo.ttc", "YuGothM.ttc", "YuGothR.ttc", "msgothic.ttc", "msmincho.ttc"] {
            candidates.push(fonts_dir.join(name));
        }
    }

    #[cfg(target_os = "macos")]
    {
        for fp in [
            "/System/Library/Fonts/ヒラギノ角ゴシック W3.ttc",
            "/System/Library/Fonts/Hiragino Sans GB.ttc",
            "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
            "/Library/Fonts/NotoSansJP-Regular.otf",
        ] {
            candidates.push(PathBuf::from(fp));
        }
    }

    #[cfg(target_os = "linux")]
    {
        for fp in [
            "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
            "/usr/share/fonts/truetype/fonts-japanese-gothic.ttf",
        ] {
            candidates.push(PathBuf::from(fp));
        }
    }

    for dir in model_dirs {
        let bundled = dir.join("fonts");
        if let Ok(entries) = std::fs::read_dir(&bundled) {
            for entry in entries.flatten() {
                let p = entry.path();
                if let Some(ext) = p.extension().and_then(|e| e.to_str()) {
                    let ext_l = ext.to_ascii_lowercase();
                    if ext_l == "ttf" || ext_l == "otf" || ext_l == "ttc" {
                        candidates.push(p);
                    }
                }
            }
        }
    }

    for path in candidates {
        if path.exists() {
            if let Ok(bytes) = std::fs::read(&path) {
                if let Ok(font) = FontVec::try_from_vec_and_index(bytes, 0) {
                    return Some(font);
                }
            }
        }
    }
    None
}

fn preprocess_image_bytes(bytes: &[u8]) -> Result<Option<([f32; 64 * 64], f32)>, String> {
    let dyn_img = image::load_from_memory(bytes).map_err(|e| format!("Failed decoding image: {e}"))?;
    let (w, h) = dyn_img.dimensions();
    if w < 1 || h < 1 || w > MAX_IMAGE_DIMENSION || h > MAX_IMAGE_DIMENSION {
        return Err(format!(
            "Image dimensions ({w}x{h}) exceed maximum allowed ({MAX_IMAGE_DIMENSION}x{MAX_IMAGE_DIMENSION})"
        ));
    }

    // Composite RGBA onto white background, matching Python Pillow pipeline
    let rgba = dyn_img.to_rgba8();
    let mut gray = vec![0.0_f32; (w * h) as usize];
    for (i, px) in rgba.pixels().enumerate() {
        let a = px[3] as f32 / 255.0;
        let r = px[0] as f32 * a + 255.0 * (1.0 - a);
        let g = px[1] as f32 * a + 255.0 * (1.0 - a);
        let b = px[2] as f32 * a + 255.0 * (1.0 - a);
        gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }

    // Sample border pixels median to detect light vs dark background polarity
    let bg_estimate = if w >= 2 && h >= 2 {
        let mut border = Vec::with_capacity((2 * w + 2 * h) as usize);
        for x in 0..w {
            border.push(gray[x as usize]);
            border.push(gray[((h - 1) * w + x) as usize]);
        }
        for y in 0..h {
            border.push(gray[(y * w) as usize]);
            border.push(gray[(y * w + (w - 1)) as usize]);
        }
        border.sort_by(|a, b| a.total_cmp(b));
        border[border.len() / 2]
    } else {
        gray.iter().sum::<f32>() / (gray.len().max(1) as f32)
    };

    if bg_estimate > 128.0 {
        for v in &mut gray {
            *v = 255.0 - *v;
        }
    }

    let resized = match crop_and_center_array(&gray, w as usize, h as usize, 25.0) {
        Some(img) => img,
        None => return Ok(None),
    };

    let mut out = [0.0_f32; 64 * 64];
    let mut dense_pixels = 0usize;
    for (idx, p) in resized.pixels().enumerate() {
        let v = p[0] as f32 / 255.0;
        out[idx] = v;
        if v > 0.1 {
            dense_pixels += 1;
        }
    }
    let stroke_density = dense_pixels as f32 / (64.0 * 64.0);
    Ok(Some((out, stroke_density)))
}

fn crop_and_center_array(arr: &[f32], w: usize, h: usize, threshold: f32) -> Option<GrayImage> {
    let mut ymin = h;
    let mut ymax = 0usize;
    let mut xmin = w;
    let mut xmax = 0usize;
    let mut any = false;

    for y in 0..h {
        for x in 0..w {
            if arr[y * w + x] > threshold {
                any = true;
                if y < ymin {
                    ymin = y;
                }
                if y > ymax {
                    ymax = y;
                }
                if x < xmin {
                    xmin = x;
                }
                if x > xmax {
                    xmax = x;
                }
            }
        }
    }
    if !any {
        return None;
    }

    let ch = ymax - ymin + 1;
    let cw = xmax - xmin + 1;
    let max_dim = ch.max(cw);
    let margin = (max_dim as f32 * 0.12) as usize + 2;
    let canvas_dim = max_dim + 2 * margin;

    let mut square = GrayImage::new(canvas_dim as u32, canvas_dim as u32);
    let pad_y = (canvas_dim - ch) / 2;
    let pad_x = (canvas_dim - cw) / 2;

    for y in 0..ch {
        for x in 0..cw {
            let val = arr[(ymin + y) * w + (xmin + x)].clamp(0.0, 255.0) as u8;
            square.put_pixel((pad_x + x) as u32, (pad_y + y) as u32, Luma([val]));
        }
    }

    Some(image::imageops::resize(&square, 64, 64, FilterType::Triangle))
}

fn max_filter_3x3(img: &GrayImage) -> GrayImage {
    let (w, h) = img.dimensions();
    let mut out = GrayImage::new(w, h);
    for y in 0..h {
        for x in 0..w {
            let mut m = 0u8;
            let y0 = y.saturating_sub(1);
            let y1 = (y + 1).min(h - 1);
            let x0 = x.saturating_sub(1);
            let x1 = (x + 1).min(w - 1);
            for yy in y0..=y1 {
                for xx in x0..=x1 {
                    let v = img.get_pixel(xx, yy)[0];
                    if v > m {
                        m = v;
                    }
                }
            }
            out.put_pixel(x, y, Luma([m]));
        }
    }
    out
}

fn evaluate_structural_similarity(
    user_grid: &[f32; 64 * 64],
    target_char: &str,
    font: Option<&FontVec>,
) -> (bool, f64, f64) {
    let font = match font {
        Some(f) => f,
        None => return (false, 0.0, 0.0),
    };
    let safe_target: String = target_char.trim().chars().take(MAX_TARGET_CHAR_LEN).collect();
    if safe_target.is_empty() {
        return (false, 0.0, 0.0);
    }

    let scale = PxScale::from(72.0);
    let scaled_font = font.as_scaled(scale);
    let char_count = safe_target.chars().count().max(1);
    let render_w = (96 * char_count + 48).max(160);
    let render_h = 160usize;
    let mut ref_buf = vec![0.0_f32; render_w * render_h];

    let mut caret_x = 24.0_f32;
    let baseline_y = 24.0 + scaled_font.ascent();

    for ch in safe_target.chars() {
        let glyph_id = font.glyph_id(ch);
        if glyph_id.0 == 0 {
            // Missing glyph in font; avoid grading against tofu box
            return (false, 0.0, 0.0);
        }
        let glyph = glyph_id.with_scale_and_position(scale, ab_glyph::point(caret_x, baseline_y));
        if let Some(outlined) = font.outline_glyph(glyph) {
            let bounds = outlined.px_bounds();
            outlined.draw(|gx, gy, cov| {
                let px = bounds.min.x as i32 + gx as i32;
                let py = bounds.min.y as i32 + gy as i32;
                if px >= 0 && (px as usize) < render_w && py >= 0 && (py as usize) < render_h {
                    let idx = (py as usize) * render_w + (px as usize);
                    let val = (cov * 255.0).clamp(0.0, 255.0);
                    if val > ref_buf[idx] {
                        ref_buf[idx] = val;
                    }
                }
            });
        }
        caret_x += scaled_font.h_advance(glyph_id);
    }

    let ref_centered = match crop_and_center_array(&ref_buf, render_w, render_h, 20.0) {
        Some(img) => img,
        None => return (false, 0.0, 0.0),
    };
    let ref_thick = max_filter_3x3(&ref_centered);

    let mut intersection = 0.0_f64;
    let mut union = 0.0_f64;
    for (idx, p) in ref_thick.pixels().enumerate() {
        let u_bin = user_grid[idx] > 0.2;
        let r_bin = (p[0] as f32 / 255.0) > 0.2;
        if u_bin && r_bin {
            intersection += 1.0;
        }
        if u_bin || r_bin {
            union += 1.0;
        }
    }

    let iou = intersection / (union + 1e-6);
    let score = if iou >= 0.40 {
        80.0 + ((iou - 0.40) * 55.0).min(18.0)
    } else if iou >= 0.20 {
        65.0 + (iou - 0.20) * 75.0
    } else {
        (iou * 250.0).max(10.0)
    };

    let is_lookalike = safe_target.chars().count() == 1
        && safe_target
            .chars()
            .next()
            .map(|c| HIGH_SIMILARITY_KATAKANA.contains(&c))
            .unwrap_or(false);

    let is_match = if is_lookalike {
        score >= 72.0 && iou >= 0.30
    } else {
        score >= 65.0
    };

    let conf = (iou * 1.6).clamp(0.40, 0.98);
    (is_match, score, conf)
}

fn is_hiragana_char(s: &str) -> bool {
    s.chars().next().map(|c| ('\u{3040}'..='\u{309f}').contains(&c)).unwrap_or(false)
}

fn is_katakana_char(s: &str) -> bool {
    s.chars().next().map(|c| ('\u{30a0}'..='\u{30ff}').contains(&c)).unwrap_or(false)
}

fn is_kanji_char(s: &str) -> bool {
    s.chars()
        .next()
        .map(|c| c == '\u{3005}' || ('\u{3400}'..='\u{4dbf}').contains(&c) || ('\u{4e00}'..='\u{9fff}').contains(&c))
        .unwrap_or(false)
}

fn softmax(logits: &[f32]) -> Vec<f64> {
    let max_val = logits
        .iter()
        .copied()
        .fold(f32::NEG_INFINITY, f32::max) as f64;
    let exps: Vec<f64> = logits.iter().map(|&x| ((x as f64) - max_val).exp()).collect();
    let sum: f64 = exps.iter().sum::<f64>().max(1e-12);
    exps.into_iter().map(|e| e / sum).collect()
}

#[derive(Serialize)]
struct TopPrediction {
    char: String,
    confidence: f64,
}

fn grade_preprocessed(
    grader: &LoadedGrader,
    input_grid: &[f32; 64 * 64],
    stroke_density: f32,
    target_opt: Option<&str>,
    script_opt: Option<&str>,
) -> Value {
    let mut script = script_opt;
    if script.is_none() {
        if let Some(t) = target_opt {
            if is_hiragana_char(t) {
                script = Some("hiragana");
            } else if is_katakana_char(t) {
                script = Some("katakana");
            } else if is_kanji_char(t) {
                script = Some("kanji");
            }
        }
    }

    let tensor: Tensor = match tract_ndarray::Array4::from_shape_vec(
        (1, 1, 64, 64),
        input_grid.to_vec(),
    ) {
        Ok(arr) => arr.into(),
        Err(e) => return error_result(&format!("Failed building input tensor: {e}")),
    };

    let outputs = match grader.model.run(tvec!(tensor.into())) {
        Ok(o) => o,
        Err(e) => return error_result(&format!("ONNX inference error: {e}")),
    };

    let logits_view = match outputs[0].to_array_view::<f32>() {
        Ok(v) => v,
        Err(e) => return error_result(&format!("Failed reading ONNX output logits: {e}")),
    };

    let mut masked_logits: Vec<f32> = logits_view.iter().copied().collect();
    let chars = &grader.labels.chars;
    let char_to_id = &grader.labels.char_to_id;

    if script == Some("hiragana") {
        for (i, c) in chars.iter().enumerate() {
            if i < masked_logits.len() && !is_hiragana_char(c) {
                masked_logits[i] = -1e9;
            }
        }
    } else if script == Some("kanji") {
        for (i, c) in chars.iter().enumerate() {
            if i < masked_logits.len() && !is_kanji_char(c) {
                masked_logits[i] = -1e9;
            }
        }
    }

    let probs = softmax(&masked_logits);

    let mut ranked_indices: Vec<usize> = (0..chars.len().min(probs.len())).collect();
    ranked_indices.sort_by(|&a, &b| probs[b].total_cmp(&probs[a]));

    let top_predictions: Vec<TopPrediction> = ranked_indices
        .iter()
        .take(5)
        .map(|&idx| TopPrediction {
            char: chars[idx].clone(),
            confidence: probs[idx],
        })
        .collect();

    let top_idx = ranked_indices.first().copied().unwrap_or(0);
    let mut pred_char = chars.get(top_idx).cloned().unwrap_or_default();
    let mut pred_conf = probs.get(top_idx).copied().unwrap_or(0.0);

    let target = target_opt
        .map(|s| s.to_string())
        .unwrap_or_else(|| pred_char.clone());

    let is_target_in_vocab = target.chars().count() == 1 && char_to_id.contains_key(&target);

    if (!is_target_in_vocab || script == Some("katakana")) && grader.font.is_none() {
        return error_result("No Japanese font available for structural character grading.");
    }

    let (struct_match, struct_score, struct_conf) =
        evaluate_structural_similarity(input_grid, &target, grader.font.as_ref());

    let is_correct: bool;
    let mut base_quality: f64;
    let rank: usize;

    if is_target_in_vocab && script != Some("katakana") {
        let target_idx = char_to_id[&target];
        let target_conf = probs.get(target_idx).copied().unwrap_or(0.0);
        rank = ranked_indices
            .iter()
            .position(|&i| i == target_idx)
            .map(|p| p + 1)
            .unwrap_or(ranked_indices.len());

        is_correct = rank == 1
            || (struct_score >= 64.0 && (rank <= 5 || target_conf >= 0.03))
            || struct_score >= 70.0;

        if is_correct {
            let cnn_score = if rank == 1 {
                80.0 + (target_conf * 22.0).min(18.0)
            } else if rank == 2 {
                75.0 + (target_conf * 25.0).min(15.0)
            } else {
                70.0 + (target_conf * 30.0).min(12.0)
            };

            base_quality = if struct_score >= 65.0 {
                struct_score.max(struct_score * 0.5 + cnn_score * 0.5)
            } else {
                cnn_score.max(struct_score * 0.35 + cnn_score * 0.65)
            };

            pred_char = target.clone();
            let chosen_conf = if rank == 1 { pred_conf } else { target_conf };
            pred_conf = chosen_conf.max(struct_conf);
        } else {
            base_quality = if rank == 2 {
                (50.0 + target_conf * 45.0).max(55.0)
            } else if rank == 3 {
                (38.0 + target_conf * 35.0).max(42.0)
            } else {
                (struct_score * 0.6).min(50.0).max(15.0)
            };
        }
    } else {
        is_correct = struct_match;
        base_quality = struct_score;
        rank = if is_correct { 1 } else { 2 };
        if is_correct {
            pred_char = target.clone();
            pred_conf = struct_conf;
        }
    }

    let is_complex_kanji = script == Some("kanji")
        && target.chars().next().map(|c| COMPLEX_KANJI.contains(c)).unwrap_or(false);
    let density_ceiling = if is_complex_kanji { 0.80_f32 } else { 0.70_f32 };

    if stroke_density < 0.01 {
        base_quality *= 0.5;
    } else if stroke_density > density_ceiling {
        base_quality *= 0.7;
    }

    let quality_percent = if base_quality.is_finite() {
        base_quality.clamp(0.0, 99.5)
    } else {
        0.0
    };

    let message = if is_correct {
        if quality_percent >= 90.0 {
            format!("Perfect! Beautiful stroke form for '{target}'.")
        } else if quality_percent >= 80.0 {
            format!("Excellent! Character '{target}' recognized clearly.")
        } else if quality_percent >= 68.0 {
            format!("Good work on '{target}'. Try refining stroke balance or spacing.")
        } else {
            format!("Recognized as '{target}', but try drawing with clearer, more distinct strokes.")
        }
    } else if rank == 2 || rank == 3 || (55.0..68.0).contains(&quality_percent) {
        format!("Almost there! Looks close to '{target}'. Check the stroke proportions and shape.")
    } else {
        format!("Character drawn appears to be '{pred_char}' rather than '{target}'. Try again!")
    };

    let rounded_percent = (quality_percent * 10.0).round() / 10.0;
    let rounded_score = ((quality_percent / 100.0) * 1000.0).round() / 1000.0;
    let rounded_density = ((stroke_density as f64) * 1000.0).round() / 1000.0;

    json!({
        "identity": {
            "target": target,
            "predicted_char": pred_char,
            "predicted_class_index": pred_char,
            "confidence": if pred_conf.is_finite() { pred_conf } else { 0.0 },
            "is_correct": is_correct,
            "rank": rank,
            "top_predictions": top_predictions,
        },
        "quality": {
            "percent": rounded_percent,
            "score": rounded_score,
            "stroke_density": rounded_density,
        },
        "message": message,
    })
}

#[tauri::command]
#[allow(non_snake_case)]
pub async fn ai_grade_image(
    state: tauri::State<'_, GraderState>,
    dataUrl: String,
    targetChar: Option<String>,
    script: Option<String>,
) -> Result<Value, String> {
    Ok(state.grade_data_url(&dataUrl, targetChar.as_deref(), script.as_deref()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::Path;

    #[test]
    fn onnx_model_loads_and_grades_blank_canvas() {
        let model_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("resources/models");
        let state = GraderState::new(vec![model_dir]);

        // Generate a 64x64 pure white PNG data URL (blank canvas)
        let img = GrayImage::from_pixel(64, 64, Luma([255]));
        let mut png_bytes = Vec::new();
        let mut cursor = std::io::Cursor::new(&mut png_bytes);
        image::DynamicImage::ImageLuma8(img)
            .write_to(&mut cursor, image::ImageFormat::Png)
            .unwrap();
        let data_url = format!(
            "data:image/png;base64,{}",
            base64::engine::general_purpose::STANDARD.encode(&png_bytes)
        );

        let res = state.grade_data_url(&data_url, Some("あ"), Some("hiragana"));
        assert!(res.get("error").is_none(), "Unexpected error: {res}");
        assert_eq!(res["identity"]["is_correct"], Value::Bool(false));
        assert_eq!(res["quality"]["percent"], json!(0.0));
    }

    #[test]
    fn onnx_model_runs_inference_on_drawn_stroke() {
        let model_dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("resources/models");
        let state = GraderState::new(vec![model_dir]);

        // Draw a horizontal bar ('一' kanji) on white canvas
        let mut img = GrayImage::from_pixel(128, 128, Luma([255]));
        for y in 58..70 {
            for x in 20..108 {
                img.put_pixel(x, y, Luma([0]));
            }
        }
        let mut png_bytes = Vec::new();
        let mut cursor = std::io::Cursor::new(&mut png_bytes);
        image::DynamicImage::ImageLuma8(img)
            .write_to(&mut cursor, image::ImageFormat::Png)
            .unwrap();
        let data_url = format!(
            "data:image/png;base64,{}",
            base64::engine::general_purpose::STANDARD.encode(&png_bytes)
        );

        let res = state.grade_data_url(&data_url, Some("一"), Some("kanji"));
        assert!(res.get("error").is_none(), "Unexpected error: {res}");
        assert_eq!(res["identity"]["target"], json!("一"));
        assert_eq!(res["identity"]["is_correct"], Value::Bool(true));
        assert!(res["quality"]["percent"].as_f64().unwrap_or(0.0) >= 65.0);
    }
}
