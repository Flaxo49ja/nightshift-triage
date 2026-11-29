import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));

test("the nights manifest lists the scenarios that exist, in order", () => {
  const manifest = read("scenarios/nights.json");
  assert.ok(Array.isArray(manifest.nights));
  assert.deepEqual(manifest.nights, [1, 2]);

  for (const level of manifest.nights) {
    const scenario = read(`scenarios/level-${level}.json`);
    assert.equal(typeof scenario.ticket.title, "string");
    assert.ok(scenario.ticket.title.trim().length > 0);
  }
});
