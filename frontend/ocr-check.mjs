import {chromium} from "playwright";
import {spawnSync} from "node:child_process";

// Diagnostic only. A single synthetic phrase per script cannot establish accuracy.
const windows = process.platform === "win32";
const browser = await chromium.launch({channel: windows ? "msedge" : undefined});
try {
  const page = await browser.newPage();
  const cases = {en:"Share your password", ur:"اپنا پاس ورڈ بھیجیں", hi:"अपना पासवर्ड भेजें", ar:"أرسل كلمة المرور"};
  for (const [language, phrase] of Object.entries(cases)) {
    await page.setContent(`<div lang="${language}" dir="auto" style="background:white;color:black;padding:35px;display:inline-block;font:48px Arial">${phrase}</div>`);
    const input = await page.locator("div").screenshot();
    const result = spawnSync(windows ? ".venv/Scripts/python.exe" : "python",
      ["-I","extract.py","image/png"], {input, cwd:"../backend", timeout:24000});
    if (result.error) throw result.error;
    const recognized = result.status === 0 ? JSON.parse(result.stdout)[0] : null;
    console.log(language, recognized === phrase ? "exact" : recognized ? "mismatch" : "extraction failed");
  }
} finally {
  await browser.close();
}
