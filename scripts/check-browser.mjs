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
  // 6. AWS section: every catalog item has a card per theme, tags fit, the group filter works.
  const aws = await page.evaluate(async () => {
    const kit = await import("/src/index.js");
    const total = Object.keys(kit.AWS_CATALOG).length;
    const per = (t) => document.querySelectorAll(`#aws-${t} .card`).length;
    const tagOverflow = [];
    for (const g of document.querySelectorAll(".iso-aws-badge, .iso-aws-status")) {
      const rect = g.querySelectorAll("rect")[1].getBBox();
      const text = g.querySelector("text").getBBox();
      if (text.x < rect.x || text.x + text.width > rect.x + rect.width - 3) tagOverflow.push(g.textContent);
    }
    const visible = () => [...document.querySelectorAll("#aws .card")].filter((c) => !c.hidden);
    document.querySelector('.aws-filter button[data-group="compute"]').click();
    const compute = visible();
    const onlyCompute = compute.every((c) => c.dataset.group === "compute");
    const pressed = document.querySelector('.aws-filter button[data-group="compute"]').getAttribute("aria-pressed");
    const emptyDisabled = document.querySelector('.aws-filter button[data-group="storage"]').disabled === (kit.awsServicesOf("storage").length === 0);
    document.querySelector('.aws-filter button[data-group=""]').click();
    return { total, light: per("light"), dark: per("dark"), tagOverflow, compute: compute.length, onlyCompute, pressed, emptyDisabled, all: visible().length,
      computeCount: kit.awsServicesOf("compute").length, swatches: document.querySelectorAll("#aws-light .swatches > div").length };
  });
  check(aws.light === aws.total && aws.dark === aws.total, `AWS: every asset has a card in both themes (${aws.light}/${aws.dark} of ${aws.total})`);
  check(aws.swatches === 30, `AWS: the palette shows 30 group colours (${aws.swatches})`);
  check(aws.tagOverflow.length === 0, `AWS: badge and status text fit their tags${aws.tagOverflow.length ? " -> " + aws.tagOverflow.join(", ") : ""}`);
  check(aws.onlyCompute && aws.compute === aws.computeCount * 2 && aws.pressed === "true", `AWS: the Compute filter shows only Compute cards (${aws.compute})`);
  check(aws.emptyDisabled, "AWS: groups without assets cannot be selected");
  check(aws.all === aws.total * 2, "AWS: 'Tất cả' shows every card again");
  for (const theme of ["light", "dark"]) {
    await page.locator(`#aws-${theme}`).screenshot({ path: `${OUT}/aws-${theme}.png` });
  }
  // The base is off by default and the toggle turns it on and off.
  const baseCount = () => page.evaluate(() => document.querySelectorAll('#aws [data-aws-base="true"]').length);
  const before = await baseCount();
  await page.locator("#aws-base").check();
  const on = await baseCount();
  const clippedOn = await page.evaluate(() => [...document.querySelectorAll("#aws svg.iso-svg")].filter((svg) => {
    const vb = svg.viewBox.baseVal;
    return [...svg.querySelectorAll(".iso-solids > g, .iso-overlay > g")].some((g) => {
      const b = g.getBBox();
      return b.x < -0.5 || b.y < -0.5 || b.x + b.width > vb.width + 0.5 || b.y + b.height > vb.height + 0.5;
    });
  }).length);
  await page.locator(`#aws-light`).screenshot({ path: `${OUT}/aws-light-base.png` });
  await page.locator("#aws-base").uncheck();
  const after = await baseCount();
  check(before === 0 && on === aws.total * 2 && after === 0, `AWS: no base by default, the toggle shows it (${before} -> ${on} -> ${after})`);
  check(clippedOn === 0, "AWS: nothing is clipped with the base on");
  await page.locator(".aws-filter").screenshot({ path: `${OUT}/aws-filter.png` });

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

  check(problems.length === 0, `console is clean${problems.length ? " -> " + problems.join(" | ") : ""}`);
} finally {
  await browser.close();
  server.close();
}

console.log(failures.length ? `\n${failures.length} check(s) failed` : "\nAll browser checks passed");
process.exit(failures.length ? 1 : 0);
