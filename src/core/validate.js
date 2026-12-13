/**
 * Fast, browser-free static validator for isometric scenes.
 * Catches geometry collisions, overlapping labels, wire/under-pin layer bugs,
 * duplicate IDs, and malformed items in milliseconds — designed for both
 * developer tests and AI coding agent self-check loops.
 */

import { createContext } from "./context.js";
import { measure } from "./scene.js";

/**
 * @typedef {object} ValidationIssue
 * @property {"error"|"warning"} severity
 * @property {string} code
 * @property {string} message
 * @property {string[]} [items] involved item ids or labels
 * @property {Record<string, any>} [details] structured diagnostic data
 */

/**
 * @typedef {object} ValidationResult
 * @property {boolean} ok true when there are zero errors (warnings may still exist)
 * @property {ValidationIssue[]} errors
 * @property {ValidationIssue[]} warnings
 * @property {{ total: number, solids: number, ground: number, overlay: number, width: number, height: number }} stats
 */

const layerOf = (it) => it.layer ?? (it.box ? "solid" : "overlay");

function itemLabel(it, idx) {
  return it?.id ? `${it.kind ?? "item"}#${it.id}` : `${it?.kind ?? "item"}[${idx}]`;
}

function stepsOverlap(a, b) {
  if (!a?.steps?.length || !b?.steps?.length) return true;
  return a.steps.some((s) => b.steps.includes(s));
}

function boxOverlap3D(a, b, eps = 0.5) {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.d, b.y + b.d) - Math.max(a.y, b.y);
  const oz = Math.min(a.z + a.h, b.z + b.h) - Math.max(a.z, b.z);
  if (ox > eps && oy > eps && oz > eps) {
    return [Math.round(ox * 100) / 100, Math.round(oy * 100) / 100, Math.round(oz * 100) / 100];
  }
  return null;
}

function rectOverlap2D(a, b, margin = 0) {
  const ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + margin * 2;
  const oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + margin * 2;
  if (ox > 0.5 && oy > 0.5) {
    return [Math.round(ox * 100) / 100, Math.round(oy * 100) / 100];
  }
  return null;
}

function pointNear(a, b, tol = 1.5) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  const dx = (a[0] ?? 0) - (b[0] ?? 0);
  const dy = (a[1] ?? 0) - (b[1] ?? 0);
  const dz = (a[2] ?? 0) - (b[2] ?? 0);
  return Math.hypot(dx, dy, dz) <= tol;
}

/**
 * Validates a scene item list without needing a browser.
 * @param {object|object[]} rawItems single item or list of items
 * @param {object} [opts]
 * @param {number} [opts.overlapEpsilon] minimum 3D box overlap in world units to warn (default 0.5)
 * @param {number} [opts.labelGap] minimum screen px gap between labels (default 0)
 * @param {boolean} [opts.checkElectrical] flag obvious electrical wiring mistakes such as direct power-to-ground shorts (default false)
 * @returns {ValidationResult}
 */
