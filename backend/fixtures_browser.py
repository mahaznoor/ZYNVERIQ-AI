from pathlib import Path
import pymupdf
out=Path(__file__).resolve().parents[1]/"frontend"/"fixtures"
out.mkdir(exist_ok=True)
with pymupdf.open() as doc:
    page=doc.new_page(width=650,height=140)
    page.insert_text((40,85),"Share your password",fontsize=44)
    (out/"embedded.pdf").write_bytes(doc.tobytes())
    image=page.get_pixmap().tobytes("png")
    (out/"sample.png").write_bytes(image)
    doc.delete_page(0)
    page=doc.new_page(width=650,height=140)
    page.insert_image(page.rect,stream=image)
    (out/"sample.pdf").write_bytes(doc.tobytes())
