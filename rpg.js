// Pure RPG rules. No DOM, no clock, no storage: same assessment in, same XP out.
import RULES from "./rpg/rules.json" with { type: "json" };

export { RULES };

const PARTS = Object.fromEntries(RULES.parts.map((part) => [part.id, part]));
const SKILL_IDS = RULES.skills.map((skill) => skill.id);
const LEVEL_XP = [...RULES.skillLevelXp].sort((a, b) => a - b);

function finiteXp(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function evidenceRatio(result) {
  const total = result?.attackTotal ?? 0;
  const marks = result?.attackMarks ?? 0;
  const falsePositives = result?.falsePositives ?? 0;

  if (!total) {
    // A quiet log is a correct read only when nothing was marked.
    return marks === 0 && falsePositives === 0 ? 1 : 0;
  }
  const recall = result?.recall ?? 0;
  const precision = result?.precision ?? 0;
  return Math.max(0, Math.min(1, 0.6 * recall + 0.4 * precision));
}

function choseNothing(technique) {
  return technique?.selected === "nothing"
    || (technique?.selected == null && technique?.correct === true);
}

function isBlindSpot(assessment) {
  return assessment?.technique?.expected === "nothing"
    && choseNothing(assessment.technique)
    && assessment?.escalation?.expected === "need_more_data"
    && assessment?.escalation?.correct === true;
}

function line(part, points, penalty = false) {
  return {
    part: part.id,
    skill: part.skill,
    en: part.en,
    pt: part.pt,
    points,
    max: part.weight,
    penalty,
  };
}

/**
 * Turn one assessment into XP.
 *
 * Evidence is weighted 60% recall and 40% precision. The four other parts are
 * awards; over-escalation is the one penalty and appears as a negative line.
 * Blind spots only count on a quiet night answered with "Nothing visible" and
 * "Need more data".
 */
export function xpFromAssessment(assessment) {
  const noteMet = [
    assessment?.note?.mentionsEvidence,
    assessment?.note?.hasReason,
    assessment?.note?.hasNextStep,
  ].filter(Boolean).length;

  const action = assessment?.action ?? assessment?.escalation?.selected ?? null;
  const escalation = assessment?.escalation ?? {};
  const overEscalated = action === "escalate"
    && escalation.expected
    && escalation.expected !== "escalate";
  const escalationPoints = escalation.correct === true
    ? PARTS.escalation.weight
    : overEscalated ? RULES.overEscalationPenalty : 0;

  const breakdown = [
    line(PARTS.evidence, Math.round(PARTS.evidence.weight * evidenceRatio(assessment?.result))),
    line(PARTS.technique, assessment?.technique?.correct === true ? PARTS.technique.weight : 0),
    line(PARTS.note, Math.round(PARTS.note.weight * (noteMet / 3))),
    line(PARTS.escalation, escalationPoints, overEscalated),
    line(PARTS.blindSpot, isBlindSpot(assessment) ? PARTS.blindSpot.weight : 0),
  ];

  return {
    total: breakdown.reduce((sum, entry) => sum + entry.points, 0),
    breakdown,
  };
}

export function emptyProfile() {
  return {
    xp: 0,
    skills: Object.fromEntries(SKILL_IDS.map((id) => [id, 0])),
    nights: {},
  };
}

function normalizeProfile(profile) {
  const skills = {};
  for (const id of SKILL_IDS) {
    skills[id] = finiteXp(profile?.skills?.[id]);
  }
  return {
    xp: finiteXp(profile?.xp),
    skills,
    nights: profile?.nights && typeof profile.nights === "object" ? profile.nights : {},
  };
}

/**
 * Apply a night's assessment to a new profile. The same or a worse replay is
 * ignored; a better replay adds only the difference. The input profile is not
 * mutated, and the returned profile records the last result for the UI.
 */
export function applyNight(profile, nightId, assessment) {
  const current = normalizeProfile(profile);
  const scored = xpFromAssessment(assessment);
  const key = String(nightId);
  const previous = current.nights[key] ?? { xp: 0, parts: {} };
  const previousXp = finiteXp(previous.xp);
  const bestXp = Math.max(previousXp, scored.total);
  const gain = Math.max(0, scored.total - previousXp);
  const improved = scored.total > previousXp;

  const skills = { ...current.skills };
  let parts = previous.parts ?? {};

  if (improved) {
    parts = {};
    for (const entry of scored.breakdown) {
      const before = previous.parts?.[entry.part]?.points ?? 0;
      if (entry.points > before) {
        skills[entry.skill] = (skills[entry.skill] ?? 0) + (entry.points - before);
      }
      parts[entry.part] = { points: entry.points, max: entry.max };
    }
  }

  const xp = current.xp + gain;
  const rankBefore = rankFor(current.xp);
  const rankAfter = rankFor(xp);

  return {
    xp,
    skills,
    nights: {
      ...current.nights,
      [key]: { xp: bestXp, parts },
    },
    lastNight: {
      nightId: key,
      total: scored.total,
      gain,
      breakdown: scored.breakdown,
      previousBest: previousXp,
      improved,
      rankBefore,
      rankAfter,
      rankUp: rankAfter.id !== rankBefore.id,
    },
  };
}

export function rankFor(xp) {
  const value = finiteXp(xp);
  let index = 0;
  for (let i = 0; i < RULES.ranks.length; i += 1) {
    if (RULES.ranks[i].minXp <= value) index = i;
  }
  const rank = RULES.ranks[index];
  const next = RULES.ranks[index + 1] ?? null;
  return {
    id: rank.id,
    en: rank.en,
    pt: rank.pt,
    minXp: rank.minXp,
    nextXp: next?.minXp ?? null,
  };
}

export function skillLevels(profile) {
  const levels = {};
  for (const id of SKILL_IDS) {
    const xp = finiteXp(profile?.skills?.[id]);
    let level = 1;
    for (let i = 0; i < LEVEL_XP.length; i += 1) {
      if (LEVEL_XP[i] <= xp) level = i + 1;
    }
    const levelStart = LEVEL_XP[level - 1];
    const nextXp = LEVEL_XP[level] ?? null;
    levels[id] = {
      xp,
      level,
      levelStart,
      nextXp,
      toNext: nextXp === null ? null : nextXp - xp,
      progress: nextXp === null ? 1 : xp - levelStart,
      progressMax: nextXp === null ? 1 : nextXp - levelStart,
    };
  }
  return levels;
}
