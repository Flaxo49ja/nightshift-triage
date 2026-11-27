import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import {
  GAME_TECHNIQUES, LABELS, NOTE_WORDS, TICKET_ACTIONS, assessTicket, effectPlan, escalationCheck,
  expectedTechnique, noteChecklist, percent, score, techniqueCheck, ticketOf,
  ticketVerdict, validateTicket,
} from "../scoring.js";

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

const ticketScenario = {
  lang: "en",
  teach: {
    title: "The 08:04 reload",
    techniques: [{ technique: "T1053.006", name: "User timer" }],
  },
  ticket: {
    title: "Repeated reload on ws-01",
    severity: "high",
    reported_by: "Mara Voss",
    customer_story: "The console reloaded twice during the morning handover.",
    expected_action: "escalate",
  },
  events: [
    { id: "a1", label: "attack_evidence", ts: "2026-11-26T08:04:14.000000Z",
      unit: "backup-sync.timer", message: "Started backup-sync.timer." },
    { id: "b1", label: "benign", ts: "2026-11-26T08:04:19.000000Z",
      unit: "user@1000.service", message: "Started backup sync." },
  ],
  truth: [{ technique: "T1053.006", event_ids: ["a1"] }],
};

test("a missing ticket falls back to the teach title at medium severity", () => {
  assert.deepEqual(ticketOf({ teach: { title: "Quiet night" } }), {
    title: "Quiet night",
    severity: "medium",
    reported_by: "",
    customer_story: "",
    expected_action: null,
  });
  assert.equal(ticketOf(ticketScenario).title, "Repeated reload on ws-01");
});

test("a present ticket must have every field and a known action", () => {
  assert.equal(validateTicket(ticketScenario.ticket), ticketScenario.ticket);
  for (const field of ["title", "severity", "reported_by", "customer_story", "expected_action"]) {
    const broken = { ...ticketScenario.ticket, [field]: "" };
    assert.throws(() => validateTicket(broken), /errTicketField/);
  }
  assert.throws(() => validateTicket({ ...ticketScenario.ticket, expected_action: "ignore" }),
                /errTicketAction/);
  assert.deepEqual(TICKET_ACTIONS, ["close_benign", "escalate", "need_more_data"]);
});

test("the technique follows the evidence, or Nothing visible when there is none", () => {
  assert.equal(expectedTechnique(ticketScenario), "T1053.006");
  assert.deepEqual(techniqueCheck(ticketScenario, "T1053.006"), {
    expected: "T1053.006", selected: "T1053.006", correct: true,
  });
  assert.equal(techniqueCheck(ticketScenario, "nothing").correct, false);

  const quiet = { ...ticketScenario, events: [ticketScenario.events[1]],
                  truth: [{ technique: "T1543.002", event_ids: [] }] };
  assert.equal(expectedTechnique(quiet), "nothing");
  assert.equal(techniqueCheck(quiet, "nothing").correct, true);
});

test("escalation is checked against the ticket's expected action", () => {
  assert.deepEqual(escalationCheck(ticketScenario.ticket, "escalate"), {
    expected: "escalate", correct: true,
  });
  assert.equal(escalationCheck(ticketScenario.ticket, "close_benign").correct, false);
  assert.deepEqual(escalationCheck({}, "escalate"), { expected: null, correct: null });
});

test("the note checklist needs a unit or time, a reason and a next step", () => {
  const en = noteChecklist("backup-sync.timer fired at 08:04:14 because a user timer was armed; escalate to the on-call analyst",
                           ticketScenario.events, "en");
  assert.deepEqual(en, { mentionsEvidence: true, hasReason: true, hasNextStep: true, complete: true });

  const unitOnly = noteChecklist("backup-sync.timer looks odd", ticketScenario.events, "en");
  assert.equal(unitOnly.mentionsEvidence, true);
  assert.equal(unitOnly.hasReason, false);
  assert.equal(unitOnly.hasNextStep, false);
  assert.equal(unitOnly.complete, false);

  const pt = noteChecklist("o temporizador backup-sync.timer às 08:04:14 indica persistência; isolar a máquina",
                           ticketScenario.events, "pt");
  assert.equal(pt.complete, true);
  assert.ok(NOTE_WORDS.pt.reason.includes("indica"));
});

test("the ticket verdict names what the marks got right and wrong", () => {
  const perfect = score(ticketScenario.events, { a1: true, b1: false });
  assert.equal(ticketVerdict(perfect).label, "correct");
  const noisy = score(ticketScenario.events, { a1: true, b1: true });
  assert.equal(ticketVerdict(noisy).label, "noisy");
  const missed = score(ticketScenario.events, { b1: false });
  assert.equal(ticketVerdict(missed).label, "missed");
  const quiet = { ...ticketScenario, events: [ticketScenario.events[1]], truth: [] };
  assert.equal(ticketVerdict(score(quiet.events, {})).label, "nothing_visible");
});

test("one assessment combines marks, technique, escalation and note", () => {
  const result = assessTicket(ticketScenario, {}, "T1053.006",
    "backup-sync.timer at 08:04:14 because it was armed; escalate", "escalate");
  assert.equal(result.verdict.label, "missed");
  assert.equal(result.technique.correct, true);
  assert.equal(result.escalation.correct, true);
  assert.equal(result.note.complete, true);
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


test("the game declares every technique in one fixed order", () => {
  assert.deepEqual(GAME_TECHNIQUES.map((entry) => entry.technique),
                   ["T1548.003", "T1053.006", "T1543.002", "T1105", "T1046"]);
  assert.ok(GAME_TECHNIQUES.every((entry) => entry.name));
});
