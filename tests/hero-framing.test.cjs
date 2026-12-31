const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const origin = "https://example.supabase.co";
const api = {};
const { outputText } = ts.transpileModule(fs.readFileSync("shared/hero-framing.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
new Function("exports", "process", outputText)(api, { env: { NEXT_PUBLIC_SUPABASE_URL: origin } });
const { encodeHero, decodeHero, defaults, cropAt } = api;
const image = "/assets/hero-careers-airport.webp";
const mobile = origin + "/storage/v1/object/public/job-media/hero/12345678-1234-1234-1234-123456789abc.webp";

test("saved settings preserve the image and isolate portrait and custom crops", () => {
  const framing = { ...defaults, mobile, portrait: { x: 25, y: 60, zoom: 1 },
    overrides: { 1: { x: 90, y: 20, zoom: 2 } } };
  const saved = encodeHero(image, JSON.stringify(framing));
  const slide = decodeHero(saved);
  assert.deepEqual(slide, { url: image, framing });
  assert.deepEqual(cropAt(slide.framing, 1), framing.overrides[1]);
  for (const i of [0, 2]) assert.deepEqual(cropAt(slide.framing, i), framing.portrait);
  for (const i of [3, 4, 5, 6]) assert.deepEqual(cropAt(slide.framing, i), framing.focus);
});

test("legacy, motion and damaged settings fall back to the original asset", () => {
  for (const url of [image, "https://example.org/banner.mp4", "/example.gif"]) {
    assert.equal(encodeHero(url, ""), url);
    assert.equal(decodeHero(url).url, url);
    assert.deepEqual(decodeHero(url + "#frame-v1=%"), { url, framing: undefined });
  }
});

test("rejects invalid portrait paths and unsafe zoom values", () => {
  for (const bad of [{ mobile: mobile + "?extra" }, { mobile: "https://example.org/image.webp" },
    { focus: { x: 50, y: 50, zoom: 0 } }]) {
    assert.throws(() => encodeHero(image, JSON.stringify({ ...defaults, ...bad })));
  }
});
