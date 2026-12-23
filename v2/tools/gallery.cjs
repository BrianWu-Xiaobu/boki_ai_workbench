const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const p = await b.newPage({ viewport: { width: 1242, height: 880 } });
  await p.setContent(
    "<style>body{background:#edeef6;margin:18px;display:flex;gap:18px}img{border-radius:18px;box-shadow:0 3px 13px #332c5a1c}</style>" +
      ["inputs", "joined", "joinedPrep"]
        .map(
          (n) =>
            '<img alt="' +
            n +
            '" src="http://127.0.0.1:4173/shots/' +
            n +
            '390.png">',
        )
        .join(""),
  );
  await p.screenshot({ path: "shots/mobile.png" });
  await b.close();
})();
