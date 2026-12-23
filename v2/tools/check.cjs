const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, height] of [
      [1440, 960],
      [390, 844],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        permissions: ["clipboard-read", "clipboard-write"],
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => {
        console.error(e);
        process.exitCode = 1;
      });
      p.setDefaultTimeout(2500);
      p.on("request", (r) => {
        assert(
          r.url().startsWith("http://127.0.0.1:4173") ||
            r.url().startsWith("blob:"),
        );
      });
      const shot = async (n) => {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(280);
        await p.screenshot({ path: "shots/" + n + width + ".png" });
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      };
      const click = async (a) =>
        p
          .locator(
            ((await p.locator("dialog[open]").count()) ? "dialog " : "") +
              '[data-a="' +
              a +
              '"]:visible',
          )
          .first()
          .click();
      await p.goto("http://127.0.0.1:4173");
      await shot("home");
      await click("record:0");
      await shot("report");
      await p.frameLocator("#reference").locator(".verdict .neg").click();
      await shot("evidence");
      await click("jump:1");
      await shot("interview");
      await click("material:2");
      await shot("materials");
      await click("jump:1");
      await click("copy:1");
      assert.match(
        await p.evaluate(() => navigator.clipboard.readText()),
        /应收账龄表/,
      );
    }
  } finally {
    await b.close();
  }
})();
