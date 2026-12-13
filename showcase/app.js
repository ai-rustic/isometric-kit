/**
 * @ai-rustic/isometric-kit — Modern Studio Catalog Controller
 * Zero runtime dependencies; imports live assets from ../src/index.js via registry.js.
 */

import { ensureStyles, esc, mountStepScene } from "../src/index.js";
import {
  PACKS,
  ALL_ITEMS,
  SCENES,
  MATERIAL_GROUPS,
  materialCubeSVG,
  renderAssetSVG,
  PIN_TONES,
  buildHeroDioramaSVG,
  HERO_FLOW_STEPS,
  buildEventSceneSVG,
  SCENE_FLOW_STEPS,
} from "./registry.js";

ensureStyles();

/* ---------- State ---------- */

const state = {
  theme: loadInitialTheme(),
  pack: "all",
  subgroup: "",
  groupQuery: "",
  query: "",
  page: 1,
  pageSize: 48,
  showCardGrid: false,
  materialTab: "core",
  sceneIndex: 0,
  filtered: ALL_ITEMS,
  inspector: {
    item: null,
    opts: {},
    previewTheme: "dual",
    grid: true,
    zoom: 1,
    svgMode: "tokens",
    importStyle: "subpath",
    showPins: false,
  },
};

const $ = (sel, root = document) => root.querySelector(sel);

function loadInitialTheme() {
  try {
    const saved = localStorage.getItem("iso-kit-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* ignore */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function normalizeText(str) {
  return String(str ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d");
}

/* ---------- Icons (uniform 1.6px stroke SVGs) ---------- */

const SUN_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/></svg>`;
const MOON_SVG = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13.2 9.9A5.6 5.6 0 0 1 6.1 2.8a5.6 5.6 0 1 0 7.1 7.1Z"/></svg>`;

/* ---------- Toast & Clipboard ---------- */

let toastTimer = null;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
    return true;
  } catch {
    let ok = false;
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      ta.remove();
    } catch {
      ok = false;
    }
    if (ok) {
      showToast(successMsg);
      return true;
    }
    showToast("Clipboard unavailable — select and press Ctrl/Cmd+C");
    return false;
  }
}

/* ---------- Theme ---------- */

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-iso-theme", theme);
  $("#theme-icon").innerHTML = theme === "dark" ? MOON_SVG : SUN_SVG;
  $("#theme-label").textContent = theme === "dark" ? "Dark" : "Light";
  try { localStorage.setItem("iso-kit-theme", theme); } catch { /* ignore */ }
  renderMaterials();
}

/* ---------- Reusable Split-Curtain & Flow-Step Stage Controller ---------- */

function wireSplitCurtainStage({ stage, range, presetBtns, flowTabsHost, flowCaption, playBtn, steps }) {
  const playIcon = playBtn.querySelector(".flow-play-btn__play");
  const pauseIcon = playBtn.querySelector(".flow-play-btn__pause");

  let splitPct = 50;
  const setSplit = (pct) => {
    splitPct = Math.max(6, Math.min(94, Math.round(pct)));
    stage.style.setProperty("--split", `${splitPct}%`);
    range.value = String(splitPct);
    range.setAttribute("aria-valuetext", `${splitPct}% Light, ${100 - splitPct}% Dark`);
    presetBtns.forEach((b) => {
      b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.splitPreset) - splitPct) <= 3));
    });
  };

  range.addEventListener("input", () => setSplit(Number(range.value)));
  range.addEventListener("pointerdown", () => stage.classList.add("is-dragging"));
  const endDrag = () => stage.classList.remove("is-dragging");
  range.addEventListener("pointerup", endDrag);
  range.addEventListener("pointercancel", endDrag);
  range.addEventListener("blur", endDrag);

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => setSplit(Number(btn.dataset.splitPreset)));
  });

  flowTabsHost.innerHTML = steps
    .map(
      (s, idx) =>
        `<button type="button" role="tab" data-flow-step="${esc(s.id)}" aria-selected="${idx === 0}" tabindex="${idx === 0 ? "0" : "-1"}">${esc(s.shortLabel)}</button>`,
    )
    .join("");

  const flowBtns = [...flowTabsHost.querySelectorAll("[data-flow-step]")];
  let activeStepId = steps[0].id;
  let playTimer = null;

  const stopAutoPlay = () => {
    if (!playTimer) return;
    clearInterval(playTimer);
    playTimer = null;
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.setAttribute("aria-label", "Play request flow");
    playIcon.hidden = false;
    pauseIcon.hidden = true;
  };

  const setFlowStep = (stepId, { focusTab = false } = {}) => {
    const step = steps.find((s) => s.id === stepId) ?? steps[0];
    activeStepId = step.id;
    stage.dataset.activeStep = step.id;
    flowCaption.textContent = step.caption;
    flowBtns.forEach((btn) => {
      const selected = btn.dataset.flowStep === step.id;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) btn.focus();
    });
  };

  flowTabsHost.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-flow-step]");
    if (!btn) return;
    stopAutoPlay();
    setFlowStep(btn.dataset.flowStep);
  });

  flowTabsHost.addEventListener("keydown", (e) => {
    const idx = flowBtns.findIndex((b) => b.dataset.flowStep === activeStepId);
    if (idx < 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stopAutoPlay();
      setFlowStep(flowBtns[(idx + 1) % flowBtns.length].dataset.flowStep, { focusTab: true });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopAutoPlay();
      setFlowStep(flowBtns[(idx - 1 + flowBtns.length) % flowBtns.length].dataset.flowStep, { focusTab: true });
    } else if (e.key === "Home") {
      e.preventDefault();
      stopAutoPlay();
      setFlowStep(flowBtns[0].dataset.flowStep, { focusTab: true });
    } else if (e.key === "End") {
      e.preventDefault();
      stopAutoPlay();
      setFlowStep(flowBtns[flowBtns.length - 1].dataset.flowStep, { focusTab: true });
    }
  });

  const cycleSteps = steps.filter((s) => s.id !== "all").map((s) => s.id);
  playBtn.addEventListener("click", () => {
    if (playTimer) {
      stopAutoPlay();
      return;
    }
    const nextId = () => {
      const cur = cycleSteps.indexOf(activeStepId);
      return cycleSteps[(cur + 1) % cycleSteps.length];
    };
    setFlowStep(nextId());
    playBtn.setAttribute("aria-pressed", "true");
    playBtn.setAttribute("aria-label", "Pause request flow");
    playIcon.hidden = true;
    pauseIcon.hidden = false;
    playTimer = setInterval(() => setFlowStep(nextId()), 2400);
  });

  setSplit(50);
  setFlowStep("all");
}

