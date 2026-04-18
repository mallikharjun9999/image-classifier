# 🧠 NeuralEye — ANN Image Classifier

A production-ready full-stack web application that classifies images using an
**Artificial Neural Network (ANN)** trained on CIFAR-10.

```
Stack:  TensorFlow/Keras · Django + DRF · React 18 · Tailwind CSS
Model:  Deep ANN (dense layers, batch-norm, dropout) — 10 classes
```

---

## 📁 Folder Structure

```
image-classifier/
├── ml/
│   ├── train.py             # Train the ANN on CIFAR-10
│   ├── labels.json          # Class names (auto-generated; copy provided)
│   └── cifar10_ann.h5       # ← GENERATED after training
│
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example         # Copy to .env
│   ├── app.log              # Created at runtime
│   ├── backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── app/
│       ├── views.py         # PredictView, HealthView
│       ├── urls.py
│       ├── models.py
│       └── utils/
│           ├── model_loader.py   # Singleton model loader
│           └── preprocess.py     # Image → flat numpy array
│
├── frontend/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── index.js
│       ├── index.css
│       ├── App.jsx
│       ├── api.js
│       └── components/
│           ├── ImageUpload.jsx    # Drag-and-drop uploader
│           ├── ResultDisplay.jsx  # Confidence bar + result card
│           └── LoadingSpinner.jsx # Animated spinner
│
├── setup.sh                 # One-shot setup script
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
| Tool | Version |
|------|---------|
| Python | 3.10 – 3.12 |
| Node.js | 18+ |
| npm | 9+ |

---

### Step 1 — Train the model

> Skip if you already have `ml/cifar10_ann.h5`.

```bash
# From project root
cd ml
pip install tensorflow numpy   # or use the backend venv (see below)
python train.py
cd ..
```

CIFAR-10 (~170 MB) is downloaded automatically on first run.
Training takes ~3 min on a modern CPU (20 epochs, early-stopping).
Expected test accuracy: **~52–56 %** (ANN without convolutions).

---

### Step 2 — Backend (Django)

```bash
cd backend

# Create + activate a virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env if your model path differs (default works out-of-the-box)

# Start the dev server
python manage.py runserver
```

The API is now live at **http://localhost:8000**.

---

### Step 3 — Frontend (React)

```bash
# In a new terminal, from project root
cd frontend

cp .env.example .env       # optional — proxy is pre-configured

npm install
npm start
```

The UI opens at **http://localhost:3000**.

---

## 🔌 API Reference

### `POST /api/predict/`

Upload an image for classification.

**Request** — `multipart/form-data`

| Field | Type | Description |
|-------|------|-------------|
| `image` | File | JPEG / PNG / GIF / WEBP / BMP, ≤ 10 MB |

**Response 200**
```json
{
  "class": "cat",
  "confidence": 0.8732,
  "confidence_pct": 87.32
}
```

**Error responses**

| Status | Meaning |
|--------|---------|
| 400 | No file / corrupt / wrong format / too large |
| 503 | Model not loaded (run `train.py` first) |
| 500 | Internal inference error |

**cURL example**
```bash
curl -X POST http://localhost:8000/api/predict/ \
  -F "image=@/path/to/your/photo.jpg"
```

---

### `GET /api/health/`

```json
{ "status": "ok", "model": "loaded" }
```

---

## 🎨 Features

- **Drag-and-drop upload** with dancing-border animation
- **Image preview** with hover-to-replace overlay
- **Confidence bar** with animated fill and tier labels (High / Medium / Low)
- **Per-class colour coding** + emoji badges
- **Loading spinner** with upload-progress bar
- **Raw JSON accordion** to inspect the full API response
- **Backend status dot** (green/yellow/red) in the header
- **Keyboard shortcut**: press `Enter` to classify once an image is loaded
- **Structured logging** in Django (`app.log` + console)
- **Singleton model loading** — model loaded once on first request

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| ML model | TensorFlow 2 / Keras ANN |
| Backend | Django 4.2 + Django REST Framework |
| CORS | django-cors-headers |
| Image processing | Pillow + NumPy |
| Frontend | React 18 |
| Styling | Tailwind CSS 3 |
| HTTP client | Axios |
| File upload UX | react-dropzone |

---

## 📝 Notes

- The ANN flattens images to 3 072 features (32×32×3).  
  A CNN would achieve higher accuracy, but this project demonstrates ANN fundamentals.
- Any image format supported by Pillow is accepted; it is automatically  
  resized to 32×32 and converted to RGB before inference.
- For production, swap `runserver` for Gunicorn + Nginx and set `DEBUG=False`.
