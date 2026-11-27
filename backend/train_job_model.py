"""Train a text classifier from data/job_nlp_dataset.csv.

Run from backend/: python train_job_model.py
"""
import csv
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split


BASE_DIR = Path(__file__).resolve().parent
DATASET = BASE_DIR / "data" / "job_nlp_dataset.csv"
MODEL_PATH = BASE_DIR / "models" / "job_category_model.joblib"


def main() -> None:
    with DATASET.open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))
    if len(rows) < 2 or not {"job_title", "job_category", "description"}.issubset(rows[0]):
        raise ValueError("Dataset must contain job_title, job_category, and description columns.")

    texts = [f"{row['job_title']} {row['description']}" for row in rows]
    labels = [row["job_category"].strip() for row in rows]
    if len(set(labels)) < 2:
        raise ValueError("Training requires at least two job categories.")

    def make_model():
        return Pipeline([
        ("tfidf", TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True)),
        ("classifier", LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42)),
        ])

    train_texts, test_texts, train_labels, test_labels = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )
    evaluation_model = make_model()
    evaluation_model.fit(train_texts, train_labels)
    accuracy = accuracy_score(test_labels, evaluation_model.predict(test_texts))

    model = make_model()
    model.fit(texts, labels)
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"model": model, "categories": sorted(set(labels))}, MODEL_PATH)
    print(f"Trained on {len(rows)} rows across {len(set(labels))} categories.")
    print(f"Held-out accuracy on {len(test_texts)} rows: {accuracy:.1%}")
    print(f"Saved model: {MODEL_PATH}")
    print("Note: this included demo dataset is for demonstrating the pipeline; replace it with representative, reviewed data for meaningful predictions.")


if __name__ == "__main__":
    main()