/* ---------- Hero Split-Curtain 3-Tier Architecture Diorama ---------- */

function initHero() {
  $("#hero-total-count").textContent = String(ALL_ITEMS.length);
  $("#search-input").placeholder = `Search ${ALL_ITEMS.length} assets...`;

  $("#hero-diorama-light").innerHTML = buildHeroDioramaSVG({ idPrefix: "hero-light" });
  $("#hero-diorama-dark").innerHTML = buildHeroDioramaSVG({ idPrefix: "hero-dark" });

  wireSplitCurtainStage({
    stage: $("#curtain-stage"),
    range: $("#curtain-range"),
    presetBtns: [...document.querySelectorAll(".hero [data-split-preset]")],
    flowTabsHost: $("#hero-flow-tabs"),
    flowCaption: $("#hero-flow-caption"),
    playBtn: $("#hero-flow-play"),
    steps: HERO_FLOW_STEPS,
  });

  $("#hero-copy-install").addEventListener("click", () => {
    copyText(
      `import { toSVG, themeCSS } from "@ai-rustic/isometric-kit/core";\nimport { character, serverRack, zone, arrow } from "@ai-rustic/isometric-kit/general";\n\ndocument.head.insertAdjacentHTML("beforeend", \`<style>\${themeCSS()}</style>\`);\nconst svg = toSVG([\n  zone({ x: 40, y: -16, w: 72, d: 120, label: "APP TIER", tone: "green" }),\n  character({ preset: "user", x: -80, y: 120 }),\n  serverRack({ x: 56, y: 20, units: 4 }),\n  arrow({ from: [-68, 110, 28], to: [56, 36, 36], lift: 14, flow: true }),\n], { grid: true });`,
      "Copied quick import snippet",
    );
  });
}

/* ---------- Pack Tabs & Sub-group Bar ---------- */

function getActivePack() {
  return PACKS.find((p) => p.id === state.pack) ?? null;
}

function renderPackTabs() {
  const host = $("#pack-tabs");
  const allBtn = `<button type="button" role="tab" class="pack-tab" data-pack="all" aria-selected="${state.pack === "all"}">All <span class="pack-tab__count">${ALL_ITEMS.length}</span></button>`;
  const packBtns = PACKS.map(
    (p) =>
      `<button type="button" role="tab" class="pack-tab" data-pack="${esc(p.id)}" aria-selected="${state.pack === p.id}">` +
      `${esc(p.label)} <span class="pack-tab__count">${p.items.length}</span></button>`,
  ).join("");
  host.innerHTML = allBtn + packBtns;
}

function closeGroupPopover() {
  const pop = $("#group-popover");
  if (!pop) return;
  try {
    if (pop.matches(":popover-open")) pop.hidePopover();
  } catch {
    pop.hidden = true;
  }
}

function renderGroupPopoverGrid(pack) {
  const grid = $("#group-pop-grid");
  const empty = $("#group-pop-empty");
  const q = normalizeText(state.groupQuery.trim());
  const source = pack.hasGroupPalette && pack.groupCatalog ? pack.groupCatalog : pack.subgroups;

  const visible = source.filter((g) => {
    const label = g.name ?? g.label;
    if (!q) return true;
    const hay = normalizeText(`${g.no ?? ""} ${label} ${g.key}`);
    return hay.includes(q);
  });

  if (!visible.length) {
    grid.innerHTML = "";
    empty.hidden = false;
    empty.textContent = `No groups match "${state.groupQuery.trim()}"`;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = visible
    .map((g) => {
      const label = g.name ?? g.label;
      const swatch = g.material
        ? `var(--iso-${g.material}-top)`
        : g.color ?? "";
      const swatchEl = swatch
        ? `<i class="group-opt__swatch" style="background:${swatch}" aria-hidden="true"></i>`
        : "";
      const numEl = g.no
        ? `<span class="group-opt__num">${String(g.no).padStart(2, "0")}</span>`
        : "";
      const active = state.subgroup === g.key;
      const checkEl = active
        ? `<svg class="group-opt__check" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4 6.5 11.7 12.8 4.8"/></svg>`
        : "";
      return (
        `<button type="button" class="group-opt" data-subgroup="${esc(g.key)}" aria-pressed="${active}"${g.count ? "" : " disabled"} title="${esc(label)}">` +
        swatchEl +
        numEl +
        `<span class="group-opt__name">${esc(label)}</span>` +
        checkEl +
        `<span class="group-opt__count">${g.count}</span></button>`
      );
    })
    .join("");
}

function renderSubgroups() {
  const pack = getActivePack();
  const wrap = $("#group-filter");
  const trigger = $("#group-filter-trigger");
  const clearBtn = $("#group-filter-clear");
  const swatchEl = $("#group-trigger-swatch");
  const iconEl = $("#group-trigger-icon");
  const labelEl = $("#group-trigger-label");
  const countEl = $("#group-trigger-count");
  const popover = $("#group-popover");

  if (!pack || !pack.subgroups.length) {
    wrap.hidden = true;
    closeGroupPopover();
    return;
  }

  wrap.hidden = false;
  const activeSg = state.subgroup
    ? pack.subgroups.find((s) => s.key === state.subgroup)
    : null;

  if (activeSg) {
    trigger.classList.add("is-filtered");
    clearBtn.hidden = false;
    labelEl.textContent = activeSg.label;
    countEl.textContent = String(activeSg.count);
    if (activeSg.color) {
      swatchEl.style.background = activeSg.color;
      swatchEl.hidden = false;
      iconEl.toggleAttribute("hidden", true);
    } else {
      swatchEl.hidden = true;
      iconEl.toggleAttribute("hidden", false);
    }
  } else {
    trigger.classList.remove("is-filtered");
    clearBtn.hidden = true;
    swatchEl.hidden = true;
    iconEl.toggleAttribute("hidden", false);
    labelEl.textContent = `All ${pack.subgroups.length} groups`;
    countEl.textContent = "";
  }

  // Configure popover density & controls based on subgroup count
  const isLarge = pack.subgroups.length > 6;
  popover.classList.toggle("group-pop--compact", !isLarge);
  $("#group-pop-search-wrap").hidden = !isLarge;
  if (isLarge) {
    $("#group-search-input").placeholder = `Filter ${pack.subgroups.length} groups...`;
  }

  const allBtn = $("#group-pop-all");
  allBtn.setAttribute("aria-pressed", String(state.subgroup === ""));
  $("#group-pop-all-label").textContent = `All ${pack.shortLabel}`;
  $("#group-pop-all-count").textContent = String(pack.items.length);

  const foot = $("#group-pop-foot");
  if (pack.hasGroupPalette && pack.paletteDescription) {
    foot.hidden = false;
    foot.textContent = pack.paletteDescription;
  } else {
    foot.hidden = true;
  }

  renderGroupPopoverGrid(pack);
}

/* ---------- Filtering & Asset Grid ---------- */

function computeFiltered() {
  const q = normalizeText(state.query.trim());
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

  return ALL_ITEMS.filter((item) => {
    if (state.pack !== "all" && item.pack !== state.pack) return false;
    if (state.subgroup && item.subgroup !== state.subgroup) return false;
    if (!tokens.length) return true;
    const haystack = normalizeText(
      [item.id, item.name, item.desc, item.exportName, item.pack, item.subgroupLabel, ...(item.keywords ?? [])].join(" "),
    );
    return tokens.every((t) => haystack.includes(t));
  });
}

const THUMB_CACHE = new Map();
function getThumbSVG(item) {
  if (!THUMB_CACHE.has(item.id)) {
    THUMB_CACHE.set(
      item.id,
      renderAssetSVG(item, {}, { idPrefix: `thumb-${item.id}`, iconSize: 44 }),
    );
  }
  return THUMB_CACHE.get(item.id);
}

const PAGE_SIZES = [24, 48, 96];

/** Build numbered page list with ellipsis markers (e.g. [1, "…", 4, 5, 6, "…", 19]). */
function buildPageTokens(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total]);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  } else if (current >= total - 2) {
    pages.add(total - 3);
    pages.add(total - 2);
    pages.add(total - 1);
  } else {
    pages.add(current - 1);
    pages.add(current);
    pages.add(current + 1);
  }
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) out.push("…");
    out.push(sorted[i]);
  }
  return out;
}

