const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ reducedMotion: "reduce" });
    p.on("pageerror", (e) => {
      console.error(e);
      process.exitCode = 1;
    });
    p.setDefaultTimeout(2300);
    for (const width of [
      320, 360, 375, 390, 430, 720, 740, 768, 900, 912, 1024, 1100, 1280, 1366,
      1440, 1920,
    ]) {
      await p.setViewportSize({ width, height: width < 800 ? 844 : 768 });
      for (const page of [
        "",
        "record/0/summary",
        "record/0/summary/C01",
        "record/0/prep",
        "history",
      ]) {
        await p.goto("http://127.0.0.1:4173/#" + page);
        await p.evaluate(() => document.fonts.ready);
        if (page.includes("C01")) {
          await p.locator(".drawer tbody tr").nth(1).hover();
          assert.equal(
            await p.locator(".formula .clause.chosen").innerText(),
            "18.5%",
          );
        }
        const over = await p.evaluate(() =>
          [
            document.body,
            ...document.querySelectorAll(
              "dialog[open] .dialog-body,article,.panel,.contact,.bar,.company,.rec-foot,.controls,.question,.finding,.section-head,.record-row",
            ),
          ]
            .filter((x) => x.scrollWidth > x.clientWidth + 2)
            .map((x) => [x.className, x.scrollWidth - x.clientWidth]),
        );
        if (over.length) console.log(width, page, over);
      }
    }
  } finally {
    await b.close();
  }
})();
