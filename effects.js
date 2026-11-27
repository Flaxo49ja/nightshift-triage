// Canvas feedback for the result screen. Scoring already happened; this file
// only draws the effects chosen by effectPlan() and never touches the result.
import { createFrame, clearFrame, createFx, composite } from "./vendor/pixelfx/core/index.js";
import * as hitFlash from "./vendor/pixelfx/fx/impacts/hit-flash.js";
import * as poof from "./vendor/pixelfx/fx/spawn/poof.js";
import * as confetti from "./vendor/pixelfx/fx/ui/confetti.js";
import * as glitch from "./vendor/pixelfx/fx/scifi/glitch.js";
import { effectPlan } from "./scoring.js";

const MODULES = { hit: hitFlash, poof, breach: glitch, confetti };
const FRAME_W = 240;
const FRAME_H = 150;
const ORIGIN_X = 120;
const ORIGIN_Y = 132;
// How long each row's effect stays before it is stopped and fades out.
const HOLD = { hit: 0.55, poof: 1.0, breach: 0.9, confetti: 3.4 };
const LABEL_KEY = { hit: "fxHit", poof: "fxPoof", breach: "fxBreach", confetti: "fxConfetti" };

let run = 0;
let raf = 0;
let lastResult = null;
let lastTranslate = null;

function $(id) {
  return document.getElementById(id);
}

function stop() {
  run += 1;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  const canvas = $("fx-canvas");
  if (canvas) {
    canvas.hidden = true;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function summary(plan, t) {
  if (plan.kind === "confetti") return t("fxPerfect");
  if (!plan.items.length) return t("fxNone");
  const counts = new Map();
  for (const item of plan.items) counts.set(item.effect, (counts.get(item.effect) ?? 0) + 1);
  const parts = [...counts].map(([effect, n]) => `${t(LABEL_KEY[effect])} ×${n}`);
  return `${t("fxReduced")} ${parts.join(", ")}.`;
}

function showStatic(plan, t) {
  const box = $("fx-static");
  if (!box) return;
  box.textContent = summary(plan, t);
  box.hidden = false;
  const canvas = $("fx-canvas");
  if (canvas) canvas.hidden = true;
}

function animate(queue) {
  const canvas = $("fx-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    showStatic({ kind: "rows", items: queue.map((effect) => ({ effect })) }, lastTranslate);
    return;
  }

  const offscreen = document.createElement("canvas");
  offscreen.width = FRAME_W;
  offscreen.height = FRAME_H;
  const offCtx = offscreen.getContext("2d");
  if (!offCtx) return;
  const image = new ImageData(FRAME_W, FRAME_H);
  canvas.hidden = false;
  $("fx-static").hidden = true;

  const mine = ++run;
  let index = -1;
  let fx = null;
  let frame = null;
  let held = 0;
  let last = performance.now();

  function next() {
    index += 1;
    if (mine !== run) return;
    if (index >= queue.length) {
      stop();
      return;
    }
    const name = queue[index];
    frame = createFrame(FRAME_W, FRAME_H);
    fx = createFx(MODULES[name], { x: ORIGIN_X, y: ORIGIN_Y, seed: 5 });
    held = 0;
    last = performance.now();
    ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    raf = requestAnimationFrame(frameStep);
  }

  function frameStep(now) {
    if (mine !== run) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    held += dt;

    fx.update(dt);
    if (held >= HOLD[queue[index]]) fx.stop();
    clearFrame(frame);
    fx.draw(frame, "front");
    composite(frame, image.data, null);
    offCtx.putImageData(image, 0, 0);
    ctx.clearRect(0, 0, FRAME_W, FRAME_H);
    ctx.drawImage(offscreen, 0, 0);

    if (fx.done()) next();
    else raf = requestAnimationFrame(frameStep);
  }

  next();
}

/** Play the result feedback. t is the page's translation function. */
export function playResultEffects(result, t) {
  lastResult = result;
  lastTranslate = t;
  stop();
  const plan = effectPlan(result);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showStatic(plan, t);
    return;
  }
  animate(plan.kind === "confetti" ? ["confetti"] : plan.items.map((item) => item.effect));
}

/** Update the reduced-motion text after a language change, without replaying. */
export function refreshEffectText(result, t) {
  const box = $("fx-static");
  if (!box || box.hidden) return;
  lastTranslate = t;
  box.textContent = summary(effectPlan(result), t);
}

if (typeof window !== "undefined" && window.matchMedia) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  motion.addEventListener("change", () => {
    if (!lastResult) return;
    stop();
    if (motion.matches) showStatic(effectPlan(lastResult), lastTranslate);
  });
}