function renderPagination(total, start, end, totalPages) {
  const nav = $("#catalog-pagination");
  if (total <= state.pageSize) {
    nav.hidden = true;
    return;
  }

  nav.hidden = false;
  $("#pager-summary").innerHTML = `Showing <strong>${start + 1}–${end}</strong> of <strong>${total}</strong> assets`;

  const tokens = buildPageTokens(state.page, totalPages);
  const prevSvg = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8 10 12.5"/></svg>`;
  const nextSvg = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>`;

  const parts = [
    `<button type="button" class="pager__btn" data-page="${state.page - 1}"${state.page <= 1 ? " disabled" : ""} aria-label="Previous page">${prevSvg}<span>Prev</span></button>`,
  ];
  for (const tok of tokens) {
    if (tok === "…") {
      parts.push(`<span class="pager__dots" aria-hidden="true">…</span>`);
    } else {
      const current = tok === state.page;
      parts.push(
        `<button type="button" class="pager__btn" data-page="${tok}"${current ? ' aria-current="page"' : ""}>${tok}</button>`,
      );
    }
  }
  parts.push(
    `<button type="button" class="pager__btn" data-page="${state.page + 1}"${state.page >= totalPages ? " disabled" : ""} aria-label="Next page"><span>Next</span>${nextSvg}</button>`,
  );
  $("#pager-pages").innerHTML = parts.join("");

  for (const btn of document.querySelectorAll("#pager-size-seg [data-page-size]")) {
    btn.setAttribute("aria-pressed", String(Number(btn.dataset.pageSize) === state.pageSize));
  }
}

function scrollCatalogIntoView() {
  const catalog = $("#catalog");
  if (!catalog) return;
  const top = catalog.getBoundingClientRect().top;
  if (top < 56) {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    catalog.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
}

function renderCatalog({ scroll = false } = {}) {
  renderPackTabs();
  renderSubgroups();

  const pack = getActivePack();
  state.filtered = computeFiltered();
  const total = state.filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
  state.page = Math.max(1, Math.min(state.page, totalPages));

  const start = (state.page - 1) * state.pageSize;
  const end = Math.min(total, start + state.pageSize);
  const visible = state.filtered.slice(start, end);

  $("#catalog-heading").textContent = pack ? `${pack.label} Assets` : "All Assets";
  $("#active-pack-desc").textContent = pack
    ? pack.description
    : `${ALL_ITEMS.length} live SVG assets across ${PACKS.length} packs. Click any tile to inspect, customize props, or copy code.`;
  $("#results-count").textContent =
    total > state.pageSize
      ? `${start + 1}–${end} of ${total}`
      : `${total} of ${ALL_ITEMS.length}`;

  const hasQuery = state.query.length > 0;
  $("#search-clear").hidden = !hasQuery;
  $("#search-kbd").hidden = hasQuery;

  const grid = $("#specimen-grid");
  const empty = $("#empty-state");

  if (!total) {
    grid.innerHTML = "";
    $("#catalog-pagination").hidden = true;
    empty.hidden = false;
    if (!$("#empty-state-art").innerHTML) {
      const env = ALL_ITEMS.find((i) => i.id === "envelope-scrambled") ?? ALL_ITEMS[0];
      $("#empty-state-art").innerHTML = renderAssetSVG(env, {}, { idPrefix: "empty-art" });
    }
    syncHash();
    return;
  }

  empty.hidden = true;
  const frag = document.createDocumentFragment();
  for (const item of visible) {
    const card = document.createElement("article");
    card.className = `tile${item.isIcon ? " tile--icon" : ""}`;
    card.dataset.assetId = item.id;
    if (item.opticalScale) card.style.setProperty("--opt-scale", String(item.opticalScale));

    const packLabel = PACKS.find((p) => p.id === item.pack)?.shortLabel ?? item.pack;
    const badgeText = state.pack === "all" ? `${packLabel} · ${item.subgroupLabel}` : item.subgroupLabel;
    card.innerHTML =
      `<div class="tile__top">` +
      `  <span class="tile__group"><i class="swatch-dot" style="background:${item.accent}"></i><span>${esc(badgeText)}</span></span>` +
      `  <div class="tile__quick">` +
      `    <button type="button" class="quick-btn" data-quick="js" title="Copy JS snippet">JS</button>` +
      `    <button type="button" class="quick-btn" data-quick="svg" title="Copy SVG markup">SVG</button>` +
      `  </div>` +
      `</div>` +
      `<div class="tile__art">${getThumbSVG(item)}</div>` +
      `<h3 class="tile__name"><button type="button" class="tile__open">${esc(item.name)}</button></h3>` +
      `<p class="tile__desc">${esc(item.desc)}</p>`;
    frag.appendChild(card);
  }
  grid.innerHTML = "";
  grid.appendChild(frag);
  renderPagination(total, start, end, totalPages);
  syncHash();
  if (scroll) scrollCatalogIntoView();
}

/* ---------- Material Swatch Lab ---------- */

function renderMaterials() {
  const group = MATERIAL_GROUPS.find((g) => g.id === state.materialTab) ?? MATERIAL_GROUPS[0];
  const grid = $("#material-grid");
  const isDark = state.theme === "dark";

  for (const btn of document.querySelectorAll("#material-tabs [data-mat-group]")) {
    btn.setAttribute("aria-selected", String(btn.dataset.matGroup === group.id));
  }

  grid.innerHTML = group.entries
    .map((m) => {
      const top = isDark ? m.darkTop : m.lightTop;
      const left = isDark ? m.darkLeft : m.lightLeft;
      const right = isDark ? m.darkRight : m.lightRight;
      const token = `--iso-${m.name}-top`;
      return (
        `<button type="button" class="mat-tile" data-copy-token="${esc(token)}" title="Copy ${esc(token)}">` +
        `  <span class="mat-tile__cube" aria-hidden="true">${materialCubeSVG(m.name, `mat-${m.name}`)}</span>` +
        `  <span class="mat-tile__info">` +
        `    <span class="mat-tile__name">${esc(m.label || m.name)}</span>` +
        `    <code class="mat-tile__token">${esc(token)}</code>` +
        `    <span class="mat-tile__shades">` +
        `      <i style="background:${top}"></i><i style="background:${left}"></i><i style="background:${right}"></i>` +
        `      <span>${esc(top)}</span>` +
        `    </span>` +
        `  </span>` +
        `</button>`
      );
    })
    .join("");
}

/* ---------- Step Scenes (Split-Curtain Event-Driven Architecture) ---------- */

function initScenes() {
  const scene = SCENES[0];
  const playerScene = SCENES[1];
  $("#scene-diorama-light").innerHTML = buildEventSceneSVG({ idPrefix: "scene-light" });
  $("#scene-diorama-dark").innerHTML = buildEventSceneSVG({ idPrefix: "scene-dark" });

  wireSplitCurtainStage({
    stage: $("#scene-curtain-stage"),
    range: $("#scene-curtain-range"),
    presetBtns: [...document.querySelectorAll("#scene-split-presets [data-split-preset]")],
    flowTabsHost: $("#scene-flow-tabs"),
    flowCaption: $("#scene-flow-caption"),
    playBtn: $("#scene-flow-play"),
    steps: SCENE_FLOW_STEPS,
  });

  $("#scene-aside-title").textContent = scene.name;
  $("#scene-aside-sub").textContent = scene.subtitle;
  $("#scene-code-block").textContent = scene.snippet;
  $("#scene-copy-code").onclick = () => copyText(scene.snippet, "Copied Event-Driven scene snippet");

  // Lazy-mount the built-in mountStepScene() demo when the visitor selects the Step Player tab.
  let playerMounted = false;
  if (playerScene) {
    $("#scene-player-title").textContent = playerScene.name;
    $("#scene-player-sub").textContent = playerScene.subtitle;
    $("#scene-player-code-block").textContent = playerScene.snippet;
    $("#scene-player-copy-code").onclick = () => copyText(playerScene.snippet, "Copied mountStepScene snippet");
  }
  const modeTabs = $("#scene-mode-tabs");
  if (modeTabs) {
    modeTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-scene-mode]");
      if (!btn) return;
      const mode = btn.dataset.sceneMode;
      for (const tab of modeTabs.querySelectorAll("[data-scene-mode]")) {
        tab.setAttribute("aria-selected", String(tab.dataset.sceneMode === mode));
      }
      const isPlayer = mode === "step-player";
      $("#scene-grid-event").hidden = isPlayer;
      $("#scene-grid-player").hidden = !isPlayer;
      if (isPlayer && !playerMounted && playerScene) {
        mountStepScene($("#scene-player-host"), playerScene.def, { idPrefix: "showcase-step-player" });
        playerMounted = true;
      }
    });
  }
}

/* ---------- AI Agent Skills ---------- */

const SKILLS_REPO = "ai-rustic/isometric-skills";
const SKILLS_MANUAL_URL = `https://github.com/${SKILLS_REPO}#by-hand-claude-code-or-any-agent-that-reads-agent-skills`;
const SKILLS_STORAGE_KEY = "iso-kit-skill-agent";

const COPY_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M3.5 11H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6.5A1.5 1.5 0 0 1 11 3v.5"/></svg>`;
const CHECK_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;
const CHECK_TINY_SVG = `<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;
const EXT_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4H12v6.5M12 4 4 12"/></svg>`;

// Universal npx skills handles interactive agent detection (Claude Code, Codex, Cursor, Copilot, Antigravity, OpenCode…).
// Native Claude Code plugin commands stay one tab away for managed plugin installs without Node 22.20+.
const SKILL_METHODS = [
  {
    id: "cli",
    label: "npx skills",
    kind: "shell",
    commands: [`npx skills add ${SKILLS_REPO} --skill "*"`],
    hintHtml: `Run in your project folder and pick your agent (Claude Code, Codex, Cursor, Copilot, Antigravity, OpenCode…). Needs Node 22.20+ — or <a class="skills__ext-link" href="${SKILLS_MANUAL_URL}" target="_blank" rel="noopener">copy files manually<span class="sr-only"> (opens in new tab)</span>${EXT_SVG}</a>`,
  },
  {
    id: "claude-code",
    label: "Claude Code",
    kind: "steps",
    commands: [`/plugin marketplace add ${SKILLS_REPO}`, "/plugin install isometric-skills@isometric-skills"],
    hintHtml: "Run inside Claude Code, one command at a time. No Node required.",
  },
];

function initSkills() {
  const picker = $("#skills-agents");
  const panel = $("#skills-panel");
  const list = $("#skills-commands");
  const hint = $("#skills-hint");
  const promptBtn = $("#skills-copy-prompt");
  const promptBody = $(".skills__prompt-body");
  const copyTimers = new WeakMap();
  const doneSteps = new Set();

  let activeId = "cli";
  try {
    const saved = localStorage.getItem(SKILLS_STORAGE_KEY);
    if (SKILL_METHODS.some((m) => m.id === saved)) activeId = saved;
  } catch { /* ignore */ }

  picker.innerHTML = SKILL_METHODS
    .map((m) => {
      const selected = m.id === activeId;
      return `<button type="button" role="tab" id="skills-tab-${esc(m.id)}" data-skill-method="${esc(m.id)}" aria-selected="${selected}" aria-controls="skills-panel" tabindex="${selected ? "0" : "-1"}">${esc(m.label)}</button>`;
    })
    .join("");

  const tabs = [...picker.querySelectorAll('[role="tab"]')];

  const flashCopied = (btn, restLabel) => {
    clearTimeout(copyTimers.get(btn));
    btn.classList.add("is-copied");
    btn.innerHTML = `${CHECK_SVG}<span>Copied</span>`;
    copyTimers.set(
      btn,
      setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.innerHTML = `${COPY_SVG}<span>${esc(restLabel)}</span>`;
      }, 1800),
    );
  };

  const renderMethod = (id, { focusTab = false, persist = true } = {}) => {
    const method = SKILL_METHODS.find((m) => m.id === id) ?? SKILL_METHODS[0];
    activeId = method.id;
    if (persist) {
      try { localStorage.setItem(SKILLS_STORAGE_KEY, activeId); } catch { /* ignore */ }
    }
    panel.setAttribute("aria-labelledby", `skills-tab-${method.id}`);
    tabs.forEach((tab) => {
      const selected = tab.dataset.skillMethod === method.id;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });

    hint.innerHTML = method.hintHtml;
    const isSteps = method.kind === "steps";
    list.innerHTML = method.commands
      .map((command, i) => {
        const label = isSteps
          ? `Copy step ${i + 1} of ${method.commands.length} command`
          : `Copy ${method.label} install command`;
        const words = command.split(/(?<! -a) /).map((word) => `<span>${esc(word)}</span>`).join(" ");
        const done = isSteps && doneSteps.has(i);
        const lead = isSteps
          ? `<span class="skills__step${done ? " is-done" : ""}" data-skill-step="${i}" aria-hidden="true">${done ? CHECK_TINY_SVG : i + 1}</span>`
          : `<span class="skills__prefix" aria-hidden="true">$</span>`;
        const btnClass = isSteps ? "skills__copy-btn skills__copy-btn--step" : "skills__copy-btn";
        return `<li><div class="skills__cmd-line">${lead}<code>${words}</code></div><button type="button" class="${btnClass}" data-copy-install="${i}" aria-label="${esc(label)}">${COPY_SVG}<span>Copy</span></button></li>`;
      })
      .join("");
  };

  picker.addEventListener("click", (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) renderMethod(tab.dataset.skillMethod);
  });

  picker.addEventListener("keydown", (e) => {
    const idx = tabs.findIndex((t) => t.dataset.skillMethod === activeId);
    if (idx < 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      renderMethod(tabs[(idx + 1) % tabs.length].dataset.skillMethod, { focusTab: true });
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      renderMethod(tabs[(idx - 1 + tabs.length) % tabs.length].dataset.skillMethod, { focusTab: true });
    } else if (e.key === "Home") {
      e.preventDefault();
      renderMethod(tabs[0].dataset.skillMethod, { focusTab: true });
    } else if (e.key === "End") {
      e.preventDefault();
      renderMethod(tabs[tabs.length - 1].dataset.skillMethod, { focusTab: true });
    }
  });

  list.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy-install]");
    if (!btn) return;
    const idx = Number(btn.dataset.copyInstall);
    const method = SKILL_METHODS.find((m) => m.id === activeId) ?? SKILL_METHODS[0];
    const cmd = method.commands[idx];
    if (!cmd) return;
    const msg = method.kind === "steps"
      ? `Copied step ${idx + 1} of ${method.commands.length}`
      : `Copied ${method.label} command`;
    const ok = await copyText(cmd, msg);
    if (!ok) return;
    flashCopied(btn, "Copy");
    if (method.kind === "steps") {
      doneSteps.add(idx);
      const badge = list.querySelector(`[data-skill-step="${idx}"]`);
      if (badge) {
        badge.classList.add("is-done");
        badge.innerHTML = CHECK_TINY_SVG;
      }
    }
  });

  if (promptBtn && promptBody) {
    promptBtn.addEventListener("click", async () => {
      const ok = await copyText(promptBody.textContent.trim(), "Copied example prompt");
      if (ok) flashCopied(promptBtn, "Copy prompt");
    });
  }

  // Local Light ↔ Dark split-curtain comparison on the AI-drawn SVGs
  const stage = $("#skills-curtain-stage");
  const range = $("#skills-curtain-range");
  const presetBtns = [...document.querySelectorAll("[data-skills-split]")];
  if (stage && range) {
    const setSplit = (pct) => {
      const clamped = Math.max(6, Math.min(94, Math.round(pct)));
      stage.style.setProperty("--split", `${clamped}%`);
      range.value = String(clamped);
      range.setAttribute("aria-valuetext", `${clamped}% Light, ${100 - clamped}% Dark`);
      presetBtns.forEach((b) => {
        b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.skillsSplit) - clamped) <= 3));
      });
    };
    range.addEventListener("input", () => setSplit(Number(range.value)));
    range.addEventListener("pointerdown", () => stage.classList.add("is-dragging"));
    const endDrag = () => stage.classList.remove("is-dragging");
    range.addEventListener("pointerup", endDrag);
    range.addEventListener("pointercancel", endDrag);
    range.addEventListener("blur", endDrag);
    presetBtns.forEach((b) => b.addEventListener("click", () => setSplit(Number(b.dataset.skillsSplit))));
    setSplit(50);
  }

  renderMethod(activeId, { persist: false });
}

