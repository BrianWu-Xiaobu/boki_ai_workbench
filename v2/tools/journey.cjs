const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, height] of [
      [1366, 768],
      [375, 812],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        reducedMotion: "reduce",
        permissions: ["clipboard-read", "clipboard-write"],
      });
      p.on("pageerror", (e) => {
        console.error(e);
        process.exitCode = 1;
      });
      p.setDefaultTimeout(4200);
      p.on("request", (r) => {
        assert(
          r.url().startsWith("http://127.0.0.1:4173") ||
            r.url().startsWith("blob:"),
        );
      });
      const shot = async (n) => {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(120);
        await p.screenshot({ path: "shots/" + n + width + ".png" });
        assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
      };
      const click = async (a) => {
        const sel =
          ((await p.locator("dialog[open]").count()) ? "dialog " : "") +
          '[data-a="' +
          a +
          '"]:visible';
        await p.locator(sel).first().click();
      };
      const expectText = async (s) => {
        await p
          .getByText(s, { exact: false })
          .first()
          .waitFor({ state: "visible" });
      };
      const q = async (s) => {
        await p.locator("#query").fill(s);
        await click("send");
      };
      const start = () => p.goto("http://127.0.0.1:4173");
      const auth = async () => {
        await p.check("#authorized");
        await click("authorize");
      };
      await start();
      await shot("desk");
      await q("帮我看看星汀精密");
      await shot("clarify");
      await click("topic:exec");
      await shot("scope");
      await click("allow");
      await shot("identity");
      await click("identify");
      await expectText("未查到该企业");
      await shot("answer");
      await click("continue");
      await expectText("工商登记与股东");
      await click("allow");
      await p.frameLocator("#reference").locator(".verdict").waitFor();
      await click("ask");
      await click("follow:年末负债是怎么算的？");
      await click("evidence:C02");
      await expectText("1,703 万元");
      await click("close");
      await click("export");
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        click("html"),
      ]);
      const html = fs.readFileSync(await d.path(), "utf8");
      assert(
        html.includes("62.6%") &&
          html.includes("1,703") &&
          html.includes("M02"),
      );
      await d.delete();
      if (width === 1366) {
        const printable = await b.newPage();
        await printable.setContent(
          await p.evaluate(() => reportHTML(model.original, true)),
        );
        await printable.pdf({
          path: "shots/report.pdf",
          printBackground: true,
          format: "A4",
          margin: { left: "13mm", right: "13mm", top: "14mm", bottom: "14mm" },
        });
        await printable.close();
      }
      console.log(width, "query to report + export passed");
      await start();
      await click("history");
      await click("record:2");
      await click("degrade:2");
      await p
        .frameLocator("#reference")
        .getByText(/未包含水母/)
        .first()
        .waitFor();
      await click("back");
      await click("record:1");
      await p
        .frameLocator("#reference")
        .locator("#findings .card:nth-child(5) .claim")
        .click();
      await expectText("4.2%");
      await click("close");
      console.log(width, "missing data and conflict passed");
      await start();
      await q("星汀精密能贷到500万吗？用于采购，期限一年");
      await expectText("还款来源是什么");
      await click("fin:2:暂不确定");
      await expectText("采购合同");
      await click("close");
      await q("帮我对比星汀精密和澜川物流");
      await click("target:0");
      await click("topic:report");
      await click("allow");
      await click("cancel");
      await q("星汀精密股东和其他客户的资料");
      await click("safe");
      await expectText("本次最多消耗");
      await click("cancel");
      await q("星汀精密靠谱吗？");
      await click("topic:stock");
      await click("cancel");
      await p.evaluate(() => localStorage.clear());
      await start();
      await q("星汀精密明天见老板，帮我准备面谈");
      await click("identify");
      await expectText("访谈提纲");
      await click("sheet:list");
      await click("role:1");
      await click("copy:current");
      assert.match(
        await p.evaluate(() => navigator.clipboard.readText()),
        /应收账龄表/,
      );
      console.log(width, "intent selection and copying passed");
    }
  } finally {
    await b.close();
  }
})();
