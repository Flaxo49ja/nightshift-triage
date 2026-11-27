// Pure story helpers: shape validation and the outcome key for a scored run.
export const OUTCOMES = ["allCorrect", "missedAttack", "falsePositive", "needMoreData"];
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

/** The UTC clock shown on an event, with the same label in every place. */
export function utcClock(ts) {
  const match = /T(\d{2}:\d{2}:\d{2})/.exec(String(ts));
  return match ? `${match[1]} UTC` : String(ts);
}

/** The moment the story is about: the attack, or the unexplained service. */
export function storyClock(scenario) {
  const events = scenario?.events ?? [];
  const event = events.find((item) => item.label === "attack_evidence")
    ?? events.find((item) => /backup sync/i.test(item.message ?? ""))
    ?? events[0];
  return event ? utcClock(event.ts).replace(" UTC", "") : "";
}

/** Fill the story's {time} token from the scenario clock, never the host clock. */
export function fillStory(text, clock) {
  return String(text).replaceAll("{time}", clock);
}

/** Pick the line a supervisor would say after this score. */
export function storyOutcome(result, expectedAction = null) {
  if (expectedAction === "need_more_data") return "needMoreData";
  const missed = result.attackTotal - result.attacksCaught;
  if (missed === 0 && result.falsePositives === 0) return "allCorrect";
  if (missed > 0) return "missedAttack";
  return "falsePositive";
}