/* ---------- Slide-Over Asset Inspector ---------- */

const dialog = $("#inspector");

function openInspector(item) {
  state.inspector.item = item;
  state.inspector.opts = { ...(item.defaults ?? {}) };
  state.inspector.showPins = false;
  renderInspector();
  if (!dialog.open) dialog.showModal();
  syncHash();
}

function closeInspector() {
  if (dialog.open) dialog.close();
  state.inspector.item = null;
  syncHash();
}

function stepInspector(delta) {
  const item = state.inspector.item;
  if (!item || !state.filtered.length) return;
  const idx = state.filtered.findIndex((x) => x.id === item.id);
  if (idx === -1) return;
  const nextIdx = (idx + delta + state.filtered.length) % state.filtered.length;
  openInspector(state.filtered[nextIdx]);
}

function renderInspector() {
  const { item, opts, previewTheme, grid, zoom, svgMode, importStyle } = state.inspector;
  if (!item) return;

  const pack = PACKS.find((p) => p.id === item.pack);
  const idx = state.filtered.findIndex((x) => x.id === item.id);
  $("#inspector-prev").disabled = state.filtered.length <= 1;
  $("#inspector-next").disabled = state.filtered.length <= 1;

  $("#inspector-title").textContent = item.name;
  $("#inspector-desc").textContent = item.desc;
  $("#inspector-tags").innerHTML =
    `<span class="drawer__tag"><i class="swatch-dot" style="background:${item.accent}"></i>${esc(pack?.label ?? item.pack)}</span>` +
    `<span class="drawer__tag">${esc(item.subgroupLabel)}</span>` +
    (item.source?.level === "reuse" ? `<span class="drawer__tag">Same drawing as ${esc(item.source.name)}</span>` : "") +
    (idx >= 0 ? `<span class="drawer__tag">${idx + 1} / ${state.filtered.length}</span>` : "");

  $("#inspector-id").textContent = item.id;
  $("#inspector-export").textContent = `${item.exportName}()`;

  for (const b of document.querySelectorAll("#inspector-theme-seg button")) {
    b.setAttribute("aria-pressed", String(b.dataset.previewTheme === previewTheme));
  }
  $("#inspector-grid-btn").setAttribute("aria-pressed", String(grid));
  for (const b of document.querySelectorAll("#inspector-zoom-seg button")) {
    b.setAttribute("aria-pressed", String(Number(b.dataset.zoom) === zoom));
  }
  for (const b of document.querySelectorAll("#inspector-svg-mode button")) {
    b.setAttribute("aria-pressed", String(b.dataset.svgMode === svgMode));
  }
  for (const b of document.querySelectorAll("#inspector-import-style button")) {
    b.setAttribute("aria-pressed", String(b.dataset.importStyle === importStyle));
  }

  renderInspectorStage();
  renderInspectorPins();
  renderInspectorControls();
  $("#inspector-js-code").textContent = item.snippet(opts, importStyle);
}

