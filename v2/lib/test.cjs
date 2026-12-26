const test = require("node:test"),
  assert = require("node:assert/strict"),
  { launch, collect, parsePages, validateLink } = require("./sources.cjs"),
  { build } = require("./report.cjs"),
  sample = require("./sample.cjs");
test("示例规则、主体、缺失及单位", () => {
  const input = sample(),
    d = build(input);
  assert.equal(d.metrics.length, 4);
  assert.equal(d.questions.length, 10);
  assert.equal(d.metrics[2].v, "62.6");
  assert.throws(
    () => build({ ...input, pdf: { name: "另一家企业" } }),
    /无法核对/,
  );
  assert.throws(() => validateLink("https://example.com"), /链接/);
  input.tabs[1].fields[4][0] = "资产金额（去年年报）";
  input.tabs[2].fields[2][1] = "--";
  const r = build(input);
  assert.deepEqual(r.placeholders, [
    "发票信息 · 近12个月开票金额(元)",
    "纳税信息 · 2026 · 12月",
    "发票信息 · 2026 · 12月",
  ]);
  assert(!r.charts.find((x) => x.title === "年报资产构成"));
  assert(!r.metrics.some((m) => m.label.includes("近 12")));
  const p = parsePages([
    "企查查\n企业名称：样例有限公司\n统一社会信用代码 913456789012345678",
    "行政处罚\n暂无记录",
  ]);
  assert.equal(p.extracts[0].page, 2);
  assert.equal(p.name, "样例有限公司");
});
test("虚构静态页面的 4 栏目提取", async () => {
  const b = await launch();
  try {
    const page = await b.newPage();
    let { tabs } = sample();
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
    await page.setContent(html);
    const data = await collect(page, () => {});
    assert.deepEqual(data, tabs);
  } finally {
    await b.close();
  }
});
test("v2 报告的依据、重复客户和资料缺口", () => {
  const vm = require("node:vm"),
    fs = require("node:fs"),
    path = require("node:path");
  const render = vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, "../original-report.js"), "utf8") +
      "\nrenderReport",
  );
  const input = sample();
  const normal = render(build(input));
  for (const phrase of [
    "股权与治理",
    "优先核实",
    "62.6",
    "37.4",
    "未包含企查查报告",
    "2025 年",
    "近 3 个月",
    "原始依据",
  ])
    assert(normal.includes(phrase), phrase);
  input.tabs[3].tables[1][2][1] = input.tabs[3].tables[1][1][1];
  input.tabs[1].fields[4][0] = "资产金额（去年年报）";
  const changed = render(build(input));
  assert(changed.includes("同名记录"));
  assert(!changed.includes("前三大客户贡献"));
  assert(!changed.includes("推算负债约"));
  const sparse = render(
    build({ pdf: { name: "<虚构>", namePage: 2, extracts: [], count: 2 } }),
  );
  assert(!sparse.includes("<虚构>"));
  assert(sparse.includes("未包含水母报告数据"));
  assert(!/undefined|NaN|Infinity/.test(sparse));
});
test("跨页长记录和表外同名客户", () => {
  const d = parsePages([
    "企查查\n企业名称：青穗仪器制造有限公司",
    "目录\n行政处罚……2",
    "行政处罚（0）\n经营异常（5）\n第1项\n第2项\n第3项\n第4项",
    "第5项跨页",
  ]);
  assert(d.extracts.some((e) => e.page === 3 && e.text.includes("第4项")));
  assert(d.extracts.some((e) => e.page === 4 && e.text.includes("第5项跨页")));
  const input = sample(),
    t = input.tabs[3].tables[1];
  t[4][1] = t[1][1];
  const result = build(input);
  assert(!result.metrics.some((m) => m.label === "前三大客户占比"));
  assert(result.gaps.some((x) => x.includes("同名")));
});
