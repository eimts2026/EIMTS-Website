const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const file = "optimized-12345678-1234-1234-1234-123456789abc.mp4";
const origin = "https://example.supabase.co";
const base = origin + "/storage/v1/object/public/hero-media/hero/";
const { outputText } = ts.transpileModule(fs.readFileSync("src/app/banner/[file]/route.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

function serve(name, range) {
  const api = {};
  const fetch = async (url, options) => {
    assert.equal(url.href, base + file);
    assert.equal(options.cache, "force-cache");
    assert.equal(options.redirect, "error");
    return new Response("0123456789", { headers: { "content-type": "video/mp4" } });
  };
  new Function("exports", "fetch", "process", outputText)(api, fetch, { env: { NEXT_PUBLIC_SUPABASE_URL: origin } });
  return api.GET(new Request("https://example.com/banner/" + name, {
    headers: range ? { range } : {},
  }), { params: Promise.resolve({ file: name }) });
}

test("only optimized banner paths can reach the storage origin", async () => {
  for (const bad of ["../secrets", "x.mp4", file.slice(10), file + ".gif"]) {
    assert.equal((await serve(bad)).status, 404);
  }
  const response = await serve(file);
  assert.match(response.headers.get("cache-control"), /immutable/);
  assert.equal(await response.text(), "0123456789");
});

test("mobile video probes, seeking, suffix ranges and past-end requests", async () => {
  for (const [range, expected] of [["0-1", "01"], ["5-", "56789"], ["-2", "89"], ["8-15", "89"]]) {
    const response = await serve(file, "bytes=" + range);
    assert.equal(response.status, 206);
    assert.equal(response.headers.get("content-length"), String(expected.length));
    assert.equal(await response.text(), expected);
  }
  assert.equal((await serve(file, "bytes=10-")).status, 416);
});
