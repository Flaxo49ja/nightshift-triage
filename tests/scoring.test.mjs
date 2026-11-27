import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { LABELS, effectPlan, percent, score } from "../scoring.js";

const events = [
  { id: "a1", label: "attack_evidence" },
  { id: "a2", label: "attack_evidence" },
  { id: "s1", label: "side_effect" },
  { id: "s2", label: "side_effect" },
  { id: "b1", label: "benign" },
  { id: "b2", label: "benign" },
];

const marks = (entries) => Object.fromEntries(entries);

test("all correct: every attack marked, every normal left normal", () => {
  const result = score(events, marks([
    ["a1", true], ["a2", true], ["b1", false], ["b2", false],
  ]));
  assert.equal(result.attackTotal, 2);
  assert.equal(result.attacksCaught, 2);
  assert.equal(result.attackMarks, 2);
  assert.equal(result.recall, 1);
  assert.equal(result.precision, 1);
  assert.equal(result.falsePositives, 0);
  assert.deepEqual(result.rows.find((row) => row.id === "a1").countsToward,
                   ["recall", "precision"]);
  assert.deepEqual(result.rows.find((row) => row.id === "b1").countsToward, []);
});

test("nothing marked: recall is zero, precision has no attack marks", () => {
  const result = score(events, {});
  assert.equal(result.attackTotal, 2);
  assert.equal(result.attacksCaught, 0);
  assert.equal(result.attackMarks, 0);
  assert.equal(result.recall, 0);
  assert.equal(result.precision, null);
  assert.equal(percent(result.precision), null);
  assert.deepEqual(result.rows.find((row) => row.id === "a1").countsToward, ["recall"]);
  assert.equal(result.rows.find((row) => row.id === "a1").note, "missed");
});

test("everything marked Attack: side effects are still neutral", () => {
  const all = Object.fromEntries(events.map((event) => [event.id, true]));
  const result = score(events, all);
  assert.equal(result.attacksCaught, 2);
  assert.equal(result.attackMarks, 4);          // two attacks and two benign
  assert.equal(result.falsePositives, 2);
  assert.equal(result.recall, 1);
  assert.equal(result.precision, 0.5);          // side effects must not dilute it
  assert.deepEqual(result.rows.find((row) => row.id === "s1").countsToward, []);
  assert.equal(result.rows.find((row) => row.id === "s1").note, "injector_reload");
});

test("a side effect marked Attack never counts for or against precision", () => {
  const result = score(events, marks([
    ["a1", true], ["s1", true], ["b1", true],
  ]));
  assert.equal(result.attackMarks, 2);          // a1 and b1, not s1
  assert.equal(result.attacksCaught, 1);
  assert.equal(result.precision, 0.5);
  assert.equal(result.recall, 0.5);
});

test("an empty attack set has undefined recall rather than a fake zero", () => {
  const quiet = [
    { id: "b1", label: "benign" },
    { id: "s1", label: "side_effect" },
  ];
  const result = score(quiet, {});
  assert.equal(result.attackTotal, 0);
  assert.equal(result.recall, null);
  assert.equal(result.precision, null);
  assert.equal(percent(result.recall), null);

  // An Attack mark with no attacks to find is a false positive: precision 0,
  // not undefined, because there certainly was an attack mark.
  const marked = score(quiet, marks([["b1", true]]));
  assert.equal(marked.recall, null);
  assert.equal(marked.precision, 0);
});

test("a perfect score gets one confetti instead of row effects", () => {
  const result = score(events, marks([
    ["a1", true], ["a2", true], ["b1", false], ["b2", false],
  ]));
  assert.deepEqual(effectPlan(result), { kind: "confetti", items: [] });
});

test("effect plan maps each scored row and leaves neutral rows alone", () => {
  const result = score(events, marks([
    ["a1", true], ["a2", false], ["b1", true], ["s1", true],
  ]));
  assert.deepEqual(effectPlan(result), {
    kind: "rows",
    items: [
      { id: "a1", effect: "hit" },
      { id: "a2", effect: "breach" },
      { id: "b1", effect: "poof" },
    ],
  });
});

test("effect plan has nothing to play when the level has no attacks", () => {
  const quiet = [
    { id: "b1", label: "benign" },
    { id: "s1", label: "side_effect" },
  ];
  assert.deepEqual(effectPlan(score(quiet, {})), { kind: "rows", items: [] });
});

test("percent renders whole percentages and keeps nulls null", () => {
  assert.equal(percent(1), "100%");
  assert.equal(percent(2 / 3), "67%");
  assert.equal(percent(0), "0%");
  assert.equal(percent(null), null);
});

test("only the three documented labels are accepted", () => {
  assert.deepEqual(LABELS, ["attack_evidence", "side_effect", "benign"]);
});

test("the page builds text with textContent and keeps the CSP", () => {
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  assert.doesNotMatch(app, /\.innerHTML|\.outerHTML|insertAdjacentHTML/);
  assert.match(app, /textContent/);

  const effects = readFileSync(new URL("../effects.js", import.meta.url), "utf8");
  assert.doesNotMatch(effects, /\.innerHTML|\.outerHTML|insertAdjacentHTML/);

  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">/);
  assert.doesNotMatch(html, /<script(?![^>]*src=)/);
});
