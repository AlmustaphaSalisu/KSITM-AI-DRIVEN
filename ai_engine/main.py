import json
import os
import pickle
from typing import Any, Dict, List, Optional

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

ROOT = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(ROOT, "model.pkl")
DEFAULT_TRAIN_CSV = os.path.join(ROOT, "training", "sample_training_data.csv")

app = FastAPI(title="KSITM AI Engine", version="1.0.0")

_bundle: Optional[Dict[str, Any]] = None
_last_metrics: Dict[str, Any] = {}


def load_bundle() -> Dict[str, Any]:
    global _bundle
    if _bundle is not None:
        return _bundle
    if not os.path.isfile(MODEL_PATH):
        raise FileNotFoundError("model.pkl not found — run training or POST /train_model")
    with open(MODEL_PATH, "rb") as f:
        _bundle = pickle.load(f)
    return _bundle


def risk_label(prob_at_risk: float) -> str:
    if prob_at_risk >= 0.75:
        return "HIGH-RISK"
    if prob_at_risk >= 0.45:
        return "AT-RISK"
    return "SAFE"


class TrainRequest(BaseModel):
    csv_path: Optional[str] = None


class PredictFeatures(BaseModel):
    attendance_rate: float = Field(..., ge=0, le=1)
    avg_ca: float = Field(..., ge=0, le=100)
    avg_exam: float = Field(..., ge=0, le=100)
    absences_last_30d: int = Field(..., ge=0, le=60)


class PredictRequest(BaseModel):
    student_id: Optional[int] = None
    features: PredictFeatures


@app.get("/health")
def health():
    return {"status": "ok", "service": "ksitm-ai"}


@app.post("/train_model")
def train_model(body: TrainRequest = TrainRequest()):
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.metrics import accuracy_score, classification_report
    from sklearn.model_selection import train_test_split

    path = body.csv_path or DEFAULT_TRAIN_CSV
    if not os.path.isfile(path):
        raise HTTPException(status_code=400, detail=f"CSV not found: {path}")

    df = pd.read_csv(path).dropna()
    features: List[str] = ["attendance_rate", "avg_ca", "avg_exam", "absences_last_30d"]
    X = df[features]
    y = df["label"].astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )
    clf = RandomForestClassifier(
        n_estimators=120, max_depth=6, random_state=42, class_weight="balanced"
    )
    clf.fit(X_train, y_train)
    pred = clf.predict(X_test)
    acc = float(accuracy_score(y_test, pred))
    report = classification_report(y_test, pred, output_dict=True)

    global _bundle, _last_metrics
    _bundle = {"model": clf, "features": features, "accuracy": acc, "report": report}
    _last_metrics = {"accuracy": acc, "classification_report": report}

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(_bundle, f)

    meta_path = os.path.join(ROOT, "model_meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump({"features": features, "accuracy": acc}, f, indent=2)

    return {
        "message": "Model trained and saved",
        "model_path": MODEL_PATH,
        "accuracy": acc,
        "classification_report": report,
    }


@app.post("/predict")
def predict(body: PredictRequest):
    global _bundle
    try:
        b = load_bundle()
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))

    model = b["model"]
    feats = b.get("features", ["attendance_rate", "avg_ca", "avg_exam", "absences_last_30d"])
    row = [[
        body.features.attendance_rate,
        body.features.avg_ca,
        body.features.avg_exam,
        body.features.absences_last_30d,
    ]]
    X = pd.DataFrame(row, columns=feats)

    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X)[0]
        classes = list(model.classes_)
        idx = classes.index(1) if 1 in classes else -1
        if idx >= 0:
            prob_at_risk = float(proba[idx])
        else:
            prob_at_risk = float(np.max(proba))
    else:
        prob_at_risk = float(model.predict(X)[0])

    risk_score = float(min(1.0, max(0.0, prob_at_risk)))
    label = risk_label(risk_score)

    return {
        "student_id": body.student_id,
        "risk_score": risk_score,
        "label": label,
        "features_used": feats,
    }


@app.get("/metrics")
def metrics():
    global _last_metrics
    try:
        b = load_bundle()
        acc = b.get("accuracy")
        report = b.get("report")
        return {
            "loaded": True,
            "accuracy": acc,
            "classification_report": report,
            "last_train": _last_metrics or None,
        }
    except FileNotFoundError:
        return {"loaded": False, "accuracy": None, "message": "No model trained yet"}
