// Pure scoring. No DOM, no clock, no storage: same marks in, same numbers out.

export const LABELS = ["attack_evidence", "side_effect", "benign"];

/**
 * Score one level.
 *
 * @param {Array<{id: string, label: string}>} events labelled scenario events
 * @param {Record<string, boolean>} marks true = Attack, false = Normal,
 *        absent = unmarked
 * @returns {{
 *   rows: Array<{id: string, truth: string, marked: string,
 *                countsToward: string[], note: string|null}>,
 *   attackTotal: number, attacksCaught: number, attackMarks: number,
 *   falsePositives: number, recall: number|null, precision: number|null
 * }}
 */
export function score(events, marks) {
  const rows = [];
  let attackTotal = 0;
  let attacksCaught = 0;
  let attackMarks = 0;
  let falsePositives = 0;

  for (const event of events) {
    const truth = event.label;
    const mark = marks[event.id];
    const marked = mark === true ? "attack" : mark === false ? "normal" : "unmarked";
    const countsToward = [];
    let note = null;

    if (truth === "attack_evidence") {
      attackTotal += 1;
      if (mark === true) {
        attacksCaught += 1;
        attackMarks += 1;
        countsToward.push("recall", "precision");
      } else {
        // Unmarked and Normal both count as missed, not as a false positive.
        countsToward.push("recall");
        note = "missed";
      }
    } else if (truth === "benign") {
      if (mark === true) {
        attackMarks += 1;
        falsePositives += 1;
        countsToward.push("precision");
        note = "false_positive";
      } else {
        note = "correct_rejection";
      }
    } else if (truth === "side_effect") {
      // Neutral by definition: the injector's own reload. Never scored.
      note = "injector_reload";
    }

    rows.push({ id: event.id, truth, marked, countsToward, note });
  }

  return {
    rows,
    attackTotal,
    attacksCaught,
    attackMarks,
    falsePositives,
    recall: attackTotal ? attacksCaught / attackTotal : null,
    precision: attackMarks ? attacksCaught / attackMarks : null,
  };
}

/** The visual feedback each scored row earns. */
export const EFFECTS = ["hit", "poof", "breach", "confetti"];

/**
 * Choose the feedback animation purely from a score() result.
 *
 * A perfect run is one confetti burst. Otherwise every row that counted gets
 * an effect: a caught attack flashes, a false positive poofs, and a missed
 * attack breaches. Correct rejections and injector reloads are left out
 * because they did not count toward the score.
 *
 * @param {ReturnType<typeof score>} result
 * @returns {{kind: "confetti", items: []} | {kind: "rows", items: Array<{id: string, effect: string}>}}
 */
export function effectPlan(result) {
  const perfect = result.attackTotal > 0
    && result.attacksCaught === result.attackTotal
    && result.falsePositives === 0;
  if (perfect) return { kind: "confetti", items: [] };

  const items = [];
  for (const row of result.rows) {
    if (!row.countsToward.length) continue;
    if (row.truth === "attack_evidence") {
      items.push({ id: row.id, effect: row.marked === "attack" ? "hit" : "breach" });
    } else if (row.truth === "benign" && row.marked === "attack") {
      items.push({ id: row.id, effect: "poof" });
    }
  }
  return { kind: "rows", items };
}

/** Every technique this game asks about, in the order the page lists them. */
export const GAME_TECHNIQUES = [
  { technique: "T1548.003", name: "Sudo privilege enumeration" },
  { technique: "T1053.006", name: "Systemd timers" },
  { technique: "T1543.002", name: "User service persistence" },
  { technique: "T1105", name: "Ingress tool transfer" },
  { technique: "T1046", name: "Network service discovery" },
];

/** The three decisions a ticket can receive. */
export const TICKET_ACTIONS = ["close_benign", "escalate", "need_more_data"];

/** Reason and next-step cues, kept as data so the check stays bilingual. */
export const NOTE_WORDS = {
  en: {
    reason: ["because", "since", "indicates", "suggests", "consistent", "suspicious",
             "likely", "evidence", "appears", "looks like", "explains"],
    next: ["escalate", "isolate", "contain", "investigate", "collect", "review",
           "disable", "notify", "check", "verify", "monitor", "block", "remove",
           "close"],
  },
  pt: {
    reason: ["porque", "uma vez que", "indica", "sugere", "consistente", "suspeito",
             "provavelmente", "evidência", "parece", "explica"],
    next: ["escalar", "isolar", "conter", "investigar", "recolher", "rever",
           "desativar", "notificar", "verificar", "monitorizar", "bloquear", "remover",
           "fechar"],
  },
};

