"""
train.py — ANN Training Script for CIFAR-10 Image Classification
Trains a dense ANN (not CNN) on CIFAR-10 to demonstrate ANN principles.
Run: python ml/train.py
"""

import os
import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import json
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

# ── Constants ──────────────────────────────────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), "cifar10_ann.h5")
LABELS_PATH = os.path.join(os.path.dirname(__file__), "labels.json")

CLASS_NAMES = [
    "airplane", "automobile", "bird", "cat", "deer",
    "dog", "frog", "horse", "ship", "truck"
]

IMG_SIZE   = 32          # CIFAR-10 images are 32×32
NUM_CLASSES = 10
EPOCHS     = 20
BATCH_SIZE = 256


def load_data():
    """Download and preprocess CIFAR-10."""
    logger.info("Loading CIFAR-10 dataset …")
    (x_train, y_train), (x_test, y_test) = keras.datasets.cifar10.load_data()

    # Normalise pixel values to [0, 1]
    x_train = x_train.astype("float32") / 255.0
    x_test  = x_test.astype("float32")  / 255.0

    # Flatten images: (N, 32, 32, 3) → (N, 3072)
    x_train = x_train.reshape(x_train.shape[0], -1)
    x_test  = x_test.reshape(x_test.shape[0],  -1)

    # One-hot encode labels
    y_train = keras.utils.to_categorical(y_train, NUM_CLASSES)
    y_test  = keras.utils.to_categorical(y_test,  NUM_CLASSES)

    logger.info(f"Train: {x_train.shape}, Test: {x_test.shape}")
    return (x_train, y_train), (x_test, y_test)


def build_model():
    """Build a deep ANN (fully-connected) model."""
    model = keras.Sequential([
        # Input
        layers.Input(shape=(IMG_SIZE * IMG_SIZE * 3,)),

        # Hidden layers — progressively narrowing
        layers.Dense(1024, activation="relu"),
        layers.BatchNormalization(),
        layers.Dropout(0.3),

        layers.Dense(512, activation="relu"),
        layers.BatchNormalization(),
        layers.Dropout(0.3),

        layers.Dense(256, activation="relu"),
        layers.BatchNormalization(),
        layers.Dropout(0.2),

        layers.Dense(128, activation="relu"),
        layers.Dropout(0.2),

        # Output
        layers.Dense(NUM_CLASSES, activation="softmax"),
    ], name="cifar10_ann")

    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.summary()
    return model


def train():
    (x_train, y_train), (x_test, y_test) = load_data()
    model = build_model()

    callbacks = [
        keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True, verbose=1),
        keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=3, verbose=1),
        keras.callbacks.ModelCheckpoint(MODEL_PATH, save_best_only=True, verbose=1),
    ]

    logger.info("Training …")
    history = model.fit(
        x_train, y_train,
        epochs=EPOCHS,
        batch_size=BATCH_SIZE,
        validation_split=0.1,
        callbacks=callbacks,
        verbose=1,
    )

    loss, acc = model.evaluate(x_test, y_test, verbose=0)
    logger.info(f"Test accuracy: {acc:.4f}  |  Test loss: {loss:.4f}")

    # Save class labels
    with open(LABELS_PATH, "w") as f:
        json.dump(CLASS_NAMES, f)
    logger.info(f"Model saved → {MODEL_PATH}")
    logger.info(f"Labels saved → {LABELS_PATH}")

    return history


if __name__ == "__main__":
    train()