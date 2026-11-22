"""
AI Handwriting Grader and Classifier for Hirakanjee
Evaluates canvas drawings against ETL9G-trained ONNX character models.
"""

import os
import sys
import io
import json
import math
import base64
import platform
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = 4096 * 4096
MAX_IMAGE_DIMENSION = 2048
MAX_BASE64_LENGTH = 5_000_000
MAX_TARGET_CHAR_LEN = 16

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stdin, 'reconfigure'):
    sys.stdin.reconfigure(encoding='utf-8')

_SESSION = None
_LABELS = None
_FONT_CACHE = {}


def _sanitize_json_value(obj):
    """Ensure all floats are finite before serializing with allow_nan=False."""
    if isinstance(obj, float):
        return obj if math.isfinite(obj) else 0.0
    if isinstance(obj, np.floating):
        val = float(obj)
        return val if math.isfinite(val) else 0.0
    if isinstance(obj, dict):
        return {k: _sanitize_json_value(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_sanitize_json_value(v) for v in obj]
    return obj


def _json_dumps(obj, **kwargs):
    return json.dumps(_sanitize_json_value(obj), allow_nan=False, **kwargs)

def find_japanese_font(size=72):
    """Find and cache a readable Japanese system font across Windows, macOS, and Linux."""
    if size in _FONT_CACHE:
        return _FONT_CACHE[size]

    from PIL import ImageFont

    system = platform.system()
    candidates = []
    if system == 'Windows':
        fonts_dir = os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts')
        candidates = [
            os.path.join(fonts_dir, name)
            for name in ('meiryo.ttc', 'YuGothM.ttc', 'YuGothR.ttc', 'msgothic.ttc', 'msmincho.ttc')
        ]
    elif system == 'Darwin':
        candidates = [
            '/System/Library/Fonts/ヒラギノ角ゴシック W3.ttc',
            '/System/Library/Fonts/Hiragino Sans GB.ttc',
            '/System/Library/Fonts/Supplemental/Arial Unicode.ttf',
            '/Library/Fonts/NotoSansJP-Regular.otf',
        ]
    else:
        candidates = [
            '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
            '/usr/share/fonts/noto-cjk/NotoSansCJK-Regular.ttc',
            '/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc',
            '/usr/share/fonts/truetype/fonts-japanese-gothic.ttf',
            '/usr/share/fonts/truetype/takao-gothic/TakaoPGothic.ttf',
            '/usr/share/fonts/truetype/vlgothic/VL-Gothic-Regular.ttf',
        ]

    # Also allow a bundled font inside python/fonts/ if packaged alongside ai_check.py
    bundled_dir = Path(__file__).resolve().parent / 'fonts'
    if bundled_dir.exists():
        for ext in ('*.ttc', '*.ttf', '*.otf'):
            candidates.extend(str(p) for p in sorted(bundled_dir.glob(ext)))

    font = None
    for fp in candidates:
        if os.path.exists(fp):
            try:
                font = ImageFont.truetype(fp, size)
                break
            except Exception:
                continue

    _FONT_CACHE[size] = font
    return font

def _crop_and_center_array(arr, target_size=(64, 64), threshold=25.0):
    """Auto-crop stroke bounding box, center on a square with 12% margin, and resize."""
    mask = arr > threshold
    if not np.any(mask):
        return None

    ymin, ymax = np.where(mask.any(axis=1))[0][[0, -1]]
    xmin, xmax = np.where(mask.any(axis=0))[0][[0, -1]]

    cropped = arr[ymin:ymax+1, xmin:xmax+1]
    h, w = cropped.shape

    max_dim = max(h, w)
    margin = int(max_dim * 0.12) + 2
    canvas_dim = max_dim + 2 * margin

    square = np.zeros((canvas_dim, canvas_dim), dtype=np.float32)
    pad_y = (canvas_dim - h) // 2
    pad_x = (canvas_dim - w) // 2
    square[pad_y:pad_y+h, pad_x:pad_x+w] = cropped

    pil_square = Image.fromarray(np.uint8(np.clip(square, 0, 255)))
    return pil_square.resize(target_size, Image.Resampling.BILINEAR)

def _convert_loaded_to_grayscale(img):
    """Validate image dimensions and return an independent grayscale Image."""
    if img.width < 1 or img.height < 1 or img.width > MAX_IMAGE_DIMENSION or img.height > MAX_IMAGE_DIMENSION:
        raise ValueError(
            f"Image dimensions ({img.width}x{img.height}) exceed maximum allowed ({MAX_IMAGE_DIMENSION}x{MAX_IMAGE_DIMENSION})"
        )
    img.load()
    if img.mode == 'RGBA':
        bg = Image.new('RGB', img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        return bg.convert('L')
    if img.mode != 'L':
        return img.convert('L')
    return img.copy()

def _open_image_source(image_path=None, image_b64=None, allow_path=True):
    """Open an image either from an in-memory base64/data-URL payload or a file path."""
    if image_b64 is not None:
        if not isinstance(image_b64, str) or not image_b64.strip():
            raise ValueError("Invalid base64 image payload")
        if len(image_b64) > MAX_BASE64_LENGTH:
            raise ValueError("Base64 image payload exceeds maximum allowed size")
        payload = image_b64.split(',', 1)[1] if ',' in image_b64 else image_b64
        raw_bytes = base64.b64decode(payload, validate=True)
        with Image.open(io.BytesIO(raw_bytes)) as img:
            return _convert_loaded_to_grayscale(img)
    if not allow_path:
        raise ValueError("Local file path input is disallowed; provide image_b64")
    if not image_path:
        raise ValueError("No image path or image_b64 provided")
    with Image.open(image_path) as img:
        return _convert_loaded_to_grayscale(img)

def get_model_and_labels():
    global _SESSION, _LABELS
    if _SESSION is None or _LABELS is None:
        import onnxruntime as ort
        
        base_dir = Path(__file__).resolve().parent
        model_path = base_dir / 'kanji_ETL9G.onnx'
        labels_path = base_dir / 'class_labels.json'
        
        if not model_path.exists():
            raise FileNotFoundError(f"Model file not found: {model_path}")
        if not labels_path.exists():
            raise FileNotFoundError(f"Class labels file not found: {labels_path}")
            
        with open(labels_path, 'r', encoding='utf-8') as f:
            _LABELS = json.load(f)
            
        opts = ort.SessionOptions()
        opts.log_severity_level = 3
        opts.inter_op_num_threads = 2
        opts.intra_op_num_threads = 2
        _SESSION = ort.InferenceSession(str(model_path), sess_options=opts, providers=['CPUExecutionProvider'])
        
    return _SESSION, _LABELS

def preprocess_canvas_image(image_path=None, target_size=(64, 64), image_b64=None, allow_path=True):
    """
    Preprocess drawn canvas image from Electron:
    1. Load image (supports transparent RGBA, RGB, or L) from path or base64 payload.
    2. Convert to grayscale with white strokes on black background.
    3. Auto-crop to stroke bounding box.
    4. Center on square canvas with proportional padding.
    5. Resize to model target_size.
    6. Normalize to [0.0, 1.0].
    """
    img = _open_image_source(image_path=image_path, image_b64=image_b64, allow_path=allow_path)
    arr = np.array(img, dtype=np.float32)

    # Sample border/corner pixels to detect background polarity robustly even for dense drawings
    h, w = arr.shape
    if h >= 2 and w >= 2:
        border_pixels = np.concatenate([arr[0, :], arr[-1, :], arr[:, 0], arr[:, -1]])
        bg_estimate = float(np.median(border_pixels))
    else:
        bg_estimate = float(np.mean(arr))
    if bg_estimate > 128.0:
        arr = 255.0 - arr
        
    resized = _crop_and_center_array(arr, target_size=target_size, threshold=25.0)
    if resized is None:
        return None, 0.0  # Empty canvas
    
    norm_arr = np.array(resized, dtype=np.float32) / 255.0
    stroke_density = float(np.mean(norm_arr > 0.1))
    
    # Shape [1, 1, 64, 64]
    input_tensor = np.expand_dims(np.expand_dims(norm_arr, axis=0), axis=0)
    return input_tensor, stroke_density

def softmax(x):
    e_x = np.exp(x - np.max(x, axis=-1, keepdims=True))
    return e_x / np.sum(e_x, axis=-1, keepdims=True)

HIGH_SIMILARITY_PAIRS = {
    'ソ': ['ン'], 'ン': ['ソ'],
    'シ': ['ツ'], 'ツ': ['シ'],
    'ア': ['マ'], 'マ': ['ア'],
    'ウ': ['ラ'], 'ラ': ['ウ'],
}

def evaluate_structural_similarity(input_tensor, target_char):
    """
    Evaluates handwriting similarity against reference Japanese font skeleton for characters
    not present in the ETL9G 157-class CNN model (e.g. Katakana, prolonged marks, compounds).
    Applies bbox-centered alignment matching preprocess_canvas_image and stricter thresholds for lookalike pairs.
    """
    from PIL import ImageDraw, ImageFilter
    if not target_char or not isinstance(target_char, str):
        return False, 0.0, 0.0
    safe_target = target_char.strip()[:MAX_TARGET_CHAR_LEN]
    if not safe_target:
        return False, 0.0, 0.0

    font = find_japanese_font(72)
    if font is None:
        # Never grade against Pillow's missing-glyph tofu box (□)
        return False, 0.0, 0.0

    user_img = Image.fromarray((input_tensor[0, 0] * 255).astype(np.uint8))

    render_w = max(160, 96 * max(1, len(safe_target)) + 48)
    render_h = 160
    raw_ref = Image.new('L', (render_w, render_h), 0)
    draw = ImageDraw.Draw(raw_ref)
    draw.text((24, 24), safe_target, fill=255, font=font)

    ref_arr = np.array(raw_ref, dtype=np.float32)
    ref_centered = _crop_and_center_array(ref_arr, target_size=(64, 64), threshold=20.0)
    if ref_centered is None:
        return False, 0.0, 0.0

    ref_thick = ref_centered.filter(ImageFilter.MaxFilter(3))
    
    arr_user = np.array(user_img, dtype=np.float32) / 255.0
    arr_ref = np.array(ref_thick, dtype=np.float32) / 255.0
    
    user_bin = arr_user > 0.2
    ref_bin = arr_ref > 0.2
    
    intersection = float(np.logical_and(user_bin, ref_bin).sum())
    union = float(np.logical_or(user_bin, ref_bin).sum())
    iou = float(intersection / (union + 1e-6))
    
    if iou >= 0.40:
        score = 80.0 + min(18.0, (iou - 0.40) * 55.0)
    elif iou >= 0.20:
        score = 65.0 + (iou - 0.20) * 75.0
    else:
        score = max(10.0, iou * 250.0)
        
    # Raise matching threshold for confusable lookalike Katakana pairs (GRAD-02)
    if target_char in HIGH_SIMILARITY_PAIRS:
        is_match = (score >= 72.0 and iou >= 0.30)
    else:
        is_match = (score >= 65.0)
        
    return is_match, score, min(0.98, max(0.40, iou * 1.6))

def grade_image(image_path=None, target_char=None, script=None, image_b64=None, allow_path=True):
    """
    Grades an input image against a target character or finds the best character match.
    Applies script masking so Hiragana drawings are evaluated within Hiragana, Kanji within Kanji, etc.
    """
    if target_char is not None:
        if not isinstance(target_char, str):
            return {
                "error": "Invalid target character.",
                "identity": None,
                "quality": {"percent": 0.0}
            }
        target_char = target_char.strip()[:MAX_TARGET_CHAR_LEN] or None

    try:
        session, labels_meta = get_model_and_labels()
    except Exception as e:
        return {
            "error": f"Failed to initialize AI model: {str(e)}",
            "identity": None,
            "quality": {"percent": 0.0}
        }
        
    chars = labels_meta['chars']
    char_to_id = labels_meta['char_to_id']
    
    try:
        input_tensor, stroke_density = preprocess_canvas_image(
            image_path=image_path,
            target_size=(64, 64),
            image_b64=image_b64,
            allow_path=allow_path,
        )
    except Exception as e:
        return {
            "error": f"Invalid input image: {str(e)}",
            "identity": None,
            "quality": {"percent": 0.0}
        }

    if input_tensor is None:
        return {
            "identity": {
                "target": target_char,
                "predicted_char": "",
                "predicted_class_index": "None",
                "confidence": 0.0,
                "is_correct": False,
            },
            "quality": {
                "percent": 0.0,
                "score": 0.0,
            },
            "message": "No character detected. Please draw on the pad before grading."
        }
        
    target = target_char if target_char else None
    
    # Auto-infer script from target if not explicitly passed
    if not script and target:
        ch = target[0]
        if '\u3040' <= ch <= '\u309f':
            script = 'hiragana'
        elif '\u30a0' <= ch <= '\u30ff':
            script = 'katakana'
        elif ch == '\u3005' or '\u3400' <= ch <= '\u4dbf' or '\u4e00' <= ch <= '\u9fff':
            script = 'kanji'
            
    # Run CNN inference
    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name
    logits = session.run([output_name], {input_name: input_tensor})[0]
    
    # Script-specific candidate masking:
    # Restrict candidate pool to the active script so Kanji never competes with Hiragana
    masked_logits = logits.copy()
    if script == 'hiragana':
        hira_mask = np.array([('\u3040' <= c <= '\u309f') for c in chars])
        masked_logits[0, ~hira_mask] = -1e9
    elif script == 'kanji':
        kanji_mask = np.array([(c == '\u3005' or '\u3400' <= c <= '\u4dbf' or '\u4e00' <= c <= '\u9fff') for c in chars])
        masked_logits[0, ~kanji_mask] = -1e9
        
    probs = softmax(masked_logits)[0]
    
    # Top predictions within active script
    top_indices = np.argsort(probs)[::-1][:5]
    top_predictions = [
        {"char": chars[idx], "confidence": float(probs[idx])}
        for idx in top_indices
    ]
    
    top_idx = top_indices[0]
    pred_char = chars[top_idx]
    pred_conf = float(probs[top_idx])
    
    # Target character evaluation
    if not target:
        target = pred_char
        
    is_target_in_vocab = bool(target) and len(target) == 1 and (target in char_to_id)

    if (not is_target_in_vocab or script == 'katakana') and find_japanese_font(72) is None:
        return {
            "error": "No Japanese font available for structural character grading.",
            "identity": None,
            "quality": {"percent": 0.0}
        }
    
    # Structural similarity evaluation against target template
    struct_match, struct_score, struct_conf = (False, 0.0, 0.0)
    if target:
        struct_match, struct_score, struct_conf = evaluate_structural_similarity(input_tensor, target)

    if is_target_in_vocab and script != 'katakana':
        target_idx = char_to_id[target]
        target_conf = float(probs[target_idx])
        rank = int(np.where(np.argsort(probs)[::-1] == target_idx)[0][0]) + 1
        
        # Robust recognition combining CNN classification and structural shape alignment:
        # 1. Target is CNN's top prediction (rank 1)
        # 2. OR target is a top candidate (rank <= 5 or target_conf >= 0.03) AND structural shape matches (struct_score >= 64.0)
        # 3. OR structural skeleton alignment is exceptionally high (struct_score >= 70.0)
        is_correct = (
            rank == 1 or
            (struct_score >= 64.0 and (rank <= 5 or target_conf >= 0.03)) or
            (struct_score >= 70.0)
        )
        
        # Calculate Quality Percentage (0.0 to 100.0)
        if is_correct:
            if rank == 1:
                cnn_score = 80.0 + min(18.0, target_conf * 22.0)
            elif rank == 2:
                cnn_score = 75.0 + min(15.0, target_conf * 25.0)
            else:
                cnn_score = 70.0 + min(12.0, target_conf * 30.0)
                
            if struct_score >= 65.0:
                base_quality = max(struct_score, struct_score * 0.5 + cnn_score * 0.5)
            else:
                base_quality = max(cnn_score, struct_score * 0.35 + cnn_score * 0.65)
                
            # Character recognized as the intended target
            pred_char = target
            pred_conf = max(pred_conf if rank == 1 else target_conf, struct_conf)
        else:
            if rank == 2:
                base_quality = max(55.0, 50.0 + target_conf * 45.0)
            elif rank == 3:
                base_quality = max(42.0, 38.0 + target_conf * 35.0)
            else:
                base_quality = max(15.0, min(50.0, struct_score * 0.6))
    else:
        # Fallback for Katakana or out-of-vocab characters using structural skeleton template matching
        is_correct = struct_match
        base_quality = struct_score
        target_conf = struct_conf
        rank = 1 if is_correct else 2
        pred_char = target if is_correct else pred_char
            
    # Complex Kanji density ceiling adjustment (prevent false blob penalty for high-stroke kanji)
    # Only characters in the explicit high-stroke set get the raised 0.80 ceiling;
    # all other kanji (and non-kanji scripts) use the standard 0.70 ceiling.
    COMPLEX_KANJI = set('語間聞話勉強読駅食飲校買曜書新電道帰漢朝高答黒勝寒暑遊')
    is_complex_kanji = (script == 'kanji') and bool(target and target in COMPLEX_KANJI)
    density_ceiling = 0.80 if is_complex_kanji else 0.70
    
    if stroke_density < 0.01:
        base_quality *= 0.5
    elif stroke_density > density_ceiling:
        base_quality *= 0.7
        
    quality_percent = float(np.clip(base_quality, 0.0, 99.5))
    
    # Construct tiered feedback message
    if is_correct:
        if quality_percent >= 90.0:
            message = f"Perfect! Beautiful stroke form for '{target}'."
        elif quality_percent >= 80.0:
            message = f"Excellent! Character '{target}' recognized clearly."
        elif quality_percent >= 68.0:
            message = f"Good work on '{target}'. Try refining stroke balance or spacing."
        else:
            message = f"Recognized as '{target}', but try drawing with clearer, more distinct strokes."
    elif rank in [2, 3] or (55.0 <= quality_percent < 68.0):
        message = f"Almost there! Looks close to '{target}'. Check the stroke proportions and shape."
    else:
        message = f"Character drawn appears to be '{pred_char}' rather than '{target}'. Try again!"

    result = {
        "identity": {
            "target": target,
            "predicted_char": pred_char,
            "predicted_class_index": pred_char,
            "confidence": pred_conf,
            "is_correct": is_correct,
            "rank": rank,
            "top_predictions": top_predictions
        },
        "quality": {
            "percent": round(quality_percent, 1),
            "score": round(quality_percent / 100.0, 3),
            "stroke_density": round(stroke_density, 3)
        },
        "message": message
    }
    
    return result

def run_worker():
    """Persistent stdio JSON-lines worker mode so ONNX Runtime stays warm across requests."""
    try:
        get_model_and_labels()
        find_japanese_font(72)
    except Exception:
        pass

    try:
        for raw_line in sys.stdin:
            line = raw_line.strip()
            if not line:
                continue

            req_id = None
            try:
                req = json.loads(line)
                if not isinstance(req, dict):
                    raise ValueError("Worker request must be a JSON object")
                req_id = req.get('id')
                cmd = req.get('command', 'grade')

                if cmd == 'ping':
                    session, labels = get_model_and_labels()
                    resp = {
                        "id": req_id,
                        "status": "ready",
                        "num_classes": labels["num_classes"],
                    }
                elif cmd == 'shutdown':
                    resp = {"id": req_id, "status": "bye"}
                    sys.stdout.write(_json_dumps(resp, ensure_ascii=False) + '\n')
                    sys.stdout.flush()
                    break
                else:
                    if req.get('image') is not None:
                        raise ValueError("Local image_path is not allowed in worker mode; use image_b64")
                    resp = grade_image(
                        image_path=None,
                        target_char=req.get('target'),
                        script=req.get('script'),
                        image_b64=req.get('image_b64'),
                        allow_path=False,
                    )
                    resp["id"] = req_id
            except Exception as e:
                resp = {
                    "id": req_id,
                    "error": str(e),
                    "identity": None,
                    "quality": {"percent": 0.0},
                }

            sys.stdout.write(_json_dumps(resp, ensure_ascii=False) + '\n')
            sys.stdout.flush()
    except BrokenPipeError:
        pass

def main():
    parser = argparse.ArgumentParser(description="Japanese Character AI Grader")
    subparsers = parser.add_subparsers(dest='command')
    
    grade_parser = subparsers.add_parser('grade', help="Grade an image file")
    grade_parser.add_argument('--image', required=True, help="Path to input image")
    grade_parser.add_argument('--target', default='あ', help="Target Japanese character")
    grade_parser.add_argument('--script', default=None, choices=['hiragana', 'katakana', 'kanji'], help="Japanese script context")
    
    subparsers.add_parser('test', help="Test grader status")
    subparsers.add_parser('worker', help="Run persistent JSON-lines stdin/stdout worker")
    
    args = parser.parse_args()
    
    if args.command == 'grade':
        res = grade_image(args.image, target_char=args.target, script=args.script)
        print(_json_dumps(res, ensure_ascii=False, indent=2))
    elif args.command == 'test':
        session, labels = get_model_and_labels()
        print(_json_dumps({
            "status": "ready",
            "num_classes": labels["num_classes"],
            "classes_sample": labels["chars"][:10],
            "val_accuracy": labels.get("val_accuracy", 0.0)
        }, ensure_ascii=False, indent=2))
    elif args.command == 'worker':
        run_worker()
    else:
        parser.print_help()

if __name__ == '__main__':
    main()
