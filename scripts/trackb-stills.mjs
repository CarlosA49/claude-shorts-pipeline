// usage: node scripts/trackb-stills.mjs <outPrefix> <frame,frame,...> [scale] [comp]  (TrackB stills; bundles with a trimmed public/ so it is fast)
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5", comp = "TrackB30"] = process.argv.slice(2);
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const lite = path.resolve(process.env.REMOTION_TMP || "out", "trackb-public");
fs.mkdirSync(lite, { recursive: true });
fs.cpSync(path.resolve("public/trackb-proto1"), path.join(lite, "trackb-proto1"), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: lite });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
fs.mkdirSync(path.dirname(prefix), { recursive: true });
const list = frames === "all" ? Array.from({ length: composition.durationInFrames }, (_, i) => i) : frames.split(",").map(Number);
for (const f of list) {
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${String(f).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
}
console.log("done", list.length);
