import type { Worker as OCRWorker } from "tesseract.js";
import { AnalysisApiError } from "./api";

const languages = { en:"eng", ur:"urd", hi:"hin", ar:"ara" };
type Progress = (label:string, percent:number)=>void;

export async function extract(file:File, mode:"pdf"|"screenshot", lang:keyof typeof languages,
  cancel:AbortSignal, progress:Progress) {
  const signal = AbortSignal.any([cancel, AbortSignal.timeout(180_000)]);
  const assets = location.origin + "/scanner-assets/";
  let worker: OCRWorker | undefined;
  let page = 1, pages = 1;
  const scores:number[] = [];
  const text:string[] = [];
  let done = false;
  function update(stage:string, fraction:number) {
    if (!done && !signal.aborted)
      progress(stage + (pages>1 ? " (" + page + "/" + pages + ")" : ""), Math.round(100*(page-1+fraction)/pages));
  }
  function append(value:string) {
    text.push(value.trim());
    if (text.join("\n").length>12000) throw new AnalysisApiError("Extracted text exceeds 12,000 characters. Choose a shorter document.");
  }
  let rejectWork: (reason:unknown)=>void = () => {};
  const failed = new Promise<never>((_,reject)=>{rejectWork=reject;});
  const stop = () => rejectWork(signal.reason);
  signal.addEventListener("abort",stop,{once:true});

  async function recognize(canvas:HTMLCanvasElement) {
    signal.throwIfAborted();
    if (!worker) {
      update("Loading OCR",0.1);
      const {createWorker, OEM} = await import("tesseract.js");
      signal.throwIfAborted();
      const code = languages[lang];
      worker = await createWorker(code==="eng" ? code : [code,"eng"], OEM.LSTM_ONLY, {
        workerPath:assets+"ocr.worker.js", workerBlobURL:false, corePath:assets.slice(0,-1),
        langPath:assets.slice(0,-1), cacheMethod:"none",
        errorHandler:()=>rejectWork(new AnalysisApiError("OCR could not start. Check your connection and retry.")),
        logger:({status,progress})=>{
          if (status==="recognizing text") update("Reading text",0.2+0.8*progress);
        },
      });
      if (done || signal.aborted) { await worker.terminate(); return; }
    }
    const {data} = await worker.recognize(canvas);
    signal.throwIfAborted();
    scores.push(data.confidence/100);
    append(data.text);
  }

  async function read() {
    signal.throwIfAborted();
    const canvas=document.createElement("canvas");
    try {
      if (mode==="screenshot") {
        const image=await createImageBitmap(file);
        try {
          if (image.width*image.height>12_000_000)
            throw new AnalysisApiError("The image exceeds 12 megapixels. Crop it and retry.");
          const scale=Math.min(1,2000/Math.max(image.width,image.height));
          canvas.width=Math.ceil(image.width*scale);
          canvas.height=Math.ceil(image.height*scale);
          const ctx=canvas.getContext("2d")!;
          ctx.fillStyle="white";
          ctx.fillRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(image,0,0,canvas.width,canvas.height);
        } finally {image.close();}
        await recognize(canvas);
      } else {
        const pdf=await import("pdfjs-dist");
        signal.throwIfAborted();
        pdf.GlobalWorkerOptions.workerSrc=assets+"pdf.worker.min.mjs";
        const bytes=new Uint8Array(await file.arrayBuffer());
        if (new TextDecoder().decode(bytes.slice(0,5))!=="%PDF-") throw Error();
        const task=pdf.getDocument({data:bytes,stopAtErrors:true,maxImageSize:12_000_000,
          cMapUrl:assets+"cmaps/",cMapPacked:true,standardFontDataUrl:assets+"standard_fonts/",
          wasmUrl:assets+"wasm/",iccUrl:assets+"iccs/"});
        const destroy=()=>{void task.destroy().catch(()=>{});};
        signal.addEventListener("abort",destroy,{once:true});
        try {
          const doc=await task.promise;
          pages=doc.numPages;
          if (pages>10) throw new AnalysisApiError("Choose a PDF with at most 10 pages.");
          for(page=1;page<=pages;page++){
            signal.throwIfAborted();
            update("Reading PDF",0);
            const current=await doc.getPage(page);
            try {
              const content=await current.getTextContent();
              const embedded=content.items.map(item=>"str" in item ? item.str+(item.hasEOL?"\n":" ") : "").join("").trim();
              if(embedded) { append(embedded); continue; }
              const size=current.getViewport({scale:1});
              const longest=Math.max(size.width,size.height);
              if (longest>2000 || !longest) throw new AnalysisApiError("PDF page dimensions are unsupported.");
              const viewport=current.getViewport({scale:Math.min(2,2400/longest)});
              canvas.width=Math.ceil(viewport.width);
              canvas.height=Math.ceil(viewport.height);
              await current.render({canvas,viewport}).promise;
              await recognize(canvas);
            } finally { current.cleanup(); }
          }
        } finally {
          signal.removeEventListener("abort",destroy);
          if(!signal.aborted) await task.destroy();
        }
      }
      const content=text.join("\n").trim();
      if(!content) throw new AnalysisApiError("No text found. Try a clearer image or paste the text.");
      return {content, confidence:scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : undefined};
    } finally {canvas.width=canvas.height=0;}
  }

  try {
    return await Promise.race([read(),failed]);
  } catch(error) {
    if(error instanceof AnalysisApiError) throw error;
    if(signal.aborted) throw new AnalysisApiError("Extraction stopped. Try a smaller file.");
    throw new AnalysisApiError("Unable to read this file. Check its format and remove PDF encryption.");
  } finally {
    done=true;
    signal.removeEventListener("abort",stop);
    await worker?.terminate();
  }
}
