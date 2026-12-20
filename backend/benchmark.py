from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import statistics,time,psutil,subprocess,sys
from main import analyze,spam,model

def scan(_):
    return analyze("text","Share your password now")["processingMs"]

if model:
    t=time.perf_counter()
    for i in range(1000):
        spam("Share your password now")
    print("Classifier mean ms",time.perf_counter()-t)
scan(0)
t=time.perf_counter()
with ThreadPoolExecutor(4) as pool:
    values=list(pool.map(scan,range(100)))
print("100 calls 4 threads wall ms",(time.perf_counter()-t)*1000,"median ms",statistics.median(values))
for ext,mime in [("png","image/png"),("pdf","application/pdf")]:
    t=time.perf_counter()
    with open(Path("../frontend/fixtures/sample."+ext),"rb") as f:
        with subprocess.Popen([sys.executable,"-I","extract.py",mime],stdin=f,stdout=subprocess.DEVNULL) as child:
            peak=0
            proc=psutil.Process(child.pid)
            while child.poll() is None:
                try:
                    peak=max(peak,sum(p.memory_info().rss for p in [proc,*proc.children(recursive=True)]))
                except psutil.NoSuchProcess:
                    break
                time.sleep(.02)
            assert child.wait()==0
    print(ext,"seconds",time.perf_counter()-t,"sampled RSS MiB",peak/1048576)
