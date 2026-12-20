import { cpSync, mkdirSync, readdirSync } from "node:fs";

const dest = "public/scanner-assets";
mkdirSync(dest, {recursive:true});
function copy(source, target) {
  cpSync("node_modules/"+source, dest+"/"+target, {recursive:true});
}
copy("pdfjs-dist/build/pdf.worker.min.mjs", "pdf.worker.min.mjs");
for (const dir of ["cmaps","standard_fonts","wasm","iccs"]) copy("pdfjs-dist/"+dir, dir);
copy("tesseract.js/dist/worker.min.js", "ocr.worker.js");
for (const asset of readdirSync("node_modules/tesseract.js-core")) {
  if (asset.endsWith("-lstm.wasm.js")) copy("tesseract.js-core/"+asset, asset);
}
for (const code of ["eng","urd","hin","ara"]) {
  const name = code+".traineddata.gz";
  copy("@tesseract.js-data/"+code+"/4.0.0_best_int/"+name, name);
}
for (const pkg of ["pdfjs-dist","tesseract.js","tesseract.js-core"]) {
  copy(pkg+(pkg==="tesseract.js" ? "/LICENSE.md" : "/LICENSE"),pkg+"-LICENSE.txt");
}
