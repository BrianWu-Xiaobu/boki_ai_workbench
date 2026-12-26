const { createServer } = require("../server.cjs");
const { collect, InputError } = require("../lib/sources.cjs");
const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
(async () => {
  const chrome = await chromium.launch({ channel: "chrome" });
  const site = await chrome.newPage();
  const company = "青穗仪器制造有限公司";
  const code = "91320500MA1234567A";
  const fixture = require("../lib/sample.cjs")();
  const tabs = fixture.tabs;
  tabs[0].fields[1][1] = company;
  tabs[0].fields.push(["统一社会信用代码", code]);
  tabs[3].tables[1][1][3] = "20.2";
  tabs[3].tables[1][1][1] = "青穗测试交易方";
  tabs[2].fields[2][1] = "35943000";
  const html =
    tabs
      .map(
        (t, i) =>
          '<button class="middle_Basic_information_top_info" onclick="document.querySelectorAll(\'section\').forEach((s,j)=>s.hidden=j!==' +
          i +
          ");document.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));this.classList.add('selected')\">" +
          t.tab +
          "</button>",
      )
      .join("") +
    tabs
      .map(
        (t, i) =>
          "<section hidden>" +
          (i === 3 ? "近一年前百供应商信息 近一年前百销售客户信息" : "") +
          t.fields
            .map(([k, v]) =>
              k === "税务处罚" || k === "银税互动授权记录"
                ? "<div>" + k + ": " + v + "</div>"
                : "<li><p>" + k + "</p><span>" + v + "</span></li>",
            )
            .join("") +
          t.tables
            .map(
              (t) =>
                "<table>" +
                t
                  .map(
                    (r) =>
                      "<tr>" +
                      r.map((c) => "<td>" + c + "</td>").join("") +
                      "</tr>",
                  )
                  .join("") +
                "</table>",
            )
            .join("") +
          "</section>",
      )
      .join("");
  let result,
    reads = 0;
  const server = createServer(async (link, progress, signal) => {
    reads++;
    if (link.includes("broken")) throw new InputError("链接已过期");
    assert(link.endsWith("sn=fixture123"));
    if (!result) {
      await site.setContent(html);
      result = await collect(site, progress);
    }
    return structuredClone(result);
  });
  try {
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const url = "http://127.0.0.1:" + server.address().port;
    const producer = await chrome.newPage();
    async function makepdf(c) {
      await producer.setContent(
        "<meta charset=utf-8><p>企查查 企业信用报告</p><p>企业名称：" +
          company +
          "</p><p>统一社会信用代码：" +
          c +
          '</p><p>报告生成时间：2026-12-09</p><section style="break-before:page"><p>行政处罚（0）</p><p>经营异常（2）</p><p>被执行人（1）</p><p>股东信息（2）</p></section>',
      );
      return {
        name: "企查查-青穗测试.pdf",
        mimeType: "application/pdf",
        buffer: await producer.pdf({ format: "A4" }),
      };
    }
    const file = await makepdf(code),
      wrong = await makepdf("91320500MB1234567A");
    for (const width of [1440, 390]) {
      const p = await chrome.newPage({
        viewport: { width, height: width === 390 ? 844 : 960 },
        permissions: ["clipboard-read", "clipboard-write"],
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => {
        console.error(e);
        process.exitCode = 1;
      });
      p.on("request", (r) => {
        assert(r.url().startsWith(url) || r.url().startsWith("blob:"));
      });
      p.setDefaultTimeout(10000);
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
      const upload = async (f) => {
        const [chooser] = await Promise.all([
          p.waitForEvent("filechooser"),
          click("file"),
        ]);
        await chooser.setFiles(f);
        await p.locator('[data-a="drop:file"]').waitFor();
      };
      const link = async (sn = "fixture123") => {
        await click("link");
        assert.match(await p.locator("dialog[open]").innerText(), /授权后，本机 Chrome 会打开/);
        await p.fill(
          "#linkInput",
          "https://shuimui.szsmjr.com/#/query/result?sn=" + sn,
        );
        await click("addLink");
      };
      const submit = async () => {
        assert(await p.isDisabled("[data-a=readDocs]"));
        await p.check("#authorized");
        await click("readDocs");
      };
      const frame = p.frameLocator("#reference");
      const shot = async (n) => {
        await p.evaluate(() => document.fonts.ready);
        await p.screenshot({ path: "shots/" + n + width + ".png" });
      };
      await p.goto(url);
      if (width === 390) {
        await link();
        await upload(file);
      } else {
        await upload(file);
        await link();
      }
      assert.equal(await p.locator("#attachment .attached").count(), 2);
      await shot("inputs");
      await click("send");
      await shot("consent");
      await submit();
      try {
        await frame.locator("h1").waitFor();
      } catch (e) {
        console.error(await p.locator("body").innerText());
        throw e;
      }
      const body = await frame.locator("body").innerText();
      assert(
        body.includes(company) &&
          body.includes("51.4%") &&
          body.includes("3,594.3") &&
          body.includes("信用代码一致") &&
          body.includes("企查查企业报告（2 页") &&
          body.includes("2026-12-09"),
      );
      assert(!/星汀|62.6%|虚构|undefined|NaN/.test(body));
      await shot("joined");
      await frame.locator("#findings .card:nth-child(2) .big").click();
      await p.getByText("青穗测试交易方", { exact: true }).waitFor();
      await click("jump:1");
      await shot("joinedPrep");
      await click("copy:0");
      const cp = await p.evaluate(() => navigator.clipboard.readText());
      assert(cp.includes("51.4%") && !cp.includes("虚构"));
      await click("tab:summary");
      await click("export");
      const [download] = await Promise.all([
        p.waitForEvent("download"),
        click("html"),
      ]);
      const exported = fs.readFileSync(await download.path(), "utf8");
      assert(
        exported.includes("青穗测试交易方") &&
          exported.includes("51.4%") &&
          !exported.includes("星汀") &&
          exported.includes("经营异常（2）") &&
          exported.includes("行政处罚（0）"),
      );
      await download.delete();
      assert(
        !(await p.evaluate(() => JSON.stringify(localStorage))).includes(
          company,
        ),
      );
      await click("back");
      await p.getByText(company, { exact: true }).waitFor();
      await p.reload();
      assert(!(await p.locator("body").innerText()).includes(company));
      const before = reads;
      await upload(file);
      await click("send");
      await click("localScope");
      await click("use:report");
      await submit();
      await frame.locator("h1").waitFor();
      assert((await frame.locator("body").innerText()).includes("未包含水母"));
      assert.equal(reads, before);
      await click("back");
      await upload(wrong);
      await link();
      await click("send");
      await submit();
      await p.getByText(/代码不同/).waitFor();
      assert.equal(await p.locator("#reference").count(), 0);
      await click("close");
      await click("drop:file");
      await click("send");
      await click("localScope");
      await click("use:report");
      await submit();
      await frame.locator("h1").waitFor();
      assert(
        (await frame.locator("body").innerText()).includes("未包含企查查"),
      );
      await click("back");
      await upload(file);
      await link("broken");
      await click("send");
      await submit();
      await click("pdfOnly");
      await frame.locator("h1").waitFor();
      assert((await frame.locator("body").innerText()).includes("未包含水母"));
      console.log(
        width,
        "real PDF + locally served water DOM, independent sources, merged export, mismatch and explicit fallback OK",
      );
      await p.close();
    }
  } finally {
    server.close();
    await chrome.close();
  }
})();