function renderInspectorStage() {
  const { item, opts, previewTheme, grid, zoom, showPins } = state.inspector;
  if (!item) return;
  const stage = $("#inspector-stage");
  const isDual = previewTheme === "dual";
  stage.className = `drawer__stage${isDual ? " drawer__stage--dual" : ""}`;

  const renderOpts = (idSuffix) => ({
    idPrefix: `insp-${item.id}-${idSuffix}`,
    grid: !item.isIcon && grid,
    background: false,
    asPill: item.isIcon,
    showPins,
  });

  const makePane = (themeKey, label) => {
    const svg = renderAssetSVG(item, opts, renderOpts(themeKey));
    return `<div class="drawer__pane" data-iso-theme="${themeKey}" style="--zoom:${zoom}"><span class="drawer__pane-label">${label}</span>${svg}</div>`;
  };

  stage.innerHTML = isDual
    ? makePane("light", "Light") + makePane("dark", "Dark")
    : makePane(previewTheme, previewTheme === "dark" ? "Dark" : "Light");

  const firstSvg = stage.querySelector("svg");
  if (firstSvg) {
    const w = firstSvg.getAttribute("width") ?? "?";
    const h = firstSvg.getAttribute("height") ?? "?";
    $("#inspector-dims").textContent = `${w} × ${h} px`;
  }
}

