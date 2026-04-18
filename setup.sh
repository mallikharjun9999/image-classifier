#!/usr/bin/env bash
# setup.sh — One-shot project setup
# Usage: bash setup.sh
set -euo pipefail

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'

info()  { echo -e "${GREEN}[setup]${NC} $*"; }
warn()  { echo -e "${YELLOW}[warn]${NC}  $*"; }

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ── 1. Backend venv ──────────────────────────────────────────────────────────
info "Creating Python virtual environment in backend/venv …"
python3 -m venv "$ROOT/backend/venv"
source "$ROOT/backend/venv/bin/activate"

info "Installing Python dependencies …"
pip install --upgrade pip -q
pip install -r "$ROOT/backend/requirements.txt" -q

# ── 2. .env files ────────────────────────────────────────────────────────────
if [ ! -f "$ROOT/backend/.env" ]; then
  cp "$ROOT/backend/.env.example" "$ROOT/backend/.env"
  info "Created backend/.env from .env.example"
else
  warn "backend/.env already exists — skipping"
fi

if [ ! -f "$ROOT/frontend/.env" ]; then
  cp "$ROOT/frontend/.env.example" "$ROOT/frontend/.env"
  info "Created frontend/.env from .env.example"
else
  warn "frontend/.env already exists — skipping"
fi

# ── 3. Train model (optional) ────────────────────────────────────────────────
if [ ! -f "$ROOT/ml/cifar10_ann.h5" ]; then
  info "No model found. Training now (this may take a few minutes) …"
  python "$ROOT/ml/train.py"
else
  warn "ml/cifar10_ann.h5 already exists — skipping training"
fi

deactivate

# ── 4. Frontend deps ─────────────────────────────────────────────────────────
info "Installing Node.js dependencies …"
cd "$ROOT/frontend"
npm install --silent

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "  Start backend:   cd backend && source venv/bin/activate && python manage.py runserver"
echo "  Start frontend:  cd frontend && npm start"
echo ""
