"""Run locally after building. Print counts only, never matches or paths."""
from pathlib import Path
import subprocess
from dotenv import dotenv_values

root = Path(__file__).resolve().parents[1]
config = dotenv_values(root / "backend/.env")
keys = [config.get(name) for name in ("GROQ_API_KEY", "VT_KEY", "URLHAUS_KEY")]
if not all(keys):
    raise SystemExit("All three keys required for this local check")
needles = [key.encode(encoding) for key in keys for encoding in ("utf8", "utf-16-le")]
def git(*args):
    return subprocess.check_output(["git", *args], cwd=root)
files = {root / name.decode() for name in git("ls-files","--cached","--others","--exclude-standard","-z").split(bytes(1)) if name}
private = [p for p in files if (p.name.startswith(".env") and p.name != ".env.example") or p.suffix in (".pem",".key")]
build = root / "frontend/.next/static"
if not build.is_dir():
    raise SystemExit("Build frontend first")
files.update(build.rglob("*"))
files.update((root / "frontend/test-results").rglob("*"))
for directory in (root,root/"frontend",root/"backend"):
    files.update(directory.glob("*.log"))
    files.update((directory/"logs").rglob("*"))
files.update((root/"frontend/.next").rglob("*.log"))
def exposed(data):
    return any(needle in data for needle in needles)
checked = [p for p in files if p.is_file()]
matches = sum(exposed(p.read_bytes()) for p in checked)
indexed = [entry.split()[1].decode() for entry in git("ls-files","--stage","-z").split(bytes(1)) if entry]
staged = sum(exposed(git("cat-file","blob",oid)) for oid in indexed)
print("Files checked",len(checked),"matches",matches,"sensitive paths",len(private),
      "indexed blobs",len(indexed),"index matches",staged)
raise SystemExit(int(bool(matches or private or staged)))