/**
 * The ticket a scenario presents, with the documented fallback.
 * An absent ticket is still a ticket: the exercise needs a title and severity.
 */
export function ticketOf(scenario) {
  if (scenario.ticket) return scenario.ticket;
  return {
    title: scenario.teach?.title ?? "",
    severity: "medium",
    reported_by: "",
    customer_story: "",
    expected_action: null,
  };
}

/** Validate a present ticket. Missing tickets are handled by ticketOf(). */
export function validateTicket(ticket) {
  if (!ticket || typeof ticket !== "object" || Array.isArray(ticket)) {
    throw new Error("errTicket");
  }
  for (const field of ["title", "severity", "reported_by", "customer_story", "expected_action"]) {
    if (typeof ticket[field] !== "string" || !ticket[field].trim()) {
      throw new Error("errTicketField");
    }
  }
  if (!TICKET_ACTIONS.includes(ticket.expected_action)) {
    throw new Error("errTicketAction");
  }
  return ticket;
}

/** The technique visible in the attack evidence; silence means "nothing". */
export function expectedTechnique(scenario) {
  const owned = (scenario.truth ?? []).find((record) => (record.event_ids ?? []).length);
  if (owned) return owned.technique;
  const visible = (scenario.events ?? []).some((event) => event.label === "attack_evidence");
  return visible ? (scenario.truth?.[0]?.technique ?? "nothing") : "nothing";
}

export function techniqueCheck(scenario, selected) {
  const expected = expectedTechnique(scenario);
  return { expected, selected: selected || null, correct: selected === expected };
}

export function escalationCheck(ticket, action) {
  const expected = ticket.expected_action ?? null;
  return { expected, correct: expected === null ? null : action === expected };
}

/** What the marks themselves say, in words the ticket result can show. */
export function ticketVerdict(result) {
  if (result.attackTotal === 0) {
    return {
      label: result.attackMarks ? "false_alarm" : "nothing_visible",
      recall: result.recall,
      precision: result.precision,
    };
  }
  if (result.attacksCaught === result.attackTotal && result.falsePositives === 0) {
    return { label: "correct", recall: result.recall, precision: result.precision };
  }
  if (result.attacksCaught === result.attackTotal) {
    return { label: "noisy", recall: result.recall, precision: result.precision };
  }
  if (result.attacksCaught === 0) {
    return { label: "missed", recall: result.recall, precision: result.precision };
  }
  return { label: "partial", recall: result.recall, precision: result.precision };
}

function evidenceEvents(scenario) {
  const attacks = (scenario.events ?? []).filter((event) => event.label === "attack_evidence");
  return attacks.length ? attacks : (scenario.events ?? []);
}

function mentionsEvidence(note, events) {
  const text = note.toLowerCase();
  for (const event of events) {
    const units = [event.unit, ...(event.message ?? "").matchAll(/[\w@.-]+\.(?:timer|service|socket|scope|target)/gi)];
    for (const unit of units) {
      if (unit && text.includes(String(unit).toLowerCase())) return true;
    }
    if (event.ts) {
      const stamp = String(event.ts).slice(11, 19);
      if (stamp && (text.includes(stamp) || text.includes(stamp.slice(0, 5)))) return true;
    }
  }
  return false;
}

function hasWord(note, words) {
  const text = note.toLowerCase();
  return words.some((word) => text.includes(word));
}

/** Checklist for the free-text note: evidence, reason, next step. */
export function noteChecklist(note, events, lang = "en") {
  const words = NOTE_WORDS[lang] ?? NOTE_WORDS.en;
  const mentions = mentionsEvidence(note ?? "", events);
  const reason = hasWord(note ?? "", words.reason);
  const next = hasWord(note ?? "", words.next);
  return {
    mentionsEvidence: mentions,
    hasReason: reason,
    hasNextStep: next,
    complete: mentions && reason && next,
  };
}

/** All four judgements for one ticket, from pure inputs only. */
export function assessTicket(scenario, marks, technique, note, action) {
  const result = score(scenario.events, marks);
  return {
    result,
    verdict: ticketVerdict(result),
    technique: techniqueCheck(scenario, technique),
    escalation: escalationCheck(ticketOf(scenario), action),
    action: action ?? null,
    note: noteChecklist(note, evidenceEvents(scenario), scenario.lang),
  };
}

/** 0.6667 -> "67%", null -> null (the caller chooses the wording). */
export function percent(value) {
  return value === null ? null : `${Math.round(value * 100)}%`;
}
