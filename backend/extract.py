import io, json, sys
if sys.platform == "linux":
    import resource
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    resource.setrlimit(resource.RLIMIT_CPU, (45, 50))

from PIL import Image, ImageOps, ImageFilter

reader = None
scores = []

def read_image(image):
    global reader
    if image.width*image.height > 12000000:
        raise ValueError()
    import numpy as np
    from rapidocr_onnxruntime import RapidOCR
    if reader is None:
        reader = RapidOCR(intra_op_num_threads=2, inter_op_num_threads=1)
    image.thumbnail((2000,2000))
    gray = ImageOps.autocontrast(image.convert("L")).filter(ImageFilter.MedianFilter(3))
    lines, _ = reader(np.array(gray.convert("RGB")))
    scores.extend(float(row[2]) for row in lines or [])
    return "\n".join(row[1] for row in lines or [])

def extract(data, mime):
    if mime != "application/pdf":
        with Image.open(io.BytesIO(data), formats=["PNG","JPEG","WEBP"]) as img:
            if Image.MIME[img.format] != mime:
                raise ValueError()
            return read_image(img)
    import pymupdf
    if not data.startswith(b"%PDF-"):
        raise ValueError()
    with pymupdf.open(stream=data,filetype="pdf") as doc:
        if doc.needs_pass or doc.is_repaired or not 1<=len(doc)<=10:
            raise ValueError()
        pages = []
        for page in doc:
            text = page.get_text().strip()
            if not text:
                if max(page.rect.width,page.rect.height)>2000:
                    raise ValueError()
                pix = page.get_pixmap(dpi=120)
                text = read_image(Image.frombytes("RGB",(pix.width,pix.height),pix.samples))
            pages.append(text)
        return "\n".join(pages)

if __name__=="__main__":
    try:
        text = extract(sys.stdin.buffer.read(),sys.argv[1]).strip()
        if not 1<=len(text)<=12000:
            raise ValueError()
        print(json.dumps([text,sum(scores)/len(scores) if scores else None]))
    except Exception:
        sys.exit(1)