export function validateScene(rawItems, opts = {}) {
  const eps = opts.overlapEpsilon ?? 0.5;
  const labelGap = opts.labelGap ?? 0;
  const checkElectrical = Boolean(opts.checkElectrical);
  const flat = (Array.isArray(rawItems) ? rawItems : [rawItems]).flat(Infinity).filter((v) => v != null && v !== false);

  /** @type {ValidationIssue[]} */
  const errors = [];
  /** @type {ValidationIssue[]} */
  const warnings = [];
  const validItems = [];

  const idMap = new Map();
  let solidCount = 0, groundCount = 0, overlayCount = 0;

  for (let i = 0; i < flat.length; i++) {
    const it = flat[i];
    const label = itemLabel(it, i);
    if (typeof it !== "object" || typeof it.render !== "function") {
      errors.push({ severity: "error", code: "invalid-item", message: `Item at index ${i} is not a valid scene item (missing render()).`, items: [label] });
      continue;
    }
    if (!it.box && typeof it.bounds !== "function") {
      errors.push({ severity: "error", code: "missing-bounds", message: `${label} has neither a 3D box nor a bounds() function.`, items: [label] });
      continue;
    }
    if (it.box) {
      const vals = [it.box.x, it.box.y, it.box.z, it.box.w, it.box.d, it.box.h];
      if (!vals.every((n) => typeof n === "number" && Number.isFinite(n))) {
        errors.push({ severity: "error", code: "non-finite-box", message: `${label} has non-finite box coordinates.`, items: [label], details: { box: it.box } });
        continue;
      }
    }
    if (it.id) {
      if (idMap.has(it.id)) {
        warnings.push({ severity: "warning", code: "duplicate-id", message: `Duplicate item id "${it.id}".`, items: [idMap.get(it.id), label] });
      } else {
        idMap.set(it.id, label);
      }
    }
    const layer = layerOf(it);
    if (layer === "solid") solidCount++;
    else if (layer === "ground") groundCount++;
    else overlayCount++;
    validItems.push({ item: it, index: i, label, layer });
  }

  // 1. Check 3D bounding-box intersections among solids.
  const solids = validItems.filter((e) => e.layer === "solid" && e.item.box);
  for (let i = 0; i < solids.length; i++) {
    for (let j = i + 1; j < solids.length; j++) {
      const a = solids[i], b = solids[j];
      if (!stepsOverlap(a.item, b.item)) continue;
      const ov = boxOverlap3D(a.item.box, b.item.box, eps);
      if (ov) {
        warnings.push({
          severity: "warning",
          code: "solid-overlap",
          message: `Solids ${a.label} and ${b.label} intersect in 3D by [${ov.join(", ")}] world units (may cause painter's depth-sort artifacts).`,
          items: [a.label, b.label],
          details: { overlap: ov, boxA: a.item.box, boxB: b.item.box },
        });
      }
    }
  }

  // 2. Check screen-space overlap among pill and badge annotations.
  const probe = createContext();
  const labels = validItems.filter((e) => (e.item.kind === "pill" || e.item.kind === "badge") && typeof e.item.bounds === "function");
  const labelBounds = labels.map((e) => ({ entry: e, rect: e.item.bounds(probe) }));
  for (let i = 0; i < labelBounds.length; i++) {
    for (let j = i + 1; j < labelBounds.length; j++) {
      const a = labelBounds[i], b = labelBounds[j];
      if (!stepsOverlap(a.entry.item, b.entry.item)) continue;
      const ov = rectOverlap2D(a.rect, b.rect, labelGap);
      if (ov) {
        warnings.push({
          severity: "warning",
          code: "label-overlap",
          message: `Labels ${a.entry.label} and ${b.entry.label} overlap on screen by [${ov.join(", ")}] px.`,
          items: [a.entry.label, b.entry.label],
          details: { overlapPx: ov },
        });
      }
    }
  }

  // 3. Collect all pins on placed hardware components for under-pin and electrical checks.
  const allPins = [];
  const underPins = [];
  for (const e of validItems) {
    if (!e.item.pins?.length || !e.item.box) continue;
    const { x, y, z, w, d } = e.item.box;
    for (const p of e.item.pins) {
      const rec = {
        owner: e.label,
        pinId: p.id,
        kind: p.kind,
        under: Boolean(p.under),
        world: [x + w / 2 + p.at[0], y + d / 2 + p.at[1], z + p.at[2]],
      };
      allPins.push(rec);
      if (p.under) underPins.push(rec);
    }
  }

  // 4. Check links (arrows & wires) for zero length, wire-over-under-pin, and optional electrical checks.
  for (const e of validItems) {
    if ((e.item.kind === "arrow" || e.item.kind === "wire") && Array.isArray(e.item.endpoints)) {
      const [from, to] = e.item.endpoints;
      if (!Array.isArray(from) || !Array.isArray(to)) continue;
      if (![...from, ...to].every((n) => typeof n === "number" && Number.isFinite(n))) {
        errors.push({ severity: "error", code: "non-finite-endpoint", message: `${e.label} has non-finite endpoint coordinates.`, items: [e.label] });
        continue;
      }
      if (pointNear(from, to, 0.5)) {
        warnings.push({ severity: "warning", code: "zero-length-link", message: `${e.label} starts and ends at virtually the same point.`, items: [e.label] });
      }
      if (e.item.kind === "wire" && e.layer !== "ground" && underPins.length) {
        for (const up of underPins) {
          if (pointNear(from, up.world) || pointNear(to, up.world)) {
            warnings.push({
              severity: "warning",
              code: "wire-over-under-pin",
              message: `${e.label} connects to under-board pin "${up.pinId}" on ${up.owner} while on layer "${e.layer}". Set layer: "ground" (or use wirePins()) so the wire runs under the board.`,
              items: [e.label, up.owner],
              details: { pinId: up.pinId, owner: up.owner },
            });
            break;
          }
        }
      }
      if (checkElectrical && e.item.kind === "wire" && allPins.length) {
        const hitFrom = allPins.find((p) => pointNear(from, p.world));
        const hitTo = allPins.find((p) => pointNear(to, p.world));
        if (hitFrom && hitTo) {
          if ((hitFrom.kind === "power" && hitTo.kind === "ground") || (hitFrom.kind === "ground" && hitTo.kind === "power")) {
            warnings.push({
              severity: "warning",
              code: "power-ground-short",
              message: `${e.label} connects ${hitFrom.kind} pin "${hitFrom.pinId}" (${hitFrom.owner}) directly to ${hitTo.kind} pin "${hitTo.pinId}" (${hitTo.owner}).`,
              items: [e.label, hitFrom.owner, hitTo.owner],
              details: { from: hitFrom.pinId, to: hitTo.pinId },
            });
          } else if (hitFrom.owner === hitTo.owner && hitFrom.pinId !== hitTo.pinId) {
            warnings.push({
              severity: "warning",
              code: "self-loop-wire",
              message: `${e.label} connects two pins ("${hitFrom.pinId}" and "${hitTo.pinId}") on the same component ${hitFrom.owner}.`,
              items: [e.label, hitFrom.owner],
              details: { from: hitFrom.pinId, to: hitTo.pinId },
            });
          }
        }
      }
    }
  }

  const b = validItems.length ? measure(validItems.map((e) => e.item), probe) : [0, 0, 0, 0];
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      total: validItems.length,
      solids: solidCount,
      ground: groundCount,
      overlay: overlayCount,
      width: Math.ceil(b[2] - b[0]),
      height: Math.ceil(b[3] - b[1]),
    },
  };
}
