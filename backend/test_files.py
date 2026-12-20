from test_api import client
import pytest

@pytest.mark.parametrize("mode,route,mime",[
 ("pdf","document","application/pdf"),
 ("screenshot","screenshot","image/png")])
def test_files(mode,route,mime,tmp_path,monkeypatch):
    import pymupdf
    import tempfile
    monkeypatch.setattr(tempfile,"tempdir",str(tmp_path))
    with pymupdf.open() as doc:
        page=doc.new_page(width=650,height=140)
        page.insert_text((40,85),"Share your password",fontsize=44)
        data=doc.tobytes() if mode=="pdf" else page.get_pixmap().tobytes("png")
    for endpoint in ["analyze","scan/"+route]:
        response=client.post("/api/v1/"+endpoint,data={"mode":mode},files={"file":("../../x",data,mime)})
        assert response.status_code==200,response.text
        assert response.json()["findings"],response.text
    bad=client.post("/api/v1/scan/"+route,files={"file":("x",b"broken"*180000,mime)})
    assert bad.status_code==422
    assert not list(tmp_path.iterdir())
def test_scanned_pdf():
    import pymupdf
    with pymupdf.open() as doc:
        page=doc.new_page(width=650,height=140)
        page.insert_text((40,85),"Share your password",fontsize=44)
        image=page.get_pixmap().tobytes("png")
        doc.delete_page(0)
        page=doc.new_page(width=650,height=140)
        page.insert_image(page.rect,stream=image)
        response=client.post("/api/v1/scan/document",files={"file":("scan.pdf",doc.tobytes(),"application/pdf")})
        assert response.status_code==200,response.text
        assert response.json()["ocrConfidence"] and response.json()["findings"]
