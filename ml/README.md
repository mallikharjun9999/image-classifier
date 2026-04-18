# ML Model

## Files
- `train.py`   — trains ANN on CIFAR-10, saves `cifar10_ann.h5` + `labels.json`
- `labels.json` — class names (auto-generated; copy provided for convenience)
- `cifar10_ann.h5` — **generated after training** (not committed to git)

## Train
```bash
cd ml
python train.py
```
Training downloads CIFAR-10 automatically (~170 MB) on first run.
Expected test accuracy ~52–56 % (ANN without convolutions).

## Note
The Django backend expects the model at `ml/cifar10_ann.h5` relative to the project root.
Update `backend/.env` → `MODEL_PATH` if you move it.
