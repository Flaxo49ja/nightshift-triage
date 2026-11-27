import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

const headersFile = new URL("../_headers", import.meta.url);
const htmlFile = new URL("../index.html", import.meta.url);

function headers() {
  const text = readFileSync(headersFile, "utf8");
  const map = new Map();
  for (const line of text.split("\n")) {
    const match = line.match(/^\s+([A-Za-z-]+):\s*(.+)$/);
    if (match) map.set(match[1].toLowerCase(), match[2].trim());
  }
  return { text, map };
}

function metaCsp() {
  const html = readFileSync(htmlFile, "utf8");
  const match = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
  assert.ok(match, "index.html must keep a CSP meta tag");
  return match[1];
}

test("_headers carries the six security headers", () => {
  const { text, map } = headers();
  assert.match(text, /^\/\*/m);
  for (const name of ["content-security-policy", "strict-transport-security",
                      "x-content-type-options", "x-frame-options",
                      "referrer-policy", "permissions-policy"]) {
    assert.ok(map.has(name), `missing ${name}`);
    assert.ok(map.get(name).length > 0, `empty ${name}`);
  }
});

test("the header CSP is the meta CSP plus frame-ancestors", () => {
  const { map } = headers();
  const csp = map.get("content-security-policy").split(";").map((part) => part.trim());
  const meta = metaCsp().split(";").map((part) => part.trim());
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.deepEqual(csp.filter((part) => !part.startsWith("frame-ancestors")), meta);
});
