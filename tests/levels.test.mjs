import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { validateTicket } from "../scoring.js";

const read = (name) => JSON.parse(
  readFileSync(new URL(`../scenarios/${name}.json`, import.meta.url), "utf8"));

test("level 1 is a 20-event ticket with visible attacks", () => {
  const level = read("level-1");
  assert.equal(level.events.length, 20);
  assert.ok(level.events.some((event) => event.label === "attack_evidence"));
  assert.equal(validateTicket(level.ticket).expected_action, "escalate");
});

test("level 2 is a blind-spot night with nothing visible", () => {
  const level = read("level-2");
  assert.equal(level.events.length, 20);
  assert.deepEqual([...new Set(level.events.map((event) => event.label))], ["benign"]);
  assert.deepEqual(level.truth, []);
  assert.equal(validateTicket(level.ticket).expected_action, "close_benign");
  const blind = level.teach.techniques.find((entry) => entry.technique === "T1543.002");
  assert.ok(blind);
  assert.equal(blind.blind_spot, true);
  assert.equal(blind.rule_id, null);
});
