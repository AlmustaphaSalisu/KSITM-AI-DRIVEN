"""
Train RandomForest dropout-risk model and save model.pkl + feature metadata.
Run from repo root: python -m ai_engine.training.train_model
Or: cd ai_engine && python training/train_model.py
"""
import json
import os
import pickle
import sys

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(ROOT, "training", "sample_training_data.csv")
MODEL_PATH = os.path.join(ROOT, "model.pkl")
META_PATH = os.path.join(ROOT, "model_meta.json")

FEATURES = ["attendance_rate", "avg_ca", "avg_exam", "absences_last_30d"]


def main():
    if not os.path.isfile(DATA_PATH):
        print(f"Missing data: {DATA_PATH}", file=sys.stderr)
        sys.exit(1)

    df = pd.read_csv(DATA_PATH)
    df = df.dropna()
    X = df[FEATURES]
    y = df["label"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    clf = RandomForestClassifier(
        n_estimators=120,
        max_depth=6,
        random_state=42,
        class_weight="balanced",
    )
    clf.fit(X_train, y_train)
    pred = clf.predict(X_test)
    acc = float(accuracy_score(y_test, pred))
    report = classification_report(y_test, pred, output_dict=True)

    bundle = {
        "model": clf,
        "features": FEATURES,
        "accuracy": acc,
        "report": report,
    }
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(bundle, f)

    meta = {"features": FEATURES, "accuracy": acc, "model_path": MODEL_PATH}
    with open(META_PATH, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    print(f"Saved model to {MODEL_PATH}")
    print(f"Holdout accuracy: {acc:.4f}")


if __name__ == "__main__":
    main()
