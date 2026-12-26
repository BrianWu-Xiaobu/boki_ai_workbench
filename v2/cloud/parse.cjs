// A separate process bounds parsing time and keeps the model credential out of Chromium.
const { pdf, water, InputError } = require("../lib/sources.cjs");
const { build } = require("../lib/report.cjs");
process.once("message", async ({ bytes, link }) => {
  let fallback = false;
  const progress = (percent, message) => process.send({ percent, message });
  try {
    const input = { only: !link };
    if (bytes) input.pdf = await pdf(new File([bytes], "input.pdf"), progress);
    if (link) {
      fallback = !!input.pdf;
      input.tabs = await water(link, progress);
      fallback = false;
    }
    progress(90, "核对主体和报告依据");
    const data = build(input);
    if (Buffer.byteLength(JSON.stringify(data)) > 6 * 1024 * 1024)
      throw new InputError("资料提取结果过大，请拆分后再试。");
    process.send({ data }, () => process.disconnect());
  } catch (e) {
    process.send(
      {
        error:
          e instanceof InputError
            ? e.message.replace("本机网络、Chrome 和", "服务网络及")
            : "资料处理失败，请核对文件和链接。",
        fallback,
      },
      () => process.disconnect(),
    );
  }
});
