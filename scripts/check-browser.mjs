// Browser self-check (headless Chrome), in the spirit of hairline's
// Playwright suite: load the preview page, look for console errors, clipped
// drawings, wrong occlusion and motion under reduced-motion, and take
// screenshots of every state.
//
//   node scripts/check-browser.mjs [outDir]
//
// Uses the system Chrome (CHROME_PATH or the usual install paths).

import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { startServer } from "./serve.mjs";

const OUT = process.argv[2] ?? "artifacts";
const CHROME = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find((p) => p && existsSync(p));

const failures = [];
const check = (ok, msg) => { console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`); if (!ok) failures.push(msg); };

await mkdir(OUT, { recursive: true });
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
  const problems = [];
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`); });
  page.on("requestfailed", (r) => problems.push(`request failed: ${r.url()}`));
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });

  await page.goto(`${base}/preview/`);
  await page.waitForFunction(() => window.__isoReady === true);
  await page.evaluate(() => document.fonts.ready);
  const fontOk = await page.evaluate(() => document.fonts.check("600 12px 'JetBrains Mono'", "người dùng"));
  check(fontOk, "JetBrains Mono is loaded (with Vietnamese glyphs)");

  // 1. Nothing is clipped: every drawing stays inside its viewBox.
  const clipped = await page.evaluate(() => {
    const bad = [];
    for (const svg of document.querySelectorAll("svg.iso-svg")) {
      const vb = svg.viewBox.baseVal;
      const parts = svg.querySelectorAll(".iso-solids > g, .iso-overlay > g, .iso-ground > g");
      for (const g of parts) {
        const b = g.getBBox();
        if (b.width === 0 && b.height === 0) continue;
        const m = g.transform.baseVal.consolidate()?.matrix ?? { e: 0, f: 0 };
        const x0 = b.x + m.e, y0 = b.y + m.f;
        if (x0 < -0.5 || y0 < -0.5 || x0 + b.width > vb.width + 0.5 || y0 + b.height > vb.height + 0.5) {
          bad.push(`${svg.closest("[data-asset]")?.dataset.asset ?? svg.closest("section")?.id + " scene"}: ${g.getAttribute("class")} ${g.dataset.isoItem ?? ""}`);
        }
      }
    }
    return bad;
  });
  check(clipped.length === 0, `no drawing is clipped by its frame${clipped.length ? " -> " + clipped.join("; ") : ""}`);

  // 2. Every label's text fits inside its pill.
  const overflow = await page.evaluate(() => {
    const bad = [];
    for (const g of document.querySelectorAll(".iso-pill")) {
      const rect = g.querySelectorAll("rect")[1].getBBox();
      const text = g.querySelector("text").getBBox();
      if (text.x + text.width > rect.x + rect.width - 4) bad.push(g.textContent);
    }
    return bad;
  });
  check(overflow.length === 0, `label text fits its pill${overflow.length ? " -> " + overflow.join(", ") : ""}`);

  // 3. Occlusion: build a scene in random order; the nearer item must win the pixel where they overlap.
  const occlusion = await page.evaluate(async () => {
    const kit = await import("/src/index.js");
    const results = [];
    for (let round = 0; round < 6; round++) {
      const items = [
        kit.serverRack({ x: 0, y: 0, id: "far" }),
        kit.packet({ x: 10, y: 40, s: 24, id: "near" }),
        kit.character({ preset: "attacker", x: 60, y: 30, id: "right" }),
      ].sort(() => Math.random() - 0.5);
      const host = document.createElement("div");
      host.style.cssText = "position:fixed;left:0;top:0;width:400px;background:#fff;z-index:99";
      const scene = kit.buildScene(items, { idPrefix: `occ${round}`, padding: 20 });
      host.innerHTML = scene.svg;
      document.body.appendChild(host);
      const svg = host.querySelector("svg");
      const r = svg.getBoundingClientRect(), k = r.width / scene.width;
      const at = (wx, wy, wz) => {
        const p = scene.ctx.P(wx, wy, wz);
        const el = document.elementFromPoint(r.left + p[0] * k, r.top + p[1] * k);
        return el?.closest("[data-iso-item]")?.dataset.isoItem ?? null;
      };
      // Packet front-top corner area sits over the rack's front face.
      results.push(at(28, 46, 24) === "near");
      // The rack still shows above the packet.
      results.push(at(19, 34, 70) === "far");
      host.remove();
    }
    return results;
  });
  check(occlusion.every(Boolean), `nearer items cover farther ones regardless of input order (${occlusion.filter(Boolean).length}/${occlusion.length})`);

  // 4. Screenshots of the asset sheets.
  for (const theme of ["light", "dark"]) {
    await page.locator(`#${theme} .grid`).screenshot({ path: `${OUT}/assets-${theme}.png` });
  }

  // 5. Scene steps: buttons work, the letter stays in frame, screenshots per step.
  for (const theme of ["light", "dark"]) {
    const sec = page.locator(`#${theme}`);
    for (let s = 1; s <= 3; s++) {
      if (s > 1) await sec.locator(".iso-btn--next").click();
      await page.waitForTimeout(1300);
      const state = await sec.evaluate((el) => {
        const svg = el.querySelector(".scene svg");
        const vb = svg.getBoundingClientRect();
        const letter = svg.querySelector('[data-iso-item="letter"]').getBoundingClientRect();
        const on = [...svg.querySelectorAll("[data-steps].is-on")].map((g) => g.dataset.isoItem ?? g.getAttribute("class"));
        return {
          step: el.querySelector(".iso-stage").dataset.step,
          inside: letter.left >= vb.left && letter.top >= vb.top && letter.right <= vb.right && letter.bottom <= vb.bottom,
          on: on.length,
          prevDisabled: el.querySelector(".iso-btn--prev").disabled,
          nextDisabled: el.querySelector(".iso-btn--next").disabled,
        };
      });
      check(state.step === String(s), `${theme}: step ${s} shown after clicking Next`);
      check(state.inside, `${theme}: the letter stays inside the frame on step ${s}`);
      check(state.on > 0, `${theme}: step ${s} shows its own elements (${state.on})`);
      if (s === 1) check(state.prevDisabled, `${theme}: Back is disabled on the first step`);
      if (s === 3) check(state.nextDisabled, `${theme}: Next is disabled on the last step`);
      await sec.locator(".iso-stage").screenshot({ path: `${OUT}/scene-${theme}-step${s}.png` });
    }
    await sec.locator(".iso-btn--prev").click();
    check((await sec.locator(".iso-stage").getAttribute("data-step")) === "2", `${theme}: Back returns to step 2`);
    await sec.locator(".iso-stage").focus();
    await page.keyboard.press("ArrowLeft");
    check((await sec.locator(".iso-stage").getAttribute("data-step")) === "1", `${theme}: Left arrow key goes back`);
  }
  // 6. Service pack sections ("Dịch vụ AWS", "Dịch vụ Azure", "Dịch vụ Google Cloud"): every catalog item has a card per theme,
  //    no labels inside the drawings, the group filter works for every group, card text lines up.
  async function checkPackSection({ sec, label, catalog, groupList, servicesOf, groups }) {
    const aws = await page.evaluate(async ({ sec, catalog, groupList, servicesOf }) => {
      const kit = await import("/src/index.js");
      const total = Object.keys(kit[catalog]).length;
      const per = (t) => document.querySelectorAll(`#${sec}-${t} .card`).length;
      // The drawings carry no text labels: names live on the card.
      const labels = document.querySelectorAll(`#${sec} .iso-pill, #${sec} .iso-aws-badge, #${sec} .iso-aws-status`).length;
      // Measure what is on screen, not the attribute: CSS can override `hidden`.
      const visible = () => [...document.querySelectorAll(`#${sec} .card`)].filter((c) => getComputedStyle(c).display !== "none");
      const groups = kit[groupList].filter((g) => kit[servicesOf](g.key).length).map((g) => {
        const btn = document.querySelector(`#${sec} .aws-filter button[data-group="${g.key}"]`);
        btn.click();
        const shown = visible();
        return { key: g.key, shown: shown.length, expected: kit[servicesOf](g.key).length * 2,
          only: shown.every((c) => c.dataset.group === g.key), pressed: btn.getAttribute("aria-pressed") };
      });
      // The first group without assets yet must be disabled.
      const empty = kit[groupList].find((g) => kit[servicesOf](g.key).length === 0);
      const emptyDisabled = !empty || document.querySelector(`#${sec} .aws-filter button[data-group="${empty.key}"]`).disabled;
      document.querySelector(`#${sec} .aws-filter button[data-group=""]`).click();
      return { total, light: per("light"), dark: per("dark"), labels, groups, emptyDisabled, all: visible().length,
        swatches: document.querySelectorAll(`#${sec}-light .swatches > div`).length };
    }, { sec, catalog, groupList, servicesOf });
    check(aws.total > 0 && aws.light === aws.total && aws.dark === aws.total, `${label}: every asset has a card in both themes (${aws.light}/${aws.dark} of ${aws.total})`);
    check(aws.swatches === groups, `${label}: the palette shows ${groups} group colours (${aws.swatches})`);
    check(aws.labels === 0, `${label}: no name pill, badge or status tag inside the drawings (${aws.labels})`);
    for (const g of aws.groups) {
      check(g.only && g.shown === g.expected && g.pressed === "true", `${label}: the ${g.key} filter shows only ${g.key} cards (${g.shown})`);
    }
    // Card text lines up: every service name starts at the same height in its card, and no drawing overflows its area.
    const align = await page.evaluate((sec) => {
      const cards = [...document.querySelectorAll(`#${sec} .card`)].filter((c) => getComputedStyle(c).display !== "none");
      const offs = new Set(cards.map((c) => Math.round(c.querySelector("b").getBoundingClientRect().top - c.getBoundingClientRect().top)));
      const overflow = cards.filter((c) => { const a = c.querySelector(".aws-art"), s = a.querySelector("svg");
        return s.getBoundingClientRect().height > a.getBoundingClientRect().height + 0.5; }).map((c) => c.dataset.asset ?? "?");
      // Every text line of the card (name, function, asset id) is centred, wrapped lines included.
      const offCentre = [];
      for (const c of cards) {
        const box = c.getBoundingClientRect(), mid = box.left + box.width / 2;
        for (const el of c.querySelectorAll("b, span, code")) {
          const r = document.createRange();
          r.selectNodeContents(el);
          const lines = [...r.getClientRects()].filter((q) => q.width > 0);
          if (lines.some((q) => Math.abs(q.left + q.width / 2 - mid) > 3)) offCentre.push(`${c.dataset.asset ?? "?"} <${el.tagName.toLowerCase()}>`);
        }
      }
      return { offs: [...offs], overflow, offCentre };
    }, sec);
    check(align.offs.length === 1, `${label}: service names start at the same height in every card (${align.offs.join(", ")} px)`);
    check(align.offCentre.length === 0, `${label}: every text line in a card is centred${align.offCentre.length ? " -> " + align.offCentre.slice(0, 6).join(", ") + (align.offCentre.length > 6 ? ` (+${align.offCentre.length - 6})` : "") : ""}`);
    check(align.overflow.length === 0, `${label}: every drawing fits its drawing area${align.overflow.length ? " -> " + align.overflow.join(", ") : ""}`);
    check(aws.emptyDisabled, `${label}: groups without assets cannot be selected`);
    check(aws.all === aws.total * 2, `${label}: 'Tất cả' shows every card again`);
    for (const theme of ["light", "dark"]) {
      await page.locator(`#${sec}-${theme}`).screenshot({ path: `${OUT}/${sec}-${theme}.png` });
    }
    await page.locator(`#${sec} .aws-filter`).screenshot({ path: `${OUT}/${sec}-filter.png` });
    // One screenshot per group and theme, filter applied.
    for (const g of aws.groups) {
      await page.locator(`#${sec} .aws-filter button[data-group="${g.key}"]`).click();
      for (const theme of ["light", "dark"]) {
        await page.locator(`#${sec}-${theme}`).screenshot({ path: `${OUT}/${sec}-${g.key}-${theme}.png` });
      }
    }
    await page.locator(`#${sec} .aws-filter button[data-group=""]`).click();
  }
  await checkPackSection({ sec: "aws", label: "AWS", catalog: "AWS_CATALOG", groupList: "AWS_GROUPS", servicesOf: "awsServicesOf", groups: 30 });
  await checkPackSection({ sec: "azure", label: "Azure", catalog: "AZURE_CATALOG", groupList: "AZURE_GROUPS", servicesOf: "azureServicesOf", groups: 19 });
  await checkPackSection({ sec: "gcp", label: "Google Cloud", catalog: "GCP_CATALOG", groupList: "GCP_GROUPS", servicesOf: "gcpServicesOf", groups: 19 });

  await page.screenshot({ path: `${OUT}/preview-full.png`, fullPage: true });

  // 7. Motion is on by default and off under prefers-reduced-motion.
  const motion = () => page.evaluate(() => {
    const track = document.querySelector("[data-track]");
    const flow = document.querySelector(".iso-flow");
    return { transition: getComputedStyle(track).transitionDuration, animation: getComputedStyle(flow).animationName };
  });
  const normal = await motion();
  check(normal.transition !== "0s" && normal.animation !== "none", `motion runs normally (${normal.transition}, ${normal.animation})`);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await motion();
  check(reduced.transition === "0s" && reduced.animation === "none", `motion stops under prefers-reduced-motion (${reduced.transition}, ${reduced.animation})`);

  // 8. The showcase page: each of these packs has its own tab, search and group filter, in both themes.
  async function checkShowcaseTab({ pack, label, services, servicesOf, query, found }) {
    await page.goto(`${base}/`);
    await page.locator(`.pack-tab[data-pack="${pack}"]`).click();
    const tiles = () => page.locator("#specimen-grid .tile").count();
    const want = await page.evaluate(async ([services, servicesOf]) => {
      const kit = await import("/src/index.js");
      return { all: kit[services].length, databases: kit[servicesOf]("databases").length };
    }, [services, servicesOf]);
    const pageCount = Math.min(48, want.all);
    const resultsText = (await page.locator("#results-count").textContent())?.trim() ?? "";
    check((await tiles()) === pageCount && resultsText.includes(`of ${want.all}`), `showcase: the ${label} tab paginates every ${label} asset (${await tiles()} shown, ${resultsText})`);
    await page.locator("#search-input").fill(query);
    await page.waitForFunction(() => document.querySelectorAll("#specimen-grid .tile").length === 1).catch(() => {});
    check((await page.locator("#specimen-grid .tile__name").allTextContents()).join() === found, `showcase: searching '${query}' in the ${label} tab finds ${found} only`);
    await page.locator("#search-clear").click();
    await page.locator("#group-filter-trigger").click();
    await page.locator('#group-pop-grid [data-subgroup="databases"]').click();
    check((await tiles()) === want.databases, `showcase: the Databases filter shows only its ${label} assets (${await tiles()} of ${want.databases})`);
    for (const theme of ["light", "dark"]) {
      if ((await page.locator("html").getAttribute("data-iso-theme")) !== theme) await page.locator("#global-theme-toggle").click();
      check((await page.locator("html").getAttribute("data-iso-theme")) === theme, `showcase: the ${theme} theme is on for ${label}`);
      await page.locator("#catalog").screenshot({ path: `${OUT}/showcase-${pack}-databases-${theme}.png` });
    }
  }
  await checkShowcaseTab({ pack: "azure", label: "Azure", services: "AZURE_SERVICES", servicesOf: "azureServicesOf", query: "cosmos", found: "Azure Cosmos DB" });
  await checkShowcaseTab({ pack: "gcp", label: "Google Cloud", services: "GCP_SERVICES", servicesOf: "gcpServicesOf", query: "bigtable", found: "Bigtable" });

  check(problems.length === 0, `console is clean${problems.length ? " -> " + problems.join(" | ") : ""}`);
} finally {
  await browser.close();
  server.close();
}

console.log(failures.length ? `\n${failures.length} check(s) failed` : "\nAll browser checks passed");
process.exit(failures.length ? 1 : 0);
