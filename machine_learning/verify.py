from pathlib import Path
import json
import sys

directory = Path(sys.argv[1])
expected = json.loads(Path(__file__).with_name("metrics.json").read_text())
actual = json.loads((directory / "metrics.json").read_text())
for field in ("train", "test", "sha256"):
    if actual[field] != expected[field]:
        raise SystemExit(f"Unexpected dataset {field}")
for classifier in ("LogisticRegression", "MultinomialNB", "LinearSVC"):
    if actual[classifier]["matrix"] != expected[classifier]["matrix"]:
        raise SystemExit(f"Unexpected confusion matrix for {classifier}")
bias, weights = json.loads((directory / "svm-model.json").read_text())
if not isinstance(bias, float) or not isinstance(weights, dict) or not weights:
    raise SystemExit("Invalid SMS model")
print("Verified split, confusion matrices and model structure")
