// Explicit deployment smoke check. Never send a real document or log credentials.
const { settings, analyze } = require("./ai.cjs");
const { launch } = require("../lib/sources.cjs");
(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setContent(
      '<meta charset="utf-8"><p>企查查 企业名称：青穗仪器制造有限公司</p>',
    );
    const bytes = await page.pdf({ format: "A4" });
    const data = await require("../lib/sources.cjs").pdf(
      new File([bytes], "test.pdf"),
    );
    if (!data.name.includes("青穗")) throw Error("PDF");
    console.log("浏览器与中文 PDF 核验通过");
  } finally {
    await browser.close();
  }
  if (process.argv.includes("--model")) {
    const cfg = settings();
    if (!cfg) throw Error("empty key");
    const data = {
      name: "虚构企业",
      charts: [],
      metrics: [{ label: "开票环比", v: "-8", unit: "%" }],
    };
    const out = await analyze(cfg, data, "根据给出的信息，面谈时要核实什么？");
    console.log("模型真实调用及输出结构校验通过，引用数", out.sources.length);
  }
})().catch(() => {
  console.error(
    "核验未通过，请核对浏览器依赖、模型地址、名称、输出格式及授权。",
  );
  process.exitCode = 1;
});
