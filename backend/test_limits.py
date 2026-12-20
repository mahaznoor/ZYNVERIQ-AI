from test_api import client
import main, pymupdf
from concurrent.futures import ThreadPoolExecutor

def test_upload_limits():
    def send(data,mime="application/pdf"):
        return client.post("/api/v1/scan/document",files={"file":("x",data,mime)}).status_code
    assert send(b"abc","application/octet-stream")==422
    assert send(b"x"*10600001)==413
    with pymupdf.open() as doc:
        doc.new_page()
        assert send(doc.tobytes(encryption=pymupdf.PDF_ENCRYPT_AES_256,user_pw="test",owner_pw="test"))==422
    with main.slots, main.slots:
        assert send(b"x")==503

def test_concurrent():
    def scan(i):
        r=client.post("/api/v1/scan/text",json={"content":f"Share your password {i}"})
        return r.json()["scanId"]
    with ThreadPoolExecutor(4) as pool:
        assert len(set(pool.map(scan, range(12))))==12
