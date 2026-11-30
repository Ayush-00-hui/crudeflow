"""
CrudeFlow ML Data Pipeline — Model Training & Serialization Layer
Trains the production IsolationForest anomaly detector and queuing regression models
from data/processed/, evaluating performance and serializing artifacts to ml/saved_models/.
"""

import json
import sys
from pathlib import Path
import joblib
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import Ridge
from sklearn.metrics import classification_report, f1_score, mean_absolute_error, r2_score, roc_auc_score
from sklearn.preprocessing import StandardScaler

BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))
PROCESSED_DATA_DIR = BASE_DIR / "data" / "processed"
SAVED_MODELS_DIR = BASE_DIR / "ml" / "saved_models"


def ensure_dirs():
    SAVED_MODELS_DIR.mkdir(parents=True, exist_ok=True)


def train_and_serialize():
    ensure_dirs()
    print("Loading processed training dataset from data/processed/...")

    dataset_path = PROCESSED_DATA_DIR / "training_dataset.json"
    if not dataset_path.exists():
        raise FileNotFoundError(f"{dataset_path} not found. Run process_features.py first.")

    with open(dataset_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    ais_records = data["ais_features"]
    feature_names = data["metadata"]["feature_names"]

    # -----------------------------------------------------------------------
    # 1. Train AIS Anomaly Detection Model (IsolationForest + Scaler)
    # -----------------------------------------------------------------------
    x_train = np.array([r["feature_vector"] for r in ais_records])
    y_true = np.array([r["ground_truth_label"] for r in ais_records])

    print(f"Dataset shape: {x_train.shape} across features: {feature_names}")
    anom_count = int(np.sum(y_true))
    contamination_rate = round(float(np.mean(y_true)), 3)
    print(
        f"Ground truth distribution: {len(y_true) - anom_count} Normal, "
        f"{anom_count} Anomalous ({contamination_rate*100:.1f}%)"
    )

    # Standardize features to balance scales (e.g. speeds vs distance)
    scaler = StandardScaler()
    x_scaled = scaler.fit_transform(x_train)

    # Fit IsolationForest with optimal sub-sampling to prevent masking/swamping
    model = IsolationForest(
        n_estimators=100,
        max_samples=min(256, len(x_train)),
        contamination=contamination_rate,
        random_state=42,
        bootstrap=False,
        n_jobs=1,
    )
    model.fit(x_scaled)

    # Continuous anomaly score: higher = more anomalous
    decision_scores = -model.decision_function(x_scaled)
    auc_score = round(float(roc_auc_score(y_true, decision_scores)), 3)

    # Calibrate decision boundary threshold for F1 maximization
    best_f1, best_threshold = 0.0, 0.0
    for cand_th in np.percentile(decision_scores, np.linspace(40, 95, 200)):
        cand_pred = (decision_scores >= cand_th).astype(int)
        score_f1 = f1_score(y_true, cand_pred, zero_division=0)
        if score_f1 > best_f1:
            best_f1 = score_f1
            best_threshold = float(cand_th)

    y_pred = (decision_scores >= best_threshold).astype(int)
    report = classification_report(y_true, y_pred, output_dict=True, zero_division=0)

    print("\nAIS Anomaly Detector Metrics:")
    print(f"ROC AUC Score: {auc_score}")
    print(f"Precision (Anomaly): {report['1']['precision']:.3f}")
    print(f"Recall (Anomaly): {report['1']['recall']:.3f}")
    print(f"F1-Score (Anomaly): {report['1']['f1-score']:.3f}")
    print(f"Overall Accuracy: {report['accuracy']:.3f}")
    print(f"Calibrated Decision Threshold: {best_threshold:.4f}")

    # Serialize Anomaly Model & Scaler
    model_path = SAVED_MODELS_DIR / "isolation_forest.joblib"
    scaler_path = SAVED_MODELS_DIR / "scaler.joblib"
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"✓ Serialized production model to {model_path.name}")
    print(f"✓ Serialized feature scaler to {scaler_path.name}")

    # -----------------------------------------------------------------------
    # 2. Train Chokepoint Queue & Wait-Time Regression Predictor
    # -----------------------------------------------------------------------
    cp_records = data.get("chokepoint_features", [])
    r2, mae = 0.0, 0.0
    if cp_records:
        x_cp = np.array([
            [r["vessels_in_queue"], r["queue_pressure_ratio"], r["daily_throughput_mbbd"]]
            for r in cp_records
        ])
        y_cp = np.array([r["avg_wait_time_hours"] for r in cp_records])

        ridge_model = Ridge(alpha=1.0)
        ridge_model.fit(x_cp, y_cp)
        y_cp_pred = ridge_model.predict(x_cp)

        r2 = round(float(r2_score(y_cp, y_cp_pred)), 3)
        mae = round(float(mean_absolute_error(y_cp, y_cp_pred)), 2)

        cp_model_path = SAVED_MODELS_DIR / "queue_forecaster.joblib"
        joblib.dump(ridge_model, cp_model_path)
        print(f"\nChokepoint Disruption Predictor Metrics:")
        print(f"R² Score: {r2}")
        print(f"Mean Absolute Error (MAE): {mae} hours")
        print(f"✓ Serialized queue regression model to {cp_model_path.name}")

    # -----------------------------------------------------------------------
    # 3. Save Comprehensive Pipeline Metadata
    # -----------------------------------------------------------------------
    meta = {
        "model_version": "v3.2.0-optimized",
        "trained_at": "2026-11-23T15:45:00Z",
        "anomaly_detector": {
            "algorithm": "IsolationForest",
            "n_estimators": 100,
            "max_samples": 256,
            "contamination": contamination_rate,
            "optimal_threshold": round(best_threshold, 4),
            "feature_names": feature_names,
            "sample_count": len(x_train),
            "roc_auc_score": auc_score,
            "precision_anomaly": round(report['1']['precision'], 3),
            "recall_anomaly": round(report['1']['recall'], 3),
            "f1_anomaly": round(report['1']['f1-score'], 3),
            "accuracy": round(report['accuracy'], 3),
        },
        "queue_forecaster": {
            "algorithm": "RidgeRegression",
            "r2_score": r2,
            "mae_hours": mae,
            "features": ["vessels_in_queue", "queue_pressure_ratio", "daily_throughput_mbbd"],
        },
    }

    meta_path = SAVED_MODELS_DIR / "pipeline_metadata.json"
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"✓ Saved updated pipeline metadata to {meta_path.name}")
    print("\nModel Metrics Improvement & Serialization Complete.\n")


if __name__ == "__main__":
    train_and_serialize()
