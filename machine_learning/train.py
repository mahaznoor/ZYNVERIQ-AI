from pathlib import Path
import json, zipfile, hashlib, argparse
from urllib.request import urlopen
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support

root = Path(__file__).parent
source = root / "sms.zip"
parser = argparse.ArgumentParser(description="Build the SMS model from verified UCI data.")
parser.add_argument("--download", action="store_true", help="Fetch the pinned archive if absent")
parser.add_argument("--output-dir", type=Path, help="Write both outputs here for isolated builds")
args = parser.parse_args()
expected = "1587ea43e58e82b14ff1f5425c88e17f8496bfcdb67a583dbff9eefaf9963ce3"
if args.download and not source.exists():
    with urlopen("https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip", timeout=45) as response:
        archive = response.read(5_000_000)
    if hashlib.sha256(archive).hexdigest() != expected:
        raise SystemExit("Download did not match pinned UCI archive")
    source.write_bytes(archive)
if not source.exists() or hashlib.sha256(source.read_bytes()).hexdigest() != expected:
    raise SystemExit("Missing or invalid sms.zip. Supply the verified archive or use --download in a clean directory.")
if args.output_dir:
    args.output_dir.mkdir(parents=True, exist_ok=True)
model_dir = args.output_dir or root.parent / "backend"
metrics_dir = args.output_dir or root
rows = {}
for line in zipfile.ZipFile(source).read("SMSSpamCollection").decode().splitlines():
    label, msg = line.split("\t", 1)
    rows.setdefault(" ".join(msg.lower().split()), set()).add(int(label=="spam"))
x,y = zip(*[(msg,next(iter(labels))) for msg,labels in rows.items() if len(labels)==1])
a,b,c,d = train_test_split(x,y,stratify=y,test_size=.2,random_state=42)
vec = TfidfVectorizer()
train = vec.fit_transform(a)
test = vec.transform(b)
results = dict(train=len(a), test=len(b), sha256=hashlib.sha256(source.read_bytes()).hexdigest())
for model in [LogisticRegression(class_weight="balanced",random_state=42), MultinomialNB(), LinearSVC(random_state=42)]:
    pred = model.fit(train,c).predict(test)
    p,r,f,_ = precision_recall_fscore_support(d,pred,average="binary")
    results[type(model).__name__] = dict(precision=p, recall=r, f1=f, matrix=confusion_matrix(d,pred).tolist())
    if isinstance(model, (LogisticRegression, LinearSVC)):
        from sklearn.calibration import CalibratedClassifierCV
        from sklearn.metrics import brier_score_loss
        from sklearn.pipeline import make_pipeline
        from sklearn.base import clone
        entry = results[type(model).__name__]
        calibrated = CalibratedClassifierCV(make_pipeline(TfidfVectorizer(), clone(model)), cv=5, method="sigmoid")
        prob = calibrated.fit(a,c).predict_proba(b)[:,1]
        entry["sigmoid_brier"] = brier_score_loss(d,prob)
        entry["sigmoid_matrix"] = confusion_matrix(d,prob>=.5).tolist()
        if isinstance(model, LogisticRegression):
            entry["raw_brier"] = brier_score_loss(d,model.predict_proba(test)[:,1])
    if isinstance(model, LinearSVC):
        weights = {word:[float(vec.idf_[i]),float(model.coef_[0,i])] for word,i in vec.vocabulary_.items()}
        (model_dir/"svm-model.json").write_text(json.dumps([float(model.intercept_[0]), weights]))
        for target in (0,1):
            print([len(msg.split()) for msg,t,v in zip(b,d,pred) if t==target and t!=v])
(metrics_dir/"metrics.json").write_text(json.dumps(results,indent=2))
print(results)
