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

/** 0.6667 -> "67%", null -> null (the caller chooses the wording). */
export function percent(value) {
  return value === null ? null : `${Math.round(value * 100)}%`;
}
