/**
 * Step player: mounts a step scene in the page with Back / Next buttons,
 * step dots and a caption. Items with `steps` fade in and out; items with
 * `track` glide between positions. Motion is CSS only and switches off under
 * `prefers-reduced-motion`.
 *
 * A step scene definition:
 *   { title, steps: [{ title, text }], items() -> scene items, sceneOptions? }
 */

import { buildScene } from "../core/scene.js";
import { themeCSS, FONT } from "../core/palette.js";
import { esc } from "../core/context.js";

const STYLE_ID = "iso-kit-styles";

/** CSS for scenes and the step player. Theme tokens included. */
export function stageCSS() {
  return (
    themeCSS() +
    `.iso-stage{font-family:${FONT};color:var(--iso-ink);background:var(--iso-card);border:1.5px solid var(--iso-ink);border-radius:14px;padding:16px;display:grid;gap:12px;max-width:100%}
.iso-stage__head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}
.iso-stage__count{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--iso-ink-soft)}
.iso-stage__title{font-size:18px;font-weight:700;margin:0}
.iso-stage__view{background:var(--iso-paper);border-radius:10px;overflow:hidden}
.iso-stage__view svg{display:block;width:100%;height:auto}
.iso-stage__text{margin:0;font-size:13px;line-height:1.6;min-height:3.2em}
.iso-stage__bar{display:flex;align-items:center;justify-content:space-between;gap:10px}
.iso-stage__dots{display:flex;gap:8px}
.iso-stage__dot{width:22px;height:22px;border-radius:50%;border:1.5px solid var(--iso-ink);background:var(--iso-card);color:var(--iso-ink);font:600 11px ${FONT};display:grid;place-items:center;cursor:pointer;padding:0}
.iso-stage__dot[aria-current="step"]{background:var(--iso-green-top)}
.iso-btn{font:600 12px ${FONT};color:var(--iso-ink);background:var(--iso-label);border:1.5px solid var(--iso-ink);border-radius:8px;padding:7px 12px;box-shadow:0 2.5px 0 var(--iso-ink);cursor:pointer}
.iso-btn--next{background:var(--iso-green-top)}
.iso-btn:active{transform:translateY(2px);box-shadow:0 .5px 0 var(--iso-ink)}
.iso-btn:disabled{opacity:.4;cursor:default;transform:none;box-shadow:0 2.5px 0 var(--iso-ink)}
.iso-btn:focus-visible,.iso-stage__dot:focus-visible{outline:2px solid var(--iso-ink);outline-offset:2px}
.iso-stage [data-steps]{transition:opacity .35s ease}
.iso-stage [data-steps]:not(.is-on){opacity:0}
.iso-stage [data-track]{transition:transform .9s cubic-bezier(.5,0,.2,1)}
.iso-flow{animation:iso-dash 1.1s linear infinite}
.iso-bob{animation:iso-bob 2.6s ease-in-out infinite}
@keyframes iso-dash{to{stroke-dashoffset:-20}}
@keyframes iso-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@media (prefers-reduced-motion: reduce){.iso-stage *,.iso-svg *{animation:none!important;transition:none!important}}
`
  );
}

/** Adds the kit's stylesheet to a document once. */
export function ensureStyles(doc = document) {
  if (doc.getElementById(STYLE_ID)) return;
  const el = doc.createElement("style");
  el.id = STYLE_ID;
  el.textContent = stageCSS();
  doc.head.appendChild(el);
}

/**
 * Static SVG of one step (no script needed).
 * @param {object} def step scene definition
 * @param {number} step 1-based
 * @param {import("../core/scene.js").SceneOptions} [opts] buildScene options (theme, …)
 * @returns {string}
 */
export function stepSVG(def, step, opts = {}) {
  return buildScene(def.items(), { ...def.sceneOptions, ...opts, step }).svg;
}

/**
 * @typedef {object} StepLabels
 * @property {string} [prev] label for the previous-step button (default "← Prev")
 * @property {string} [next] label for the next-step button (default "Next →")
 * @property {(current: number, total: number) => string} [stepOf] formatter for the step counter (default `Step n / total`)
 * @property {(step: number, title: string) => string} [stepAria] formatter for step dot aria-label (default `Step n: title`)
 */

