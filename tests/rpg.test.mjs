import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { assessTicket } from "../scoring.js";
import {
  applyNight, emptyProfile, rankFor, skillLevels, xpFromAssessment,
} from "../rpg.js";
import { clear as clearProfile, get as getProfile, set as setProfile } from "../profile-store.js";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const level1 = read("../scenarios/level-1.json");
const level2 = read("../scenarios/level-2.json");

function marksFor(scenario, allNormal = false) {
  if (allNormal) return Object.fromEntries(scenario.events.map((event) => [event.id, false]));
  return Object.fromEntries(scenario.events.map((event) => [
    event.id,
    event.label === "attack_evidence",
  ]));
}

function level1Assessment(note = "backup-sync.timer at 14:05:40 because a user timer was armed; escalate to on-call") {
  return assessTicket(level1, marksFor(level1), "T1053.006", note, "escalate");
}

function blindSpotAssessment({ technique = "nothing", action = "need_more_data" } = {}) {
  return assessTicket(
    level2,
    marksFor(level2, true),
    technique,
    "user@1000.service at 13:46:31 is unexplained because nothing names the writer; review auditd",
    action,
  );
}

test("a perfect run earns every core part and no blind-spot bonus", () => {
  const xp = xpFromAssessment(level1Assessment());
  assert.equal(xp.total, 90);
  assert.deepEqual(xp.breakdown.map((line) => line.part),
                   ["evidence", "technique", "note", "escalation", "blindSpot"]);
  assert.deepEqual(xp.breakdown.map((line) => line.points), [30, 20, 25, 15, 0]);
  assert.ok(xp.breakdown.every((line) => line.points >= 0));
});

test("nothing marked and no note earns no XP", () => {
  const assessment = assessTicket(level1, {}, "", "", "close_benign");
  const xp = xpFromAssessment(assessment);
  assert.equal(xp.total, 0);
  assert.ok(xp.breakdown.every((line) => line.points === 0));
});

test("over-escalation is a negative line, not just a missing award", () => {
  const assessment = blindSpotAssessment({ action: "escalate" });
  const xp = xpFromAssessment(assessment);
  const escalation = xp.breakdown.find((line) => line.part === "escalation");
  assert.equal(escalation.points, -10);
  assert.equal(escalation.penalty, true);
  assert.equal(xp.total, 65);
  assert.equal(xp.breakdown.find((line) => line.part === "blindSpot").points, 0);
});

test("a replay gives no extra XP and leaves skills alone", () => {
  const first = level1Assessment("backup-sync.timer because a user timer was armed");
  const firstProfile = applyNight(emptyProfile(), "1", first);
  assert.equal(firstProfile.xp, 82);

  const skillsBefore = { ...firstProfile.skills };
  const replay = applyNight(firstProfile, "1", first);
  assert.equal(replay.xp, 82);
  assert.equal(replay.lastNight.gain, 0);
  assert.deepEqual(replay.skills, skillsBefore);
});

test("a better replay gives only the difference", () => {
  const first = level1Assessment("backup-sync.timer because a user timer was armed");
  const better = level1Assessment();
  const afterFirst = applyNight(emptyProfile(), "1", first);
  const afterBetter = applyNight(afterFirst, "1", better);
  assert.equal(afterFirst.xp, 82);
  assert.equal(afterBetter.xp, 90);
  assert.equal(afterBetter.lastNight.gain, 8);
});

test("rank boundaries are inclusive lower bounds", () => {
  assert.equal(rankFor(0).id, "trainee");
  assert.equal(rankFor(49).id, "trainee");
  assert.equal(rankFor(50).id, "analyst1");
  assert.equal(rankFor(119).id, "analyst1");
  assert.equal(rankFor(120).id, "analyst2");
  assert.equal(rankFor(199).id, "analyst2");
  assert.equal(rankFor(200).id, "senior");
  assert.equal(rankFor(-10).id, "trainee");
});

test("skill levels expose all five skills and progress within the current level", () => {
  const empty = skillLevels(emptyProfile());
  assert.deepEqual(Object.keys(empty),
                   ["logReading", "techniqueId", "noteWriting", "escalation", "blindSpots"]);
  assert.equal(empty.logReading.level, 1);
  assert.equal(empty.logReading.xp, 0);

  const blind = applyNight(emptyProfile(), "2", blindSpotAssessment());
  const levels = skillLevels(blind);
  assert.equal(blind.xp, 100);
  assert.equal(levels.blindSpots.xp, 10);
  assert.equal(levels.blindSpots.level, 2);
  assert.equal(levels.logReading.level, 2);
});

test("a blind-spot night credits Blind spots only for Nothing visible plus Need more data", () => {
  const correct = xpFromAssessment(blindSpotAssessment());
  assert.equal(correct.total, 100);
  assert.equal(correct.breakdown.find((line) => line.part === "blindSpot").points, 10);

  const wrongTechnique = xpFromAssessment(blindSpotAssessment({ technique: "T1543.002" }));
  assert.equal(wrongTechnique.breakdown.find((line) => line.part === "blindSpot").points, 0);

  const wrongAction = xpFromAssessment(blindSpotAssessment({ action: "escalate" }));
  assert.equal(wrongAction.breakdown.find((line) => line.part === "blindSpot").points, 0);
});

test("the profile store is explicitly in memory and can be cleared", () => {
  clearProfile();
  assert.equal(getProfile(), null);
  const profile = emptyProfile();
  setProfile(profile);
  assert.equal(getProfile(), profile);
  clearProfile();
  assert.equal(getProfile(), null);
});