/** The pin table of a hardware component. The dots it switches on belong to the preview, never to the exported SVG. */
function renderInspectorPins() {
  const { item, showPins } = state.inspector;
  const wrap = $("#inspector-pins-wrap"), toggle = $("#inspector-pins-toggle");
  wrap.hidden = !item.pins;
  if (!item.pins) return;
  const any = item.pins.length > 0;
  toggle.hidden = !any;
  toggle.setAttribute("aria-pressed", String(showPins));
  $("#inspector-pins-note").textContent = any ? `Pins follow the ${item.part}.` : "No electrical pins: it joins the pins of other parts.";
  $("#inspector-pins").hidden = !any;
  $("#inspector-pins tbody").innerHTML = item.pins
    .map((p) => `<tr><td><code>${esc(p.id)}</code></td><td><i class="swatch-dot" style="background:var(--iso-${PIN_TONES[p.kind]})"></i>${esc(p.kind)}</td><td><code>${p.at.map((n) => Math.round(n * 100) / 100).join(", ")}</code>${p.under ? '<span class="pin-note">under the part</span>' : ""}</td></tr>`)
    .join("");
}

function renderInspectorControls() {
  const { item, opts } = state.inspector;
  const wrap = $("#inspector-controls-wrap");
  const host = $("#inspector-controls");

  if (!item?.controls?.length) {
    wrap.hidden = true;
    host.innerHTML = "";
    return;
  }

  wrap.hidden = false;
  host.innerHTML = item.controls
    .map((c) => {
      const val = opts[c.key];
      const id = `ctrl-${c.key}`;
      if (c.type === "toggle") {
        return `<div class="ctrl ctrl--toggle"><label for="${id}">${esc(c.label)}</label><input id="${id}" type="checkbox" data-ctrl="${esc(c.key)}"${val ? " checked" : ""}></div>`;
      }
      if (c.type === "range") {
        return `<div class="ctrl"><label for="${id}">${esc(c.label)} <output id="${id}-out">${esc(val)}</output></label><input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${esc(val)}" data-ctrl="${esc(c.key)}"></div>`;
      }
      if (c.type === "select") {
        const options = c.options
          .map((o) => `<option value="${esc(o.value)}"${o.value === val ? " selected" : ""}>${esc(o.label)}</option>`)
          .join("");
        return `<div class="ctrl"><label for="${id}">${esc(c.label)}</label><select id="${id}" data-ctrl="${esc(c.key)}">${options}</select></div>`;
      }
      return `<div class="ctrl ctrl--full"><label for="${id}">${esc(c.label)}</label><input id="${id}" type="text" maxlength="${c.maxLength ?? 28}" value="${esc(val ?? "")}" placeholder="Optional text..." data-ctrl="${esc(c.key)}"></div>`;
    })
    .join("");
}

