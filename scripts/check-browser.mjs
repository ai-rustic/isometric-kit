// Browser self-check (headless Chrome): load the showcase page, verify fonts,
// SVG bounds, pill labels, occlusion, step scenes, reduced-motion, and
// multi-pack catalog filtering, and capture verification screenshots.
//
//   node scripts/check-browser.mjs [outDir]
//
// Uses the system Chrome (CHROME_PATH or the usual install paths).

import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { startServer } from "./serve.mjs";

const OUT = process.argv[2] ?? "artifacts";
const CHROME = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
].find((p) => p && existsSync(p));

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

  await page.goto(`${base}/`);
  await page.waitForSelector("#specimen-grid .tile");
  await page.evaluate(async () => {
    await document.fonts.load("600 12px 'JetBrains Mono'", "người dùng");
    await document.fonts.ready;
  });
  const fontOk = await page.evaluate(() => document.fonts.check("600 12px 'JetBrains Mono'", "người dùng"));
  check(fontOk, "JetBrains Mono is loaded (with Vietnamese glyphs)");

  // 1 & 2. Render every catalog asset + showcase SVGs and check clipping, pill overflow, and service labels.
  const drawingAudit = await page.evaluate(async () => {
    const kit = await import("/src/index.js");
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:0;top:0;width:1200px;visibility:hidden;pointer-events:none;z-index:-1";
    document.body.appendChild(host);

    const checkSvg = (svg, name, badClipped, badOverflow) => {
      const vb = svg.viewBox.baseVal;
      for (const g of svg.querySelectorAll(".iso-solids > g, .iso-overlay > g, .iso-ground > g")) {
        const b = g.getBBox();
        if (b.width === 0 && b.height === 0) continue;
        const m = g.transform.baseVal.consolidate()?.matrix ?? { e: 0, f: 0 };
        const x0 = b.x + m.e, y0 = b.y + m.f;
        if (x0 < -0.5 || y0 < -0.5 || x0 + b.width > vb.width + 0.5 || y0 + b.height > vb.height + 0.5) {
          badClipped.push(`${name}: ${g.getAttribute("class")} ${g.dataset.isoItem ?? ""}`);
        }
      }
      for (const g of svg.querySelectorAll(".iso-pill")) {
        const rect = g.querySelectorAll("rect")[1]?.getBBox();
        const text = g.querySelector("text")?.getBBox();
        if (rect && text && text.x + text.width > rect.x + rect.width - 4) {
          badOverflow.push(`${name}: ${g.textContent}`);
        }
      }
    };

    const clipped = [];
    const overflow = [];
    const serviceLabels = [];

    for (const svg of document.querySelectorAll("svg.iso-svg")) {
      checkSvg(svg, svg.closest("[data-asset-id]")?.dataset.assetId ?? "showcase", clipped, overflow);
    }

    const packs = [
      { label: "base", catalog: kit.CATALOG, draw: kit.assetSVG, allowLabels: true },
      { label: "aws", catalog: kit.AWS_CATALOG, draw: kit.awsAssetSVG, allowLabels: false },
      { label: "azure", catalog: kit.AZURE_CATALOG, draw: kit.azureAssetSVG, allowLabels: false },
      { label: "gcp", catalog: kit.GCP_CATALOG, draw: kit.gcpAssetSVG, allowLabels: false },
      { label: "embedded", catalog: kit.EMBEDDED_CATALOG, draw: kit.embeddedAssetSVG, allowLabels: false },
    ];

    for (const pack of packs) {
      for (const name of Object.keys(pack.catalog)) {
        host.innerHTML = pack.draw(name, { idPrefix: `audit-${pack.label}-${name}` });
        const svg = host.querySelector("svg.iso-svg");
        checkSvg(svg, `${pack.label}/${name}`, clipped, overflow);
        if (!pack.allowLabels && svg.querySelector(".iso-pill, .iso-aws-badge, .iso-aws-status")) {
          serviceLabels.push(`${pack.label}/${name}`);
        }
      }
    }

    host.remove();
    return { clipped, overflow, serviceLabels };
  });
  check(drawingAudit.clipped.length === 0, `no drawing is clipped by its frame${drawingAudit.clipped.length ? " -> " + drawingAudit.clipped.slice(0, 6).join("; ") : ""}`);
  check(drawingAudit.overflow.length === 0, `label text fits its pill${drawingAudit.overflow.length ? " -> " + drawingAudit.overflow.join(", ") : ""}`);
  check(drawingAudit.serviceLabels.length === 0, `pack drawings carry no embedded labels${drawingAudit.serviceLabels.length ? " -> " + drawingAudit.serviceLabels.join(", ") : ""}`);

  // 2b. Every key pin of an Embedded component can be seen: its own contact is the topmost shape at the pin.
  // Only the pins marked `under` are covered by their own component, and each of those really is.
  const hiddenPins = await page.evaluate(async () => {
    const kit = await import("/src/index.js");
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:0;top:0;width:960px;background:#fff;z-index:9999";
    document.body.appendChild(host);
    const hidden = [];
    let seen = 0, under = 0;
    for (const [name, make] of Object.entries(kit.EMBEDDED_CATALOG)) {
      const item = make();
      const scene = kit.buildScene([item], { idPrefix: `pins-${name}`, padding: 10 });
      host.innerHTML = scene.svg;
      const svg = host.querySelector("svg");
      svg.style.cssText = "display:block;width:720px;height:auto";
      const box = svg.getBoundingClientRect(), k = box.width / scene.width;
      for (const { id, under: covered = false } of item.pins) {
        const [x, y] = scene.ctx.P(...kit.pinAt(item, id));
        const top = document.elementFromPoint(box.left + x * k, box.top + y * k);
        const visible = top?.closest("[data-pin]")?.dataset.pin === id;
        if (visible === covered) hidden.push(`${name} ${id} is ${visible ? "visible but marked under" : "hidden"}`);
        else if (covered) under++;
        else seen++;
      }
    }
    host.remove();
    return { hidden, seen, under };
  });
  check(hiddenPins.seen > 0 && hiddenPins.hidden.length === 0, `every key pin is visible (${hiddenPins.seen}) or marked as under its board (${hiddenPins.under})${hiddenPins.hidden.length ? " -> " + hiddenPins.hidden.slice(0, 8).join("; ") : ""}`);

  // 2c. The camera lens sits on its board, and the cable leaves the lower edge without touching the lens.
  const camera = await page.evaluate(async () => {
    const kit = await import("/src/index.js");
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:0;top:0;background:#fff;z-index:9999";
    host.innerHTML = kit.embeddedAssetSVG("embedded-sensors-camera-module");
    document.body.appendChild(host);
    host.querySelector("svg").style.cssText = "display:block;width:720px;height:auto";
    const box = (name) => host.querySelector(`.iso-${name}`)?.getBoundingClientRect();
    const [board, lens, cable] = ["board", "lens", "cable"].map(box);
    // Count the visible points of the lens with the cable, then without it: a cable in front would hide some.
    const visible = () => {
      let n = 0;
      for (let x = lens.left; x < lens.right; x += 4) for (let y = lens.top; y < lens.bottom; y += 4) if (document.elementFromPoint(x, y)?.closest(".iso-lens")) n++;
      return n;
    };
    let withCable = 0, alone = -1;
    if (lens && cable) {
      withCable = visible();
      host.querySelector(".iso-cable").style.display = "none";
      alone = visible();
    }
    host.remove();
    if (!board || !lens || !cable) return { onBoard: false, clear: false };
    return { onBoard: lens.left > board.left && lens.right < board.right && lens.top > board.top && lens.bottom < board.bottom, clear: alone > 100 && withCable === alone };
  });
  check(camera.onBoard, "the camera lens lies within its board");
  check(camera.clear, "the camera cable does not cover the lens");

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

  // 4. Step scene & reduced motion: mount secureMessage in both themes, test buttons, keyboard nav, and motion.
  await page.evaluate(async () => {
    const kit = await import("/src/index.js");
    const wrap = document.createElement("div");
    wrap.id = "scene-check-host";
    wrap.style.cssText = "position:fixed;left:24px;top:24px;width:1320px;display:grid;grid-template-columns:1fr 1fr;gap:16px;z-index:100;background:#fff;padding:12px;border-radius:12px";
    document.body.appendChild(wrap);
    for (const theme of ["light", "dark"]) {
      const sec = document.createElement("section");
      sec.id = `scene-check-${theme}`;
      sec.dataset.isoTheme = theme;
      sec.style.cssText = "background:var(--iso-paper);padding:12px;border-radius:10px";
      wrap.appendChild(sec);
      kit.mountStepScene(sec, kit.secureMessage, { idPrefix: `chk-${theme}-scene` });
    }
  });

  for (const theme of ["light", "dark"]) {
    const sec = page.locator(`#scene-check-${theme}`);
    for (let s = 1; s <= 3; s++) {
      if (s > 1) await sec.locator(".iso-btn--next").click();
      await page.waitForTimeout(1300);
      const state = await sec.evaluate((el) => {
        const svg = el.querySelector("svg");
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

  // 5. Motion is on by default and off under prefers-reduced-motion.
  const motion = () => page.evaluate(() => {
    const track = document.querySelector("#scene-check-host [data-track]");
    const flow = document.querySelector("#scene-check-host .iso-flow");
    return { transition: getComputedStyle(track).transitionDuration, animation: getComputedStyle(flow).animationName };
  });
  const normal = await motion();
  check(normal.transition !== "0s" && normal.animation !== "none", `motion runs normally (${normal.transition}, ${normal.animation})`);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await motion();
  check(reduced.transition === "0s" && reduced.animation === "none", `motion stops under prefers-reduced-motion (${reduced.transition}, ${reduced.animation})`);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => document.getElementById("scene-check-host")?.remove());

  // 6. The showcase page: each cloud pack has its own tab, pagination, search and group filter, in both themes.
  async function checkShowcaseTab({ pack, label, services, servicesOf, query, found, group = "databases" }) {
    await page.goto(`${base}/`);
    await page.locator(`.pack-tab[data-pack="${pack}"]`).click();
    const tiles = () => page.locator("#specimen-grid .tile").count();
    const want = await page.evaluate(async ([services, servicesOf, group]) => {
      const kit = await import("/src/index.js");
      return { all: kit[services].length, inGroup: kit[servicesOf](group).length };
    }, [services, servicesOf, group]);
    const pageCount = Math.min(48, want.all);
    const resultsText = (await page.locator("#results-count").textContent())?.trim() ?? "";
    check((await tiles()) === pageCount && (resultsText.includes(`of ${want.all}`) || resultsText.startsWith(`${want.all} of`)), `showcase: the ${label} tab paginates every ${label} asset (${await tiles()} shown, ${resultsText})`);
    await page.locator("#search-input").fill(query);
    await page.waitForFunction(() => document.querySelectorAll("#specimen-grid .tile").length === 1).catch(() => {});
    check((await page.locator("#specimen-grid .tile__name").allTextContents()).join() === found, `showcase: searching '${query}' in the ${label} tab finds ${found} only`);
    await page.locator("#search-clear").click();
    await page.locator("#group-filter-trigger").click();
    await page.locator(`#group-pop-grid [data-subgroup="${group}"]`).click();
    check((await tiles()) === want.inGroup, `showcase: the ${group} filter shows only its ${label} assets (${await tiles()} of ${want.inGroup})`);
    for (const theme of ["light", "dark"]) {
      if ((await page.locator("html").getAttribute("data-iso-theme")) !== theme) await page.locator("#global-theme-toggle").click();
      check((await page.locator("html").getAttribute("data-iso-theme")) === theme, `showcase: the ${theme} theme is on for ${label}`);
      await page.locator("#catalog").screenshot({ path: `${OUT}/showcase-${pack}-${group}-${theme}.png` });
    }
  }
  await checkShowcaseTab({ pack: "aws", label: "AWS", services: "AWS_SERVICES", servicesOf: "awsServicesOf", query: "keyspaces", found: "Amazon Keyspaces" });
  await checkShowcaseTab({ pack: "azure", label: "Azure", services: "AZURE_SERVICES", servicesOf: "azureServicesOf", query: "cosmos", found: "Azure Cosmos DB" });
  await checkShowcaseTab({ pack: "gcp", label: "Google Cloud", services: "GCP_SERVICES", servicesOf: "gcpServicesOf", query: "bigtable", found: "Bigtable" });
  await checkShowcaseTab({ pack: "embedded", label: "Embedded", services: "EMBEDDED_COMPONENTS", servicesOf: "embeddedComponentsOf", query: "hc-sr04", found: "Ultrasonic Sensor", group: "sensors" });

  // 7. Embedded components: search by pin, the pin table, and pin dots that never reach the exported SVG.
  await page.goto(`${base}/`);
  await page.locator('.pack-tab[data-pack="embedded"]').click();
  const names = async (query) => { await page.locator("#search-input").fill(query); await page.waitForTimeout(250); return (await page.locator("#specimen-grid .tile__name").allTextContents()).join(); };
  check((await names("r/w")) === "LCD Display", "showcase: an Embedded component is found by a pin name such as R/W");
  check((await names("cloud")) === "", "showcase: Embedded components do not match 'cloud'");
  const open = async (pack, query) => {
    await page.goto(`${base}/`);
    await page.locator(`.pack-tab[data-pack="${pack}"]`).click();
    await page.locator("#search-input").fill(query);
    await page.waitForFunction(() => document.querySelectorAll("#specimen-grid .tile").length === 1);
    await page.locator("#specimen-grid .tile").click();
    await page.waitForSelector("#inspector-stage svg");
  };
  await open("embedded", "devkitc");
  const pinCount = await page.evaluate(async () => (await import("/src/index.js")).embeddedEsp32.meta.pins.length);
  const firstRow = (await page.locator("#inspector-pins tbody tr").first().innerText()).split(/\s+/).join(" ");
  check((await page.locator("#inspector-pins tbody tr").count()) === pinCount && firstRow.startsWith("3V3 power -13, -18.5, 0"), `showcase: the inspector lists all ${pinCount} key pins (first: ${firstRow})`);
  check((await page.locator("#inspector-stage .pin-dot").count()) === 0, "showcase: pin dots are off at first");
  await page.locator("#inspector-pins-toggle").click();
  check((await page.locator("#inspector-stage .pin-dot").count()) === pinCount * 2, "showcase: Show pins marks every key pin in both previews");
  for (const theme of ["light", "dark"]) {
    if ((await page.locator("html").getAttribute("data-iso-theme")) !== theme) await page.evaluate(() => document.getElementById("global-theme-toggle").click());
    await page.screenshot({ path: `${OUT}/inspector-pins-${theme}.png` });
  }
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#inspector-copy-svg").click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  check(copied.startsWith("<svg") && !copied.includes("pin-dot"), "showcase: the copied SVG has no pin dots while they are shown");
  await page.setViewportSize({ width: 390, height: 844 });
  check(await page.evaluate(() => { const d = document.querySelector("#inspector-pins").closest(".drawer__body"); return d.scrollWidth <= d.clientWidth + 1; }), "showcase: the pin table fits a phone");
  await page.locator("#inspector-pins").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/inspector-pins-phone.png` });
  await page.setViewportSize({ width: 1400, height: 1000 });
  await open("embedded", "solderless");
  check((await page.locator("#inspector-pins-wrap").innerText()).includes("No electrical pins") && !(await page.locator("#inspector-pins-toggle").isVisible()), "showcase: the breadboard says it has no electrical pins");
  await open("aws", "keyspaces");
  check(!(await page.locator("#inspector-pins-wrap").isVisible()), "showcase: cloud services show no pin section");

  // 8. The AI agent skills section: ways in, links, copy buttons, and layout at three widths in both themes.
  const REPO = "https://github.com/ai-rustic/isometric-skills";
  const INSTALL = ["/plugin marketplace add ai-rustic/isometric-skills", "/plugin install isometric-skills@isometric-skills"];
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  const skillsInView = () => page.waitForFunction(() => {
    const top = document.querySelector("#skills")?.getBoundingClientRect().top;
    return top !== undefined && top >= -2 && top < innerHeight / 2;
  }, null, { timeout: 3000 }).then(() => true, () => false);
  await page.goto(`${base}/`);
  const order = await page.evaluate(() => [...document.querySelectorAll("main > section")].map((s) => s.id).slice(-2).join());
  check(order === "scenes,skills", `skills: the section comes after Scenes and before the footer (${order})`);
  if (order === "scenes,skills") {
    await page.locator('.topnav a[href="#skills"]').click();
    check(await skillsInView(), "skills: the navigation item leads to the section");

    await page.goto(`${base}/`);
    check(!(await page.locator('#empty-state a[href="#skills"]').isVisible()), "skills: the no-results link is hidden while assets are listed");
    await page.locator("#search-input").fill("zzz-no-such-asset");
    const ask = page.locator('#empty-state a[href="#skills"]');
    await ask.waitFor({ state: "visible" });
    check((await page.locator("#empty-state .btn--primary").allTextContents()).join() === "Reset filters", "skills: Reset filters stays the only primary button when nothing matches");
    await page.locator("#empty-state").screenshot({ path: `${OUT}/skills-no-results.png` });
    await ask.click();
    check(await skillsInView(), "skills: the no-results link leads to the section");

    const links = await page.evaluate((repo) => [...document.querySelectorAll(`a[href^="${repo}"]`)].map((a) => ({
      place: a.closest("footer") ? "footer" : a.closest("#skills") ? "section" : "other", href: a.href, safe: a.target !== "_blank" || a.relList.contains("noopener"),
    })), REPO);
    check(links.some((l) => l.place === "footer" && l.href === REPO) && links.some((l) => l.place === "section" && l.href === REPO), "skills: the section and the footer link to the skill repository");
    check(links.every((l) => l.safe), "skills: links that open a new tab use rel=noopener");
    check((await page.locator('a[href*="ai-rustic/isometric-kit"]').count()) === 0, "skills: no link to the private isometric-kit repository");

    // Default tab is universal `npx skills`; switching to Claude Code via keyboard ArrowRight reveals the 2 numbered plugin steps.
    const ADD = 'npx skills add ai-rustic/isometric-skills --skill "*"';
    const PROMPT = "Draw an isometric laptop, a floating cloud, and a three-tier database. Give me light and dark SVGs.";
    const picker = page.getByRole("tablist", { name: "Choose install method" });
    check((await picker.getByRole("tab").allTextContents()).join() === "npx skills,Claude Code", "skills: the visitor can choose between npx skills and Claude Code");

    await page.evaluate(() => navigator.clipboard.writeText(""));
    const cliCopy = page.getByRole("button", { name: "Copy npx skills install command" });
    await cliCopy.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => !document.querySelector("#toast").hidden);
    check((await clipboard()) === ADD, "skills: universal npx skills copy button works from the keyboard");
    check((await page.locator("#toast").textContent()).startsWith("Copied"), "skills: npx skills copy confirms with toast");
    check((await cliCopy.textContent()).trim() === "Copied", "skills: copy button confirms in place");
    await page.evaluate(() => { document.querySelector("#toast").hidden = true; });

    // Switch to Claude Code using ArrowRight roving tabindex
    const cliTab = picker.getByRole("tab", { name: "npx skills" });
    await cliTab.focus();
    await page.keyboard.press("ArrowRight");
    const claudeTab = picker.getByRole("tab", { name: "Claude Code" });
    check((await claudeTab.getAttribute("aria-selected")) === "true", "skills: ArrowRight switches to the Claude Code tab");

    for (const [idx, want] of INSTALL.entries()) {
      await page.evaluate(() => navigator.clipboard.writeText(""));
      const name = `Copy step ${idx + 1} of 2 command`;
      const button = page.getByRole("button", { name });
      await button.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => !document.querySelector("#toast").hidden);
      check((await clipboard()) === want, `skills: '${name}' works from the keyboard and copies the exact text`);
      check((await page.locator("#toast").textContent()).includes(`step ${idx + 1}`), `skills: '${name}' confirms the step number`);
      check(await page.locator(`[data-skill-step="${idx}"]`).evaluate((el) => el.classList.contains("is-done")), `skills: step ${idx + 1} badge marks complete after copy`);
      await page.evaluate(() => { document.querySelector("#toast").hidden = true; });
    }

    // Copy example prompt
    await page.evaluate(() => navigator.clipboard.writeText(""));
    await page.getByRole("button", { name: "Copy example prompt" }).click();
    await page.waitForFunction(() => !document.querySelector("#toast").hidden);
    check((await clipboard()) === PROMPT, "skills: Copy prompt copies the exact trial-run prompt");
    await page.evaluate(() => { document.querySelector("#toast").hidden = true; });

    // Local Light / Split / Dark split-curtain comparison
    const skillsStage = page.locator("#skills-curtain-stage");
    await page.locator('#skills [data-skills-split="92"]').click();
    check((await skillsStage.evaluate((el) => el.style.getPropertyValue("--split").trim())) === "92%", "skills: Light preset moves the split curtain to 92%");
    await page.locator('#skills [data-skills-split="8"]').click();
    check((await skillsStage.evaluate((el) => el.style.getPropertyValue("--split").trim())) === "8%", "skills: Dark preset moves the split curtain to 8%");
    await page.locator('#skills [data-skills-split="50"]').click();
    check((await skillsStage.evaluate((el) => el.style.getPropertyValue("--split").trim())) === "50%", "skills: Split preset restores the split curtain to 50%");

    await cliTab.click();
    await page.setViewportSize({ width: 1440, height: 1000 });
    const equalH = await page.evaluate(() => {
      const cards = document.querySelector(".skills__cards").getBoundingClientRect();
      const stage = document.querySelector("#skills-curtain-stage").getBoundingClientRect();
      return Math.abs(cards.top - stage.top) <= 1 && Math.abs(cards.height - stage.height) <= 1;
    });
    check(equalH, "skills: desktop asset preview card matches combined install + prompt cards height");
    await page.setViewportSize({ width: 375, height: 1300 });
    check(await page.evaluate(() => { const box = document.querySelector("#skills .codebox"); return box.scrollWidth <= box.clientWidth && document.documentElement.scrollWidth <= innerWidth; }), "skills: install command fits a 375px phone");
    await page.setViewportSize({ width: 1440, height: 1000 });

    for (const theme of ["light", "dark"]) {
      if ((await page.locator("html").getAttribute("data-iso-theme")) !== theme) await page.locator("#global-theme-toggle").click();
      for (const width of [375, 768, 830, 1440]) {
        await page.setViewportSize({ width, height: 1300 }); // tall enough to keep the sticky top bar out of the screenshot
        await page.evaluate(() => { document.activeElement?.blur(); document.querySelector("#skills").scrollIntoView({ block: "end", behavior: "instant" }); });
        await page.waitForFunction(() => [...document.querySelectorAll("#skills img")].every((i) => i.complete && i.naturalWidth > 0)).catch(() => {});
        const fit = await page.evaluate(() => {
          const images = [...document.querySelectorAll("#skills img")];
          const cut = [...document.querySelectorAll("#skills *")].filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); });
          return { page: document.documentElement.scrollWidth <= innerWidth, cut: cut.length, shown: images.map((i) => (i.naturalWidth > 0 ? i.getAttribute("src") : "broken")).join(",") };
        });
        check(fit.page && fit.cut === 0, `skills: nothing overflows at ${width}px in the ${theme} theme`);
        check(fit.shown.includes(".light.svg") && fit.shown.includes(".dark.svg") && !fit.shown.includes("broken"), `skills: both light and dark SVGs load cleanly at ${width}px (${fit.shown})`);
        await page.locator("#skills").screenshot({ path: `${OUT}/skills-${theme}-${width}.png` });
      }
    }
    await page.setViewportSize({ width: 1400, height: 1000 });
  }

  check(problems.length === 0, `console is clean${problems.length ? " -> " + problems.join(" | ") : ""}`);
} finally {
  await browser.close();
  server.close();
}

console.log(failures.length ? `\n${failures.length} check(s) failed` : "\nAll browser checks passed");
process.exit(failures.length ? 1 : 0);
