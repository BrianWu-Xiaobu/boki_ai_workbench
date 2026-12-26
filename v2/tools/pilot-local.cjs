// Use the model tested by the local operator. No browser gets the key.
const path = require("node:path"),
  fs = require("node:fs");
const dir = path.resolve(__dirname, "../private");
const { settings, deepseek: config } = require("../cloud/ai.cjs");
const { createPilot } = require("../cloud/server.cjs");
const ai = settings({
  MODEL_BASE_URL: config.base,
  MODEL_NAME: config.model,
  MODEL_KEY_FILE: path.join(dir, "deepseek.key"),
});
createPilot({ ai, dir, origin: "http://127.0.0.1:4187" }).listen(
  4187,
  "127.0.0.1",
  () => console.log("http://127.0.0.1:4187/"),
);
