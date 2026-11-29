import test from "node:test";
import assert from "node:assert/strict";

import {
  evidenceTarget, initialStatuses, markForKey, nextIndex, statusAfterAction, statusFor,
  tabTarget,
} from "../ui-state.js";

test("a fresh night is New even after another night was closed", () => {
  const statuses = initialStatuses([1, 2]);
  assert.equal(statusFor(statuses, 1), "new");
  assert.equal(statusFor(statuses, 2), "new");

  statuses["1"] = "closed";
  assert.equal(statusFor(statuses, 1), "closed");
  assert.equal(statusFor(statuses, 2), "new", "Night 1 must not leak into Night 2");
  assert.equal(statusFor({}, 2), "new", "an absent status is always New");
});

test("a decision maps to exactly one queue status", () => {
  assert.equal(statusAfterAction("close_benign"), "closed");
  assert.equal(statusAfterAction("escalate"), "escalated");
  assert.equal(statusAfterAction("need_more_data"), "needs_data");
  assert.equal(statusAfterAction("unknown"), "new");
});

test("the night list wraps with the arrow keys", () => {
  assert.equal(nextIndex(0, "ArrowDown", 2), 1);
  assert.equal(nextIndex(1, "ArrowDown", 2), 0);
  assert.equal(nextIndex(0, "ArrowUp", 2), 1);
  assert.equal(nextIndex(1, "ArrowUp", 2), 0);
  assert.equal(nextIndex(1, "Enter", 2), 1);
});

test("the evidence cursor moves with j/k and clamps at either end", () => {
  assert.equal(evidenceTarget(0, "j", 3), 1);
  assert.equal(evidenceTarget(1, "k", 3), 0);
  assert.equal(evidenceTarget(0, "k", 3), 0);
  assert.equal(evidenceTarget(2, "j", 3), 2);
  assert.equal(evidenceTarget(1, "Home", 3), 0);
  assert.equal(evidenceTarget(1, "End", 3), 2);
});

test("tabs wrap left and right and support Home and End", () => {
  assert.equal(tabTarget(0, "ArrowRight", 3), 1);
  assert.equal(tabTarget(2, "ArrowRight", 3), 0);
  assert.equal(tabTarget(0, "ArrowLeft", 3), 2);
  assert.equal(tabTarget(1, "Home", 3), 0);
  assert.equal(tabTarget(1, "End", 3), 2);
});

test("a and n mark the selected evidence row, other keys do not", () => {
  assert.equal(markForKey("a"), "attack");
  assert.equal(markForKey("A"), "attack");
  assert.equal(markForKey("n"), "normal");
  assert.equal(markForKey("N"), "normal");
  assert.equal(markForKey("j"), null);
  assert.equal(markForKey("Enter"), null);
});
