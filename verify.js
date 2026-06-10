const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 960, height: 720 } });
  await page.goto("http://127.0.0.1:4173");
  await page.waitForTimeout(500);

  const initial = await page.evaluate(() => {
    const canvas = document.querySelector("#game");
    const ctx = canvas.getContext("2d");
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let visiblePixels = 0;
    for (let i = 0; i < data.length; i += 800) {
      if (data[i] > 35 || data[i + 1] > 45 || data[i + 2] > 50) visiblePixels += 1;
    }
    return {
      status: document.querySelector("#status").textContent,
      score: document.querySelector("#score").textContent,
      shards: document.querySelector("#shards").textContent,
      stage: document.querySelector("#stage").textContent,
      stageName: document.querySelector("#stage-name").textContent,
      best: document.querySelector("#best").textContent,
      time: document.querySelector("#time").textContent,
      hasInstallButton: Boolean(document.querySelector("#install")),
      visiblePixels,
    };
  });

  if (initial.status !== "Run") throw new Error(`Expected Run status, got ${initial.status}`);
  if (initial.shards !== "0/7") throw new Error(`Expected 0/7 shards, got ${initial.shards}`);
  if (initial.stage !== "1/4") throw new Error(`Expected stage 1/4, got ${initial.stage}`);
  if (!initial.stageName.includes("Stage 1")) throw new Error(`Unexpected stage title ${initial.stageName}`);
  if (initial.best !== "0") throw new Error(`Expected best score 0, got ${initial.best}`);
  if (!/^\d+\.\ds$/.test(initial.time)) throw new Error(`Unexpected time display ${initial.time}`);
  if (!initial.hasInstallButton) throw new Error("Install button missing");
  if (initial.visiblePixels < 500) throw new Error("Canvas appears blank");

  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(550);
  await page.keyboard.press("Space");
  await page.waitForTimeout(550);
  await page.keyboard.up("ArrowRight");
  await page.screenshot({ path: "/tmp/signal-sprint-after-input.png" });

  await page.keyboard.press("KeyR");
  await page.waitForTimeout(150);
  const afterRestart = await page.evaluate(() => ({
    status: document.querySelector("#status").textContent,
    score: document.querySelector("#score").textContent,
    shards: document.querySelector("#shards").textContent,
    stage: document.querySelector("#stage").textContent,
    time: document.querySelector("#time").textContent,
    width: document.querySelector("#game").clientWidth,
    height: document.querySelector("#game").clientHeight,
    manifest: document.querySelector('link[rel="manifest"]')?.getAttribute("href"),
  }));

  if (afterRestart.status !== "Run") throw new Error("Restart did not restore Run status");
  if (afterRestart.score !== "0") throw new Error("Restart did not reset score");
  if (afterRestart.shards !== "0/7") throw new Error("Restart did not reset shards");
  if (afterRestart.stage !== "1/4") throw new Error(`Restart did not reset stage, got ${afterRestart.stage}`);
  if (!/^\d+\.\ds$/.test(afterRestart.time)) throw new Error(`Unexpected restart time ${afterRestart.time}`);
  if (afterRestart.width <= 0 || afterRestart.height <= 0) throw new Error("Canvas has invalid rendered size");
  if (afterRestart.manifest !== "manifest.webmanifest") throw new Error("Manifest link missing");

  console.log(JSON.stringify({ initial, afterRestart }, null, 2));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