const DEFAULT_LABELS = {
  prev: "← Prev",
  next: "Next →",
  stepOf: (current, total) => `Step ${current} / ${total}`,
  stepAria: (step, title) => `Step ${step}: ${title}`,
};

/**
 * Mounts a step scene into an element.
 * @param {HTMLElement} el
 * @param {object} def step scene definition
 * @param {object} [opts]
 * @param {number} [opts.start] first step (1-based)
 * @param {string} [opts.idPrefix]
 * @param {StepLabels} [opts.labels] UI copy overrides (defaults to English)
 * @returns {{ go(n:number):void, next():void, prev():void, readonly step:number, destroy():void }}
 */
export function mountStepScene(el, def, opts = {}) {
  const doc = el.ownerDocument;
  ensureStyles(doc);
  const labels = { ...DEFAULT_LABELS, ...opts.labels };
  const total = def.steps.length;
  const scene = buildScene(def.items(), { ...def.sceneOptions, idPrefix: opts.idPrefix ?? "iso-scene" });

  const root = doc.createElement("figure");
  root.className = "iso-stage";
  root.tabIndex = 0;
  root.setAttribute("aria-roledescription", "step scene");
  root.innerHTML =
    `<div class="iso-stage__head"><h3 class="iso-stage__title"></h3><span class="iso-stage__count"></span></div>` +
    `<div class="iso-stage__view">${scene.svg}</div>` +
    `<p class="iso-stage__text" aria-live="polite"></p>` +
    `<div class="iso-stage__bar">` +
    `<button type="button" class="iso-btn iso-btn--prev">${esc(labels.prev)}</button>` +
    `<div class="iso-stage__dots">${def.steps.map((s, i) => `<button type="button" class="iso-stage__dot" aria-label="${esc(labels.stepAria(i + 1, s.title))}">${i + 1}</button>`).join("")}</div>` +
    `<button type="button" class="iso-btn iso-btn--next">${esc(labels.next)}</button></div>`;
  el.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const svg = $("svg");
  svg.setAttribute("aria-label", def.title);
  const stepped = [...svg.querySelectorAll("[data-steps]")];
  const tracked = [...svg.querySelectorAll("[data-track]")];
  const dots = [...root.querySelectorAll(".iso-stage__dot")];
  let current = 0;

  function go(n) {
    current = Math.max(1, Math.min(total, n));
    const s = def.steps[current - 1];
    $(".iso-stage__title").textContent = s.title;
    $(".iso-stage__count").textContent = labels.stepOf(current, total);
    $(".iso-stage__text").textContent = s.text;
    for (const g of stepped) g.classList.toggle("is-on", g.dataset.steps.split(" ").includes(String(current)));
    for (const g of tracked) {
      const t = JSON.parse(g.dataset.track)[current] ?? [0, 0];
      g.style.transform = `translate(${t[0]}px, ${t[1]}px)`;
    }
    dots.forEach((d, i) => (i + 1 === current ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
    $(".iso-btn--prev").disabled = current === 1;
    $(".iso-btn--next").disabled = current === total;
    root.dataset.step = String(current);
  }

  const onClick = (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.classList.contains("iso-btn--prev")) go(current - 1);
    else if (t.classList.contains("iso-btn--next")) go(current + 1);
    else if (t.classList.contains("iso-stage__dot")) go(dots.indexOf(t) + 1);
  };
  const onKey = (e) => {
    if (e.key === "ArrowRight") { go(current + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { go(current - 1); e.preventDefault(); }
    if (e.key === "Home") { go(1); e.preventDefault(); }
    if (e.key === "End") { go(total); e.preventDefault(); }
  };
  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);
  go(opts.start ?? 1);

  return {
    go,
    next: () => go(current + 1),
    prev: () => go(current - 1),
    get step() { return current; },
    destroy() {
      root.removeEventListener("click", onClick);
      root.removeEventListener("keydown", onKey);
      root.remove();
    },
  };
}
