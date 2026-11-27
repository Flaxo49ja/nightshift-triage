import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { GAME_TECHNIQUES, validateTicket } from "../scoring.js";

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
  assert.equal(validateTicket(level.ticket).expected_action, "need_more_data");
  const blind = level.teach.techniques.find((entry) => entry.technique === "T1543.002");
  assert.ok(blind);
  assert.equal(blind.blind_spot, true);
  assert.equal(blind.rule_id, null);
});


const BACKGROUND = new Set([
  "network manager script dispatcher service",
  "user preferences database",
  "system suspend",
  "sleep",
  "suspend",
  "backup sync",
  "backup-sync",
]);

function descriptionOf(message) {
  const text = message.trim().replace(/\.+$/, "");
  const prefixes = ["starting ", "started ", "stopping ", "stopped ",
                    "finished ", "failed to start ", "failed to stop "];
  const lower = text.toLowerCase();
  for (const prefix of prefixes) {
    if (!lower.startsWith(prefix)) continue;
    let description = text.slice(prefix.length).trim().replace(/\.+$/, "");
    if (description.toLowerCase().startsWith("target ")) description = description.slice(7);
    return description.toLowerCase().replace(/\.(service|timer|scope|target)$/, "");
  }
  if (text.includes(":")) {
    return text.split(":", 1)[0].trim().toLowerCase().replace(/\.(service|timer|scope|target)$/, "");
  }
  return null;
}

test("both levels keep every technique and a fixed background vocabulary", () => {
  const game = new Set(GAME_TECHNIQUES.map((entry) => entry.technique));
  for (const name of ["level-1", "level-2"]) {
    const level = read(name);
    for (const entry of level.teach.techniques) assert.ok(game.has(entry.technique), `${name} ${entry.technique}`);
    for (const event of level.events) {
      assert.match(event.ts, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/);
      if (event.label !== "benign" || !event.source.startsWith("systemd")) continue;
      const description = descriptionOf(event.message);
      if (description) assert.ok(BACKGROUND.has(description), `${name}: ${event.message}`);
    }
  }
});
