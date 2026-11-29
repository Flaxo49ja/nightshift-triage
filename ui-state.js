// Pure console state. No DOM, no clock, no storage: same inputs, same next state.

export const TICKET_STATUS = {
  new: "new",
  closed: "closed",
  escalated: "escalated",
  needs_data: "needs_data",
};

/** Every night starts New. The key is the level, not the currently open ticket. */
export function initialStatuses(levels) {
  return Object.fromEntries(levels.map((level) => [String(level), TICKET_STATUS.new]));
}

/** A status belongs to one night; an unseen night can never inherit another's. */
export function statusFor(statuses, level) {
  return statuses?.[String(level)] ?? TICKET_STATUS.new;
}

export function statusAfterAction(action) {
  if (action === "close_benign") return TICKET_STATUS.closed;
  if (action === "escalate") return TICKET_STATUS.escalated;
  if (action === "need_more_data") return TICKET_STATUS.needs_data;
  return TICKET_STATUS.new;
}

/** Wrap a list selection with the arrow keys. */
export function nextIndex(index, key, length) {
  if (!length) return 0;
  if (key === "ArrowDown") return (index + 1) % length;
  if (key === "ArrowUp") return (index - 1 + length) % length;
  return index;
}

/** Move the evidence cursor without wrapping past the first or last line. */
export function evidenceTarget(index, key, length) {
  if (!length) return 0;
  if (key === "j" || key === "ArrowDown") return Math.min(index + 1, length - 1);
  if (key === "k" || key === "ArrowUp") return Math.max(index - 1, 0);
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return index;
}

/** Move between the three work tabs with the arrow keys. */
export function tabTarget(index, key, count) {
  if (!count) return 0;
  if (key === "ArrowRight") return (index + 1) % count;
  if (key === "ArrowLeft") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return index;
}

/** a = Attack, n = Normal. Every other key leaves the mark alone. */
export function markForKey(key) {
  const value = String(key).toLowerCase();
  if (value === "a") return "attack";
  if (value === "n") return "normal";
  return null;
}
