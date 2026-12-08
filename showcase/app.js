/**
 * @ai-rustic/isometric-kit — Modern Studio Catalog Controller
 * Zero runtime dependencies; imports live assets from ../src/index.js via registry.js.
 */

import { ensureStyles, mountStepScene, esc } from "../src/index.js";
import {
  PACKS,
  ALL_ITEMS,
  SCENES,
  MATERIAL_GROUPS,
  materialCubeSVG,
  renderAssetSVG,
  buildHeroDioramaSVG,
} from "./registry.js";

ensureStyles();

/* ---------- State ---------- */

const state = {
  theme: loadInitialTheme(),
  pack: "all",
  subgroup: "",
  query: "",
  showCardGrid: false,
  roadmapOpen: false,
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
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    showToast(successMsg);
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

/* ---------- Hero Split-Curtain Diorama ---------- */

function initHero() {
  $("#hero-total-count").textContent = String(ALL_ITEMS.length);
  $("#search-input").placeholder = `Search ${ALL_ITEMS.length} assets...`;

  $("#hero-diorama-light").innerHTML = buildHeroDioramaSVG({ idPrefix: "hero-light" });
  $("#hero-diorama-dark").innerHTML = buildHeroDioramaSVG({ idPrefix: "hero-dark" });

  const stage = $("#curtain-stage");
  const handle = $("#curtain-handle");
  const presetBtns = [...document.querySelectorAll("[data-split-preset]")];

  let splitPct = 50;
  const setSplit = (pct) => {
    splitPct = Math.max(10, Math.min(90, Math.round(pct)));
    stage.style.setProperty("--split", `${splitPct}%`);
    handle.setAttribute("aria-valuenow", String(splitPct));
    presetBtns.forEach((b) => {
      b.setAttribute("aria-pressed", String(Math.abs(Number(b.dataset.splitPreset) - splitPct) <= 2));
    });
  };

  const updateFromClientX = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    setSplit(((clientX - rect.left) / rect.width) * 100);
  };

  let dragging = false;
  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    stage.classList.add("is-dragging");
    stage.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });
  stage.addEventListener("pointermove", (e) => {
    if (dragging) updateFromClientX(e.clientX);
  });
  const endDrag = () => {
    dragging = false;
    stage.classList.remove("is-dragging");
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  handle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { setSplit(splitPct - 6); e.preventDefault(); }
    if (e.key === "ArrowRight") { setSplit(splitPct + 6); e.preventDefault(); }
    if (e.key === "Home") { setSplit(10); e.preventDefault(); }
    if (e.key === "End") { setSplit(90); e.preventDefault(); }
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => setSplit(Number(btn.dataset.splitPreset)));
  });

  $("#hero-copy-install").addEventListener("click", () => {
    copyText(
      `import { toSVG, serverRack, character, awsLambda, themeCSS } from "@ai-rustic/isometric-kit";\n\ndocument.head.insertAdjacentHTML("beforeend", \`<style>\${themeCSS()}</style>\`);\nconst svg = toSVG([character({ preset: "user" }), serverRack({ x: 80 }), awsLambda({ x: 160 })], { grid: true });`,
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

function renderSubgroups() {
  const pack = getActivePack();
  const row = $("#subgroup-row");
  const pillsHost = $("#subgroup-pills");
  const roadmapBtn = $("#palette-roadmap-toggle");
  const roadmapDrawer = $("#palette-roadmap-drawer");

  if (!pack || !pack.subgroups.length) {
    row.hidden = true;
    roadmapDrawer.hidden = true;
    roadmapBtn.hidden = true;
    return;
  }

  row.hidden = false;
  const allPill = `<button type="button" class="sub-pill" data-subgroup="" aria-pressed="${state.subgroup === ""}">All ${esc(pack.shortLabel)} <small>${pack.items.length}</small></button>`;
  const subPills = pack.subgroups
    .map((sg) => {
      const dot = sg.color ? `<i class="swatch-dot" style="background:${sg.color}"></i>` : "";
      return `<button type="button" class="sub-pill" data-subgroup="${esc(sg.key)}" aria-pressed="${state.subgroup === sg.key}">${dot}${esc(sg.label)} <small>${sg.count}</small></button>`;
    })
    .join("");
  pillsHost.innerHTML = allPill + subPills;

  if (pack.hasGroupPalette && pack.groupCatalog) {
    roadmapBtn.hidden = false;
    $("#palette-roadmap-toggle-label").textContent = pack.paletteToggleLabel ?? "Palette groups";
    roadmapBtn.setAttribute("aria-expanded", String(state.roadmapOpen));
    roadmapDrawer.hidden = !state.roadmapOpen;
    if (state.roadmapOpen) {
      $("#palette-roadmap-desc").textContent = pack.paletteDescription ?? "";
      $("#palette-roadmap-grid").innerHTML = pack.groupCatalog
        .map(
          (g) =>
            `<button type="button" class="roadmap-chip" data-subgroup="${esc(g.key)}" aria-pressed="${state.subgroup === g.key}"${g.count ? "" : " disabled"} title="${esc(`${g.no}. ${g.name}`)}">` +
            `<i class="roadmap-chip__swatch" style="background:var(--iso-${g.material}-top)"></i>` +
            `<span class="roadmap-chip__name">${String(g.no).padStart(2, "0")}. ${esc(g.name)}</span>` +
            `<span class="roadmap-chip__count">${g.count}</span></button>`,
        )
        .join("");
    }
  } else {
    roadmapBtn.hidden = true;
    roadmapDrawer.hidden = true;
  }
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

function renderCatalog() {
  renderPackTabs();
  renderSubgroups();

  const pack = getActivePack();
  state.filtered = computeFiltered();

  $("#catalog-heading").textContent = pack ? `${pack.label} Assets` : "All Assets";
  $("#active-pack-desc").textContent = pack
    ? pack.description
    : `${ALL_ITEMS.length} live SVG assets across ${PACKS.length} packs. Click any tile to inspect, customize props, or copy code.`;
  $("#results-count").textContent = `${state.filtered.length} of ${ALL_ITEMS.length}`;

  const hasQuery = state.query.length > 0;
  $("#search-clear").hidden = !hasQuery;
  $("#search-kbd").hidden = hasQuery;

  const grid = $("#specimen-grid");
  const empty = $("#empty-state");

  if (!state.filtered.length) {
    grid.innerHTML = "";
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
  for (const item of state.filtered) {
    const card = document.createElement("article");
    card.className = `tile${item.isIcon ? " tile--icon" : ""}`;
    card.dataset.assetId = item.id;
    if (item.opticalScale) card.style.setProperty("--opt-scale", String(item.opticalScale));

    const badgeText = state.pack === "all" ? item.subgroupLabel : item.subgroupLabel;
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
  syncHash();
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

/* ---------- Step Scenes ---------- */

let activeScenePlayer = null;
function initScenes() {
  const mount = $("#scene-mount");
  const scene = SCENES[state.sceneIndex] ?? SCENES[0];
  if (activeScenePlayer) activeScenePlayer.destroy();
  mount.innerHTML = "";
  activeScenePlayer = mountStepScene(mount, scene.def, { idPrefix: `showcase-${scene.id}` });

  // Localize mounted stepper chrome to English without touching src/scenes/stepper.js
  const stageEl = mount.querySelector(".iso-stage");
  if (stageEl) {
    const prevBtn = stageEl.querySelector(".iso-btn--prev");
    const nextBtn = stageEl.querySelector(".iso-btn--next");
    const countEl = stageEl.querySelector(".iso-stage__count");
    if (prevBtn) prevBtn.textContent = "← Back";
    if (nextBtn) nextBtn.textContent = "Next →";
    const syncCount = () => {
      if (countEl) countEl.textContent = `Step ${activeScenePlayer.step} / ${scene.def.steps.length}`;
    };
    syncCount();
    stageEl.addEventListener("click", () => queueMicrotask(syncCount));
    stageEl.addEventListener("keydown", () => queueMicrotask(syncCount));
  }

  $("#scene-aside-title").textContent = scene.name;
  $("#scene-aside-sub").textContent = scene.subtitle;
  $("#scene-code-block").textContent = scene.snippet;
  $("#scene-copy-code").onclick = () => copyText(scene.snippet, "Copied mountStepScene snippet");
}

/* ---------- Slide-Over Asset Inspector ---------- */

const dialog = $("#inspector");

function openInspector(item) {
  state.inspector.item = item;
  state.inspector.opts = { ...(item.defaults ?? {}) };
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
  const { item, opts, previewTheme, grid, zoom, svgMode } = state.inspector;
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

  renderInspectorStage();
  renderInspectorControls();
  $("#inspector-js-code").textContent = item.snippet(opts);
}

function renderInspectorStage() {
  const { item, opts, previewTheme, grid, zoom } = state.inspector;
  if (!item) return;
  const stage = $("#inspector-stage");
  const isDual = previewTheme === "dual";
  stage.className = `drawer__stage${isDual ? " drawer__stage--dual" : ""}`;

  const renderOpts = (idSuffix) => ({
    idPrefix: `insp-${item.id}-${idSuffix}`,
    grid: !item.isIcon && grid,
    background: false,
    asPill: item.isIcon,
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
    state.roadmapOpen = false;
    renderCatalog();
  });

  const handleSubgroupClick = (e) => {
    const btn = e.target.closest("[data-subgroup]");
    if (!btn || btn.disabled) return;
    state.subgroup = btn.dataset.subgroup;
    renderCatalog();
  };
  $("#subgroup-pills").addEventListener("click", handleSubgroupClick);
  $("#palette-roadmap-grid").addEventListener("click", handleSubgroupClick);

  $("#palette-roadmap-toggle").addEventListener("click", () => {
    state.roadmapOpen = !state.roadmapOpen;
    renderSubgroups();
  });

  const searchInput = $("#search-input");
  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    renderCatalog();
  });

  $("#search-clear").addEventListener("click", () => {
    state.query = "";
    searchInput.value = "";
    searchInput.focus();
    renderCatalog();
  });

  $("#empty-reset-btn").addEventListener("click", () => {
    state.pack = "all";
    state.subgroup = "";
    state.query = "";
    searchInput.value = "";
    renderCatalog();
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
        copyText(item.snippet(item.defaults ?? {}), `Copied JS for ${item.name}`);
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
    $("#inspector-js-code").textContent = state.inspector.item.snippet(state.inspector.opts);
  });

  $("#inspector-reset-opts").addEventListener("click", () => {
    if (!state.inspector.item) return;
    state.inspector.opts = { ...(state.inspector.item.defaults ?? {}) };
    renderInspector();
  });

  $("#inspector-copy-js").addEventListener("click", () => {
    const { item, opts } = state.inspector;
    if (item) copyText(item.snippet(opts), `Copied JS for ${item.name}`);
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
wireEvents();
const initialAssetId = restoreFromHash();
renderCatalog();
if (initialAssetId) {
  const found = ALL_ITEMS.find((i) => i.id === initialAssetId);
  if (found) openInspector(found);
}
