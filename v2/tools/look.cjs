const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  for (const [width, height] of [
    [1440, 940],
    [390, 844],
  ]) {
    const p = await b.newPage({ viewport: { width, height } });
    p.on("pageerror", console.log);
    await p.goto("http://127.0.0.1:4173");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(950);
    await p.screenshot({ path: "shots/home" + width + ".png" });
  }
  await b.close();
})();