function getExportSVGString(item, opts, mode) {
  const theme = mode === "tokens" ? null : mode;
  return renderAssetSVG(item, opts, {
    idPrefix: `iso-${item.id}`,
    theme,
    asPill: item.isIcon && !!opts?.text,
  });
}

function downloadSVGFile(filename, svgStr) {
  const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- URL Hash Sync ---------- */

function syncHash() {
  const params = new URLSearchParams();
  if (state.pack !== "all") params.set("pack", state.pack);
  if (state.subgroup) params.set("group", state.subgroup);
  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.page > 1) params.set("page", String(state.page));
  if (state.pageSize !== 48) params.set("size", String(state.pageSize));
  if (state.inspector.item) params.set("asset", state.inspector.item.id);
  const queryStr = params.toString();
  if (!queryStr) {
    if (location.hash.includes("=")) history.replaceState(null, "", location.pathname + location.search);
    return;
  }
  const next = `#${queryStr}`;
  if (location.hash !== next) history.replaceState(null, "", next);
}

function restoreFromHash() {
  const raw = location.hash.replace(/^#/, "");
  if (!raw || !raw.includes("=")) return null;
  const params = new URLSearchParams(raw);
  const p = params.get("pack");
  if (p && (p === "all" || PACKS.some((x) => x.id === p))) state.pack = p;
  const g = params.get("group");
  if (g) state.subgroup = g;
  const q = params.get("q");
  if (q) {
    state.query = q;
    $("#search-input").value = q;
  }
  const sz = Number(params.get("size"));
  if (PAGE_SIZES.includes(sz)) state.pageSize = sz;
  const pg = Number(params.get("page"));
  if (Number.isInteger(pg) && pg >= 1) state.page = pg;
  return params.get("asset");
}

/* ---------- Events ---------- */

function wireEvents() {
  $("#global-theme-toggle").addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
  });

  $("#pack-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pack]");
    if (!btn) return;
    state.pack = btn.dataset.pack;
    state.subgroup = "";
    state.groupQuery = "";
    state.page = 1;
    $("#group-search-input").value = "";
    closeGroupPopover();
    renderCatalog();
  });

  const groupPopover = $("#group-popover");
  const groupTrigger = $("#group-filter-trigger");
  const groupSearch = $("#group-search-input");

  groupPopover.addEventListener("toggle", (e) => {
    const isOpen = e.newState === "open";
    groupTrigger.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      state.groupQuery = "";
      groupSearch.value = "";
      const pack = getActivePack();
      if (pack) renderGroupPopoverGrid(pack);
      if (pack && pack.subgroups.length > 6 && window.matchMedia("(hover: hover)").matches) {
        requestAnimationFrame(() => groupSearch.focus());
      }
    }
  });

  groupSearch.addEventListener("input", () => {
    state.groupQuery = groupSearch.value;
    const pack = getActivePack();
    if (pack) renderGroupPopoverGrid(pack);
  });

  groupSearch.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const first = $("#group-pop-grid .group-opt:not(:disabled)");
      if (first) {
        e.preventDefault();
        state.subgroup = first.dataset.subgroup;
        state.page = 1;
        closeGroupPopover();
        renderCatalog();
      }
    }
  });

  groupPopover.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-subgroup]");
    if (!btn || btn.disabled) return;
    state.subgroup = btn.dataset.subgroup;
    state.page = 1;
    closeGroupPopover();
    renderCatalog();
  });

  $("#group-filter-clear").addEventListener("click", () => {
    state.subgroup = "";
    state.page = 1;
    closeGroupPopover();
    renderCatalog();
  });

  const searchInput = $("#search-input");
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    state.page = 1;
    renderCatalog();
  });

  $("#search-clear").addEventListener("click", () => {
    state.query = "";
    state.page = 1;
    searchInput.value = "";
    searchInput.focus();
    renderCatalog();
  });

  $("#empty-reset-btn").addEventListener("click", () => {
    state.pack = "all";
    state.subgroup = "";
    state.query = "";
    state.page = 1;
    searchInput.value = "";
    renderCatalog();
  });

  $("#pager-pages").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page]");
    if (!btn || btn.disabled || btn.getAttribute("aria-current") === "page") return;
    const next = Number(btn.dataset.page);
    if (!Number.isInteger(next) || next < 1) return;
    state.page = next;
    renderCatalog({ scroll: true });
  });

  $("#pager-size-seg").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page-size]");
    if (!btn) return;
    const nextSize = Number(btn.dataset.pageSize);
    if (!PAGE_SIZES.includes(nextSize) || nextSize === state.pageSize) return;
    const firstVisibleIndex = (state.page - 1) * state.pageSize;
    state.pageSize = nextSize;
    state.page = Math.floor(firstVisibleIndex / state.pageSize) + 1;
    renderCatalog({ scroll: true });
  });

  $("#card-grid-toggle").addEventListener("click", (e) => {
    state.showCardGrid = !state.showCardGrid;
    document.body.classList.toggle("show-card-grid", state.showCardGrid);
    e.currentTarget.setAttribute("aria-pressed", String(state.showCardGrid));
  });

  $("#specimen-grid").addEventListener("click", (e) => {
    const card = e.target.closest(".tile");
    if (!card) return;
    const item = ALL_ITEMS.find((i) => i.id === card.dataset.assetId);
    if (!item) return;

    const quick = e.target.closest("[data-quick]");
    if (quick) {
      e.stopPropagation();
      if (quick.dataset.quick === "js") {
        copyText(item.snippet(item.defaults ?? {}, state.inspector.importStyle), `Copied JS for ${item.name}`);
      } else {
        copyText(getExportSVGString(item, item.defaults ?? {}, "tokens"), `Copied SVG for ${item.name}`);
      }
      return;
    }
    openInspector(item);
  });

  $("#material-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mat-group]");
    if (!btn) return;
    state.materialTab = btn.dataset.matGroup;
    renderMaterials();
  });

  $("#material-grid").addEventListener("click", (e) => {
    const tile = e.target.closest("[data-copy-token]");
    if (!tile) return;
    copyText(`var(${tile.dataset.copyToken})`, `Copied var(${tile.dataset.copyToken})`);
  });

  $("#inspector-close").addEventListener("click", closeInspector);
  $("#inspector-prev").addEventListener("click", () => stepInspector(-1));
  $("#inspector-next").addEventListener("click", () => stepInspector(1));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) closeInspector();
  });
  dialog.addEventListener("close", () => {
    state.inspector.item = null;
    syncHash();
  });

  $("#inspector-theme-seg").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preview-theme]");
    if (!btn) return;
    state.inspector.previewTheme = btn.dataset.previewTheme;
    renderInspector();
  });

  $("#inspector-pins-toggle").addEventListener("click", () => {
    state.inspector.showPins = !state.inspector.showPins;
    renderInspector();
  });
  $("#inspector-grid-btn").addEventListener("click", () => {
    state.inspector.grid = !state.inspector.grid;
    renderInspector();
  });

  $("#inspector-zoom-seg").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-zoom]");
    if (!btn) return;
    state.inspector.zoom = Number(btn.dataset.zoom);
    renderInspector();
  });

  $("#inspector-svg-mode").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-svg-mode]");
    if (!btn) return;
    state.inspector.svgMode = btn.dataset.svgMode;
    renderInspector();
  });

  $("#inspector-import-style")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-import-style]");
    if (!btn) return;
    state.inspector.importStyle = btn.dataset.importStyle;
    renderInspector();
  });

  $("#inspector-controls").addEventListener("input", (e) => {
    const el = e.target.closest("[data-ctrl]");
    if (!el) return;
    const key = el.dataset.ctrl;
    const value =
      el.type === "checkbox" ? el.checked :
      el.type === "range" ? Number(el.value) :
      el.value;
    state.inspector.opts[key] = value;
    if (el.type === "range") {
      const out = $(`#ctrl-${key}-out`);
      if (out) out.textContent = String(value);
    }
    renderInspectorStage();
    $("#inspector-js-code").textContent = state.inspector.item.snippet(state.inspector.opts, state.inspector.importStyle);
  });

  $("#inspector-reset-opts").addEventListener("click", () => {
    if (!state.inspector.item) return;
    state.inspector.opts = { ...(state.inspector.item.defaults ?? {}) };
    renderInspector();
  });

  $("#inspector-copy-js").addEventListener("click", () => {
    const { item, opts, importStyle } = state.inspector;
    if (item) copyText(item.snippet(opts, importStyle), `Copied JS for ${item.name}`);
  });

  $("#inspector-copy-svg").addEventListener("click", () => {
    const { item, opts, svgMode } = state.inspector;
    if (!item) return;
    const svg = getExportSVGString(item, opts, svgMode);
    const label = svgMode === "tokens" ? "CSS-variable SVG" : `${svgMode} static SVG`;
    copyText(svg, `Copied ${label} for ${item.name}`);
  });

  $("#inspector-download-svg").addEventListener("click", () => {
    const { item, opts, svgMode } = state.inspector;
    if (!item) return;
    const svg = getExportSVGString(item, opts, svgMode);
    const suffix = svgMode === "tokens" ? "" : `-${svgMode}`;
    downloadSVGFile(`${item.id}${suffix}.svg`, svg);
    showToast(`Downloaded ${item.id}${suffix}.svg`);
  });

  const trademarksPopover = $("#trademarks-popover");
  const trademarksTrigger = $("#trademarks-trigger");
  if (trademarksPopover && trademarksTrigger) {
    trademarksPopover.addEventListener("toggle", (e) => {
      trademarksTrigger.setAttribute("aria-expanded", String(e.newState === "open"));
    });
  }

  const mobileNavPop = $("#mobile-nav-popover");
  const mobileNavBtn = $("#mobile-nav-trigger");
  if (mobileNavPop && mobileNavBtn) {
    mobileNavPop.addEventListener("toggle", (e) => {
      mobileNavBtn.setAttribute("aria-expanded", String(e.newState === "open"));
    });
    mobileNavPop.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        try { mobileNavPop.hidePopover(); } catch { /* ignore */ }
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
    if ((e.key === "/" && !inField && !dialog.open) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      if (dialog.open) closeInspector();
      searchInput.focus();
      searchInput.select();
      return;
    }
    if (dialog.open && !inField) {
      if (e.key === "ArrowLeft") { e.preventDefault(); stepInspector(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); stepInspector(1); }
    }
  });
}

/* ---------- Boot ---------- */

applyTheme(state.theme);
initHero();
initScenes();
initSkills();
wireEvents();
const initialAssetId = restoreFromHash();
renderCatalog();
if (initialAssetId) {
  const found = ALL_ITEMS.find((i) => i.id === initialAssetId);
  if (found) openInspector(found);
}
