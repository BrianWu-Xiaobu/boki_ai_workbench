const { chromium } = require("playwright");
const path = require("node:path");
class InputError extends Error {}
const fail = (message) => {
  throw new InputError(message);
};
function validateLink(link) {
  if (
    !/^https:\/\/shuimui\.szsmjr\.com\/(?:index\.html)?#\/query\/result\?sn=[A-Za-z0-9_-]{5,160}$/.test(
      link,
    )
  )
    fail("请粘贴完整的水母报告分享链接，须包含报告编号 sn。");
}
const launch = () =>
  chromium
    .launch({ channel: "chrome", headless: true, timeout: 12000 })
    .catch(() => chromium.launch({ headless: true, timeout: 12000 }));
const clean = (s) =>
  s
    .replace(/\b\d{17}[\dXx]\b|(?<!\d)\d{16,19}(?!\d)/g, "[已脱敏]")
    .replace(/(?<!\d)(1[3-9]\d)\d{4}(\d{4})(?!\d)/g, "$1****$2");
async function collect(page, progress) {
  const nav = ".middle_Basic_information_top_info";
  const tabs = ["基本信息", "纳税信息", "发票信息", "供应商信息"];
  const markers = [
    /报告创建时间|统一信用代码/,
    /纳税信用等级|纳税人种类/,
    /开票金额汇总|近12个月开票金额/,
    /供应商信息[\s\S]*销售客户信息/,
  ];
  const locator = page.locator(nav + ":visible");
  await locator
    .first()
    .waitFor({ timeout: 12000 })
    .catch(() => fail("未进入水母报告正文。请检查链接是否已过期或需要登录。"));
  const titles = (await locator.allInnerTexts()).map((x) => x.trim());
  if (titles.length !== 4 || tabs.some((t) => !titles.includes(t)))
    fail("报告栏目与当前模板不同，无法确认完整性。已停止合并。");
  const results = [];
  for (let i = 0; i < tabs.length; i++) {
    let tab = tabs[i];
    progress(18 + 12 * i, "读取水母报告 · " + tab + "  " + (i + 1) + "/4");
    try {
      await locator.nth(titles.indexOf(tab)).click();
      await page.waitForFunction(
        ({ nav, tab, pattern }) =>
          document.querySelector(nav + ".selected")?.innerText.trim() === tab &&
          new RegExp(pattern).test(
            document.body.innerText
              .split("供应商信息\n")
              .slice(1)
              .join("供应商信息\n"),
          ),
        { nav, tab, pattern: markers[i].source },
        { timeout: 9000 },
      );
      await page.evaluate(async () => {
        for (let i = 0; i < 45 && i * 660 < document.body.scrollHeight; i++) {
          scrollTo(0, i * 660);
          await new Promise((r) => setTimeout(r, 55));
        }
        scrollTo(0, document.body.scrollHeight);
      });
      let prev = "",
        stable = 0;
      for (let j = 0; j < 16 && stable < 3; j++) {
        await page.waitForTimeout(190);
        const txt = await page.locator("body").innerText();
        stable = txt === prev ? stable + 1 : 0;
        prev = txt;
      }
      if (stable < 3 || /加载失败|加载中|请先登录|暂无权限/.test(prev))
        fail(tab + " 加载不完整，请重新分析。");
      const obj = await page.evaluate(() => {
        const vis = (s) =>
          [...document.querySelectorAll(s)].filter(
            (e) =>
              e.getBoundingClientRect().width > 0 &&
              e.getBoundingClientRect().height > 0 &&
              getComputedStyle(e).visibility !== "hidden",
          );
        const fields = vis(
          "li:has(> .middle_Basic_information_middle_right > p),li:has(>p):has(>span)",
        ).map((e) => [
          e.children[0].innerText.trim(),
          e.children[1].innerText.replace(/复制$/, "").trim(),
        ]);
        for (const s of ["银税互动授权记录", "税务处罚"]) {
          let line = document.body.innerText
            .split("\n")
            .find((x) => x.trim().startsWith(s));
          if (line && /[:：]/.test(line))
            fields.push([s, line.split(/[:：]/).at(-1).trim()]);
        }
        const tables = vis("table").map((t) =>
          [...t.rows].map((r) => [...r.cells].map((c) => c.innerText.trim())),
        );
        const more = vis('.el-pagination, [aria-label="下一页"],button,a').some(
          (el) =>
            /下一页|加载更多|展开全部/.test(el.innerText) ||
            el.matches('.el-pagination,[aria-label="下一页"]'),
        );
        return { fields, tables, more };
      });
      if (
        obj.more ||
        (!obj.fields.length &&
          !obj.tables.length &&
          !/暂无数据|暂无记录/.test(prev)) ||
        obj.tables.some(
          (t) =>
            !t.length ||
            t.some((r) => r.length !== t[0].length && !/暂无/.test(r.join(""))),
        )
      )
        fail(tab + " 有未能核实的表格或分页，已暂停分析。");
      if (
        i === 3 &&
        (!obj.tables.some((t) => t[0].some((s) => s.includes("客户名称"))) ||
          !obj.tables.some((t) => t[0].some((s) => s.includes("供应商名称"))))
      )
        fail("供应商或销售客户列表未能完整读取。");
      results.push({
        tab,
        fields: obj.fields.map(([k, v]) => [
          clean(k),
          /统一.*信用代码/.test(k) ? v : clean(v),
        ]),
        tables: obj.tables.map((t) => t.map((r) => r.map(clean))),
      });
    } catch (e) {
      if (e instanceof InputError) throw e;
      fail(tab + " 未成功读取，请检查报告内容后重试。");
    }
  }
  if (!results[0].fields.some(([k, v]) => k === "企业名称" && v))
    fail("水母报告缺少企业名称，无法确认主体。");
  return results;
}
async function water(link, progress, signal) {
  validateLink(link);
  let browser, timer;
  try {
    browser = await launch();
    if (signal?.aborted) fail("读取已取消。");
    signal?.addEventListener("abort", () => browser.close().catch(() => {}), {
      once: true,
    });
    timer = setTimeout(() => browser.close().catch(() => {}), 80000);
    const page = await browser.newPage({
      viewport: { width: 1440, height: 930 },
      locale: "zh-CN",
      serviceWorkers: "block",
      acceptDownloads: false,
    });
    page.setDefaultTimeout(9500);
    await page.routeWebSocket("**/*", (ws) => ws.close());
    await page.route("**/*", (route) => {
      const req = route.request(),
        u = new URL(req.url());
      const allowed =
        !u.port &&
        !u.username &&
        !u.password &&
        u.protocol === "https:" &&
        (u.hostname === "szsmjr.com" || u.hostname.endsWith(".szsmjr.com")) &&
        (!req.isNavigationRequest() || u.hostname === "shuimui.szsmjr.com");
      return allowed ? route.continue() : route.abort();
    });
    await page.goto(link, { waitUntil: "domcontentloaded", timeout: 20000 });
    return await collect(page, progress);
  } catch (e) {
    if (e instanceof InputError) throw e;
    fail("无法载入水母报告，请检查本机网络、Chrome 和链接有效期。");
  } finally {
    clearTimeout(timer);
    await browser?.close().catch(() => {});
  }
}
function parsePages(pages) {
  // Some Chinese PDF fonts encode ordinary ideographs as Kangxi radicals.
  pages = pages.map((s) =>
    s
      .replace(/[⼀-⿕]/gu, (c) => c.normalize("NFKC"))
      .replace(/⻘/g, "青")
      .replace(/[０-９Ａ-Ｚ]/gu, (c) => c.normalize("NFKC")),
  );
  const compact = pages.map((x) => x.replace(/\s/g, ""));
  if (!/企查查|QCC\.COM/i.test(compact.slice(0, 4).join("")))
    fail("未识别到企查查标识，请选择企查查企业报告。");
  let name = "",
    code = "",
    namePage,
    codePage;
  const date =
    compact
      .slice(0, 3)
      .join(" ")
      .match(
        /(?:报告生成时间|报告日期|生成日期|导出时间|报告时间|报告生成日期|查询时间|生成时间)[:：]?(20\d{2}[年.\/-]\d{1,2}[月.\/-]\d{1,2}日?)/,
      )?.[1] || "";
  for (const [i, s] of compact.slice(0, 10).entries()) {
    const m = s.match(
      /(?:企业名称|公司名称|主体名称)[:：]?([\u4e00-\u9fa5（）()0-9A-Za-z·]{2,70}?(?:公司|合伙企业[（(][^）)]{1,12}[）)]))/,
    );
    if (m && !name) {
      name = m[1];
      namePage = i + 1;
    }
    const c = s.match(/统一(?:社会)?信用代码[:：]?([A-Z0-9]{18})/);
    if (c && !code && !/^(?:0{18}|X{18})$/.test(c[1])) {
      code = c[1];
      codePage = i + 1;
    }
  }
  if (!name) {
    const m = pages[0]
      .split("\n")
      .map((x) => x.replace(/\s/g, ""))
      .find(
        (x) =>
          /^[\u4e00-\u9fa5（）()0-9A-Za-z·]{2,65}公司$/.test(x) &&
          !/企查查|苏州朗动/.test(x),
      );
    if (m) {
      name = m;
      namePage = 1;
    }
  }
  if (!name && !code)
    fail("PDF 中未能定位企业全称或统一社会信用代码，请检查报告版本。");
  const topics = [
    ["司法与执行", /被执行人|限制高消费|裁判文书|失信被执行|司法案件/],
    ["信用与合规", /行政处罚|经营异常|严重违法|税收违法/],
    ["股权与治理", /股权冻结|股权出质|变更记录|实际控制人|股东信息/],
    ["资产与担保", /动产抵押|对外担保|土地抵押/],
  ];
  const extracts = [];
  const header =
    /(?:失信被执行人|被执行人|限制高消费|终本案件|裁判文书|司法案件|行政处罚|经营异常|严重违法|税收违法|股权冻结|股权出质|变更记录|实际控制人|股东信息|动产抵押|对外担保|土地抵押|惩戒名单)/;
  let continuation = null;
  for (let i = 0; i < pages.length; i++) {
    const lines = pages[i]
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
    if (lines.slice(0, 3).some((x) => /^目\s*录$/.test(x))) {
      continuation = null;
      continue;
    }
    // Keep a separate, traceable excerpt for each page. Never infer event counts from headings.
    let group = null;
    for (const line of lines) {
      const title = line
        .replace(/^\s*\d+(?:\.\d+)*[、.\s]*/, "")
        .replace(/\s/g, "");
      if (/[.·…]{3}/.test(title)) continue;
      if (title.search(header) === 0) {
        continuation =
          topics.find(([, re]) => re.test(title))?.[0] || "司法与执行";
        group = { topic: continuation, page: i + 1, parts: [title] };
        extracts.push(group);
      } else if (
        /^(?:第[一二三四五六七八九十0-9]+[章节]|[一二三四五六七八九十]+、|\d+\.\d+\s+[^\d])/.test(
          line,
        )
      ) {
        continuation = group = null;
      } else if (continuation) {
        if (!group) {
          group = {
            topic: continuation,
            page: i + 1,
            parts: ["上页后续文字（归属待核）"],
          };
          extracts.push(group);
        }
        group.parts.push(line);
      }
    }
  }
  for (const item of extracts) {
    item.text = clean(item.parts.join(" "));
    delete item.parts;
  }
  return {
    name,
    code,
    namePage,
    codePage,
    date,
    count: pages.length,
    extracts,
  };
}
async function pdf(file, progress = () => {}, signal) {
  if (
    !file?.size ||
    file.size > 20971520 ||
    !file.name?.toLowerCase().endsWith(".pdf")
  )
    fail("请上传不超过 20 MB 的非空 PDF 文件。");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (Buffer.from(bytes.subarray(0, 5)).toString() !== "%PDF-")
    fail("无法识别 PDF 文件。");
  let task;
  try {
    const lib = require.resolve("pdfjs-dist/legacy/build/pdf.mjs"),
      { getDocument } = await import(lib);
    const root = path.resolve(path.dirname(lib), "../..");
    task = getDocument({
      data: bytes,
      useSystemFonts: true,
      isEvalSupported: false,
      cMapUrl: root + "/cmaps/",
      cMapPacked: true,
      standardFontDataUrl: root + "/standard_fonts/",
      verbosity: 0,
    });
    const doc = await task.promise,
      pages = [];
    let total = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      if (signal?.aborted) fail("读取已取消。");
      if (i === 1 || i % 5 === 0 || i === doc.numPages)
        progress(
          8 + Math.floor((i / doc.numPages) * 7),
          "解析企查查 PDF · 第 " + i + " / " + doc.numPages + " 页",
        );
      const page = await doc.getPage(i),
        txt = await page.getTextContent();
      let s = "",
        y = null;
      for (const it of txt.items) {
        if (!it.str) continue;
        if (y !== null && Math.abs(it.transform[5] - y) > 3) s += "\n";
        s += it.str;
        y = it.transform[5];
      }
      if (!s.trim() && page.view)
        fail("PDF 第 " + i + " 页无可提取文字，暂不支持扫描件或空白页。");
      pages.push(s);
      page.cleanup();
      total += s.length;
      if (total > 1500000) fail("PDF 内容过长，未截断处理。请提供精简版。");
    }
    return parsePages(pages);
  } catch (e) {
    if (e instanceof InputError) throw e;
    fail("无法解析 PDF，请检查文件是否加密、损坏或为扫描件。");
  } finally {
    await task?.destroy().catch(() => {});
  }
}
module.exports = {
  InputError,
  fail,
  launch,
  water,
  collect,
  pdf,
  parsePages,
  validateLink,
};
