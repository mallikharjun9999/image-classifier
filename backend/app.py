"""
Flask app for Image Classification (ANN - CIFAR10)

Endpoints:
-----------
POST /api/predict/   -> Upload image (multipart/form-data, key="image")
GET  /api/health/    -> Health check
"""

import os
import json
import logging

from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError
import numpy as np
import tensorflow as tf

# ─────────────────────────────────────────────────────────────
# Config
# ─────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.getenv("MODEL_PATH", os.path.join(BASE_DIR, "ml", "cifar10_ann.h5"))
LABELS_PATH = os.getenv("LABELS_PATH", os.path.join(BASE_DIR, "ml", "labels.json"))

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
IMG_SIZE = 32

# ─────────────────────────────────────────────────────────────
# Logging
# ─────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s — %(message)s"
)
logger = logging.getLogger("app")

# ─────────────────────────────────────────────────────────────
# Flask App + CORS
# ─────────────────────────────────────────────────────────────
app = Flask(__name__)

CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    allow_headers=["Content-Type"],
    methods=["GET", "POST", "OPTIONS"]
)

# ─────────────────────────────────────────────────────────────
# Singleton Model + Labels
# ─────────────────────────────────────────────────────────────
_model = None
_labels = None


def get_model():
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model not found at {MODEL_PATH}")
        logger.info(f"Loading model from {MODEL_PATH}")
        _model = tf.keras.models.load_model(MODEL_PATH)
        logger.info("Model loaded successfully")
    return _model


def get_labels():
    global _labels
    if _labels is None:
        if not os.path.exists(LABELS_PATH):
            raise FileNotFoundError(f"Labels not found at {LABELS_PATH}")
        with open(LABELS_PATH) as f:
            _labels = json.load(f)
        logger.info(f"Loaded {len(_labels)} labels")
    return _labels


# ─────────────────────────────────────────────────────────────
# Preprocess
# ─────────────────────────────────────────────────────────────
def preprocess_image(pil_image):
    img = pil_image.convert("RGB")
    img = img.resize((IMG_SIZE, IMG_SIZE), Image.LANCZOS)

    arr = np.array(img, dtype="float32") / 255.0
    arr = arr.reshape(1, -1)  # (1, 3072)

    return arr


# ─────────────────────────────────────────────────────────────
# Prediction
# ─────────────────────────────────────────────────────────────
def predict(image_array):
    model = get_model()
    labels = get_labels()

    preds = model.predict(image_array, verbose=0)
    idx = int(np.argmax(preds[0]))
    confidence = float(preds[0][idx])
    class_name = labels[idx]

    return class_name, confidence


# ─────────────────────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────────────────────

@app.route("/api/health/", methods=["GET"])
def health():
    try:
        get_model()
        get_labels()
        return jsonify({
            "status": "ok",
            "model": "loaded"
        }), 200
    except FileNotFoundError as e:
        return jsonify({
            "status": "degraded",
            "error": str(e)
        }), 503


@app.route("/api/predict/", methods=["POST"])
def predict_api():
    # 1. Check file
    if "image" not in request.files:
        return jsonify({
            "error": "No image file provided. Use multipart/form-data with key 'image'."
        }), 400

    file = request.files["image"]

    # 2. File size check
    file.seek(0, os.SEEK_END)
    size = file.tell()
    file.seek(0)

    if size > MAX_FILE_SIZE:
        return jsonify({
            "error": f"File too large. Max size is {MAX_FILE_SIZE // (1024*1024)} MB."
        }), 400

    # 3. Validate image
    try:
        pil_image = Image.open(file)
        pil_image.verify()
        file.seek(0)
        pil_image = Image.open(file)
    except UnidentifiedImageError:
        return jsonify({
            "error": "Invalid image format. Use JPEG, PNG, BMP, WEBP."
        }), 400
    except Exception as e:
        logger.error(f"Image open error: {e}")
        return jsonify({
            "error": "Failed to open image."
        }), 400

    # 4. Preprocess
    try:
        image_array = preprocess_image(pil_image)
    except Exception as e:
        logger.error(f"Preprocessing error: {e}")
        return jsonify({
            "error": "Preprocessing failed."
        }), 500

    # 5. Predict
    try:
        class_name, confidence = predict(image_array)
    except FileNotFoundError as e:
        return jsonify({"error": str(e)}), 503
    except Exception as e:
        logger.error(f"Inference error: {e}")
        return jsonify({
            "error": "Model inference failed."
        }), 500

    logger.info(f"Prediction: {class_name} ({confidence:.4f})")

    return jsonify({
        "class": class_name,
        "confidence": round(confidence, 4),
        "confidence_pct": round(confidence * 100, 2)
    }), 200


# ─────────────────────────────────────────────────────────────
# Run
# ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)