import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
const samples = ["Share your password","sample.png","https://bit.ly/example","Send your OTP","sample.pdf","Pay a registration fee"];
for (const [i,value] of samples.entries()) {
  test("scan "+i, async ({page})=>{
    await page.route("**/api/v1/analyze", route => {
      if ([1,4].includes(i)) {
        const payload=route.request().postDataBuffer()?.toString();
        expect(payload).not.toContain('filename=');
        expect(payload).toContain('name="extraction"');
      }
      return route.continue({url:"http://127.0.0.1:8157/api/v1/analyze"});
    });
    await page.route("**/api/v1/assistant/chat", route => route.continue({url:"http://127.0.0.1:8157/api/v1/assistant/chat"}));
    const navigation=await page.goto("/#scanner");
    expect(navigation?.headers()["content-security-policy"]).toContain("frame-ancestors");
    expect(navigation?.headers()["content-security-policy"]).toContain("script-src 'self' 'wasm-unsafe-eval' 'nonce-");
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
    if(i===0) {
      await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
      await page.screenshot({path:"test-results/home.png"});
    }
    await page.locator(".mode-tab").nth(i).click();
    if ([1,4].includes(i)) await page.locator('#scanner input[type=file]').setInputFiles("fixtures/"+value);
    else await page.locator(".scanner-input,.scanner-textarea").fill(value);
    await page.locator(".scan-button").click();
    await expect(page.locator(".report-summary-text")).toHaveText(/[1-9] indicators?/,{timeout:35000});
    if ([1,4].includes(i)) {
      const panel=page.locator(".report-panel");
      await expect(panel).toContainText("OCR confidence");
      await expect(panel.locator("details p")).toHaveText("Share your password");
    }
    if (i===2) {
      const panel = page.locator(".domain-reputation");
      for (const name of ["VirusTotal","URLhaus","Verisign RDAP"]) await expect(panel).toContainText(name);
      await expect(panel).toContainText(process.env.LIVE_PROVIDERS==="1" ? "consent required" : "unavailable");
      await expect(panel).not.toContainText("Checked");
    }
    if(i===3) {
      await page.locator('input[accept=".eml"]').setInputFiles({
        name:"example.eml",mimeType:"message/rfc822",
        buffer:Buffer.from("From: Sender <a@example.org>\nReply-To: b@example.net\n\nHello")
      });
      await page.locator(".scan-button").click();
      await expect(page.locator(".report-panel")).toContainText("Reply address mismatch");
    }
    if(i===0) {
      await page.locator(".report-panel").screenshot({path:"test-results/report.png"});
      await page.getByLabel("Security question").fill("verify recruiter");
      await page.getByRole("button",{name:"Ask",exact:true}).click();
      await expect(page.locator(".advisor a")).toBeVisible();
      const json=page.waitForEvent("download");
      await page.getByText("Export JSON").click();
      expect((await json).suggestedFilename()).toContain(".json");
      const download=page.waitForEvent("download");
      await page.getByText("Export CSV").click();
      expect((await download).suggestedFilename()).toContain(".csv");
      await page.pdf({path:"test-results/report.pdf",format:"A4"});
      await page.getByLabel("Scanner language").selectOption("ur");
      await expect(page.locator("#scanner")).toHaveAttribute("dir","rtl");
      for (const language of ["ur","hi","ar"]) {
        await page.getByLabel("Scanner language").selectOption(language);
        await expect(page.locator(".hero-copy")).toHaveAttribute("lang",language);
        await page.setViewportSize({width:390,height:844});
        await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      }
      await page.getByLabel("Scanner language").selectOption("en");
      await page.getByText("Clear data",{exact:true}).click();
      await expect(page.locator(".report-summary-text")).toHaveCount(0);
      await page.setViewportSize({width:390,height:844});
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      await page.screenshot({path:"test-results/mobile.png"});
    }
  });
}


test("accessibility and narrow screens", async ({page})=>{
  for(const path of ["/","/about","/privacy"]){
    await page.goto(path);
    const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();
    for(const v of results.violations) console.log(path,v.id,v.nodes.map(n=>n.target).slice(0,6));
    expect.soft(results.violations.map(v=>v.id)).toEqual([]);
    await page.setViewportSize({width:360,height:800});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});

if (process.env.LIVE_PROVIDERS === "1") {
  test("live provider results and assistant", async ({page}) => {
    for (const path of ["analyze", "assistant/chat"]) {
      await page.route("**/api/v1/"+path, route => route.continue({url:"http://127.0.0.1:8157/api/v1/"+path}));
    }
    await page.goto("/#scanner");
    await page.locator(".mode-tab").nth(2).click();
    await page.locator(".scanner-input").fill("https://example.com/");
    await page.locator("input[name=consent]").check();
    await page.locator(".scan-button").click();
    const panel = page.locator(".domain-reputation");
    await expect(panel).toContainText("malicious votes", {timeout:32000});
    await expect(panel).toContainText(/recorded malware URLs|no record/);
    await expect(panel).toContainText("Registered");
    await page.getByLabel("Security question").fill("phishing recruiter recovery");
    await page.getByRole("button",{name:"Ask",exact:true}).click();
    await expect(page.locator(".advisor")).toContainText("Groq topic selection",{timeout:18000});
    await expect(page.locator(".advisor a")).toBeVisible();
  });
}

test("mobile browser extraction, cancellation and invalid files", async ({browser})=>{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  let requests=0;
  await page.route("**/api/v1/analyze", route=>{
    requests++;
    return route.continue({url:"http://127.0.0.1:8157/api/v1/analyze"});
  });
  await page.goto("/#scanner");
  const upload=page.locator('#scanner input[type=file]');
  await page.locator(".mode-tab").nth(1).click();
  await upload.setInputFiles("fixtures/sample.png");
  await page.locator(".scan-button").click();
  await page.getByRole("button",{name:"Cancel scan"}).click();
  await expect(page.locator(".scan-button")).toBeEnabled();
  expect(requests).toBe(0);
  for(const [index,name] of [[1,"sample.png"],[4,"sample.pdf"],[4,"embedded.pdf"]] as const){
    await page.locator(".mode-tab").nth(index).click();
    await upload.setInputFiles("fixtures/"+name);
    const start=Date.now();
    await page.locator(".scan-button").click();
    const result=page.locator(".report-panel details p");
    await expect(result).toHaveText("Share your password",{timeout:45000});
    console.log("Mobile emulation",name,Date.now()-start,"ms");
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
  await upload.setInputFiles({name:"bad.pdf",mimeType:"application/pdf",buffer:Buffer.from("broken")});
  await page.locator(".scan-button").click();
  await expect(page.locator("#scanner").getByRole("alert")).toContainText("Unable to read");
  expect(requests).toBe(3);
  await page.close();
});
