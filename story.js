// Pure story helpers: shape validation and the outcome key for a scored run.
export const OUTCOMES = ["allCorrect", "missedAttack", "falsePositive"];
export const LOCALES = ["en", "pt"];

const text = (value) => typeof value === "string" && value.trim().length > 0;

export function validateStory(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("errStory");
  for (const key of ["id", "company", "supervisor", "sysadmin"]) {
    if (!text(data[key])) throw new Error("errStoryFields");
  }
  if (!Number.isInteger(data.chapter) || data.chapter < 1) throw new Error("errStoryFields");

  for (const lang of LOCALES) {
    const locale = data[lang];
    if (!locale || typeof locale !== "object" || Array.isArray(locale)) {
      throw new Error("errStoryLocale");
    }
    if (!text(locale.title) || !text(locale.sysadmin)) throw new Error("errStoryLocale");
    if (!Array.isArray(locale.briefing) || locale.briefing.length < 3 || locale.briefing.length > 4) {
      throw new Error("errStoryBriefing");
    }
    for (const line of locale.briefing) {
      if (!text(line)) throw new Error("errStoryBriefing");
    }
    if (!locale.outcomes || typeof locale.outcomes !== "object") {
      throw new Error("errStoryOutcome");
    }
    for (const key of OUTCOMES) {
      if (!text(locale.outcomes[key])) throw new Error("errStoryOutcome");
    }
  }
  return data;
}

/** Pick the line a supervisor would say after this score. */
export function storyOutcome(result) {
  const missed = result.attackTotal - result.attacksCaught;
  if (missed === 0 && result.falsePositives === 0) return "allCorrect";
  if (missed > 0) return "missedAttack";
  return "falsePositive";
}
