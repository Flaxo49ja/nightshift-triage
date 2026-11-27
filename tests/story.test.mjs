import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OUTCOMES, validateStory, storyOutcome } from "../story.js";

const source = JSON.parse(readFileSync(new URL("../story/chapter-1.json", import.meta.url), "utf8"));

test("chapter one has both locales and a valid shape", () => {
  assert.equal(validateStory(source), source);
  for (const lang of ["en", "pt"]) {
    assert.ok(source[lang].briefing.length >= 3 && source[lang].briefing.length <= 4);
    assert.deepEqual(Object.keys(source[lang].outcomes).sort(), [...OUTCOMES].sort());
  }
  assert.equal(source.company, "Tallow Lane Cold Storage");
  assert.equal(source.supervisor, "Mara Voss");
  assert.equal(source.sysadmin, "Ivo Petrov");
});

test("a missing locale or outcome line is rejected", () => {
  const noPortuguese = structuredClone(source);
  delete noPortuguese.pt;
  assert.throws(() => validateStory(noPortuguese), /errStoryLocale/);

  const noOutcome = structuredClone(source);
  delete noOutcome.en.outcomes.missedAttack;
  assert.throws(() => validateStory(noOutcome), /errStoryOutcome/);

  const shortBriefing = structuredClone(source);
  shortBriefing.pt.briefing = shortBriefing.pt.briefing.slice(0, 2);
  assert.throws(() => validateStory(shortBriefing), /errStoryBriefing/);
});

test("the outcome follows the score without duplicating scoring rules", () => {
  assert.equal(storyOutcome({ attackTotal: 3, attacksCaught: 3, falsePositives: 0 }), "allCorrect");
  assert.equal(storyOutcome({ attackTotal: 3, attacksCaught: 2, falsePositives: 0 }), "missedAttack");
  assert.equal(storyOutcome({ attackTotal: 3, attacksCaught: 2, falsePositives: 2 }), "missedAttack");
  assert.equal(storyOutcome({ attackTotal: 3, attacksCaught: 3, falsePositives: 1 }), "falsePositive");
  assert.equal(storyOutcome({ attackTotal: 0, attacksCaught: 0, falsePositives: 0 }), "allCorrect");
});
