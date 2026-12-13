/**
 * Semantic layout, anchoring, and connection helpers.
 * Reduces manual 3D coordinate math for both developers and AI coding agents:
 *
 *   anchor(item, "top")                  -> [x, y, z] world point on a face/corner
 *   placeNextTo(ref, factory, opts)      -> place item relative to another item's box
 *   rowLayout(specs, opts)               -> lay out a row along +x or +y without collisions
 *   gridLayout(specs, opts)              -> lay out a clean 2D isometric grid
 *   connect(fromItem, toItem, opts)      -> dashed arrow with automatic face anchors
 *   wirePins(a, pinA, b, pinB, opts)     -> jumper wire with automatic ground layer for `under` pins
 *   labelFor(item, text, opts)           -> pill label anchored cleanly above or below an item
 *   zoneAround(items, opts)              -> floor zone mat sized automatically around items
 */

import { arrow, pill, wire, zone } from "../assets/annotations.js";
import { pinAt } from "../assets/shared/pins.js";

/**
 * @typedef {"center"|"top"|"bottom"|"front"|"back"|"left"|"right"|"head"|"top-front"|"top-right"|"bottom-front"} AnchorName
 */

/**
 * Returns a world point `[x, y, z]` on an item's bounding box.
 * Coordinate convention: `+x` down-right, `+y` down-left, `+z` up.
 * Visible faces: `top` (+z), `front` (+y, left screen face), `right` (+x, right screen face).
 * @param {{ box?: { x: number, y: number, z: number, w: number, d: number, h: number }, head?: number[] }} item
 * @param {AnchorName} [face]
 * @param {[number, number, number]} [offset] optional `[dx, dy, dz]` world offset
 * @returns {[number, number, number]}
 */
export function anchor(item, face = "center", offset = [0, 0, 0]) {
  if (face === "head" && Array.isArray(item?.head)) {
    return [item.head[0] + offset[0], item.head[1] + offset[1], item.head[2] + offset[2]];
  }
  const b = item?.box;
  if (!b) throw new Error(`anchor(): item has no 3D bounding box`);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.d / 2;
  const cz = b.z + b.h / 2;
  /** @type {Record<string, [number, number, number]>} */
  const map = {
    center: [cx, cy, cz],
    top: [cx, cy, b.z + b.h],
    bottom: [cx, cy, b.z],
    head: [cx, cy, b.z + b.h],
    front: [cx, b.y + b.d, cz],
    back: [cx, b.y, cz],
    left: [b.x, cy, cz],
    right: [b.x + b.w, cy, cz],
    "top-front": [cx, b.y + b.d, b.z + b.h],
    "top-right": [b.x + b.w, cy, b.z + b.h],
    "bottom-front": [cx, b.y + b.d, b.z],
  };
  const pt = map[face];
  if (!pt) throw new Error(`Unknown anchor "${face}". Use one of: ${Object.keys(map).join(", ")}`);
  return [pt[0] + offset[0], pt[1] + offset[1], pt[2] + offset[2]];
}

/**
 * Measures the natural bounding box and anchor delta of a factory when called at (0, 0, 0).
 * Correctly handles both corner-origin items (e.g. `serverRack`) and centre-origin items (`character`).
 * @param {(o?: any) => any} factory
 * @param {object} [opts]
 */
function measureFactory(factory, opts = {}) {
  const probe = factory({ ...opts, x: 0, y: 0, z: 0 });
  const b = probe.box ?? { x: 0, y: 0, z: 0, w: 56, d: 56, h: 30 };
  return { box: b, dx: -b.x, dy: -b.y, dz: -b.z };
}

/**
 * Places a new item relative to a reference item's bounding box.
 * @param {{ box: { x: number, y: number, z: number, w: number, d: number, h: number } }} refItem
 * @param {(o?: any) => any} factory
 * @param {object} [opts]
 * @param {"+x"|"-x"|"+y"|"-y"|"+z"|"-z"} [opts.direction] axis direction from `refItem` (default "+x")
 * @param {number} [opts.gap] gap in world units between bounding boxes (default 48)
 * @param {"start"|"center"|"end"} [opts.align] cross-axis alignment (default "center")
 * @param {object} [opts.props] options passed to `factory`
 */
export function placeNextTo(refItem, factory, opts = {}) {
  if (!refItem?.box) throw new Error("placeNextTo(): reference item has no 3D bounding box");
  const direction = opts.direction ?? "+x";
  const gap = opts.gap ?? 48;
  const align = opts.align ?? "center";
  const props = opts.props ?? {};
  const rb = refItem.box;
  const m = measureFactory(factory, props);
  const nb = m.box;

  const alignCoord = (refStart, refSize, newSize) =>
    align === "start" ? refStart : align === "end" ? refStart + refSize - newSize : refStart + (refSize - newSize) / 2;

  let bx = rb.x, by = rb.y, bz = rb.z;
  if (direction === "+x") {
    bx = rb.x + rb.w + gap;
    by = alignCoord(rb.y, rb.d, nb.d);
  } else if (direction === "-x") {
    bx = rb.x - gap - nb.w;
    by = alignCoord(rb.y, rb.d, nb.d);
  } else if (direction === "+y") {
    by = rb.y + rb.d + gap;
    bx = alignCoord(rb.x, rb.w, nb.w);
  } else if (direction === "-y") {
    by = rb.y - gap - nb.d;
    bx = alignCoord(rb.x, rb.w, nb.w);
  } else if (direction === "+z") {
    bx = alignCoord(rb.x, rb.w, nb.w);
    by = alignCoord(rb.y, rb.d, nb.d);
    bz = rb.z + rb.h + gap;
  } else if (direction === "-z") {
    bx = alignCoord(rb.x, rb.w, nb.w);
    by = alignCoord(rb.y, rb.d, nb.d);
    bz = rb.z - gap - nb.h;
  } else {
    throw new Error(`Unknown direction "${direction}". Use one of: +x, -x, +y, -y, +z, -z`);
  }

  return factory({ ...props, x: bx + m.dx, y: by + m.dy, ...(bz !== 0 ? { z: bz + m.dz } : {}) });
}

/**
 * Normalizes a layout entry (`factory` or `{ factory, props }` or `[factory, props]`).
 * @param {any} spec
 */
function normalizeSpec(spec) {
  if (typeof spec === "function") return { factory: spec, props: {} };
  if (Array.isArray(spec)) return { factory: spec[0], props: spec[1] ?? {} };
  if (spec && typeof spec.factory === "function") return { factory: spec.factory, props: spec.props ?? {} };
  throw new Error("Layout spec must be a factory function, [factory, props], or { factory, props }");
}

/**
 * Arranges items in a non-overlapping row along `+x` or `+y`.
 * @param {Array<Function | [Function, object] | { factory: Function, props?: object }>} specs
 * @param {object} [opts]
 * @param {number} [opts.x] start x (default 0)
 * @param {number} [opts.y] start y (default 0)
 * @param {number} [opts.z] elevation z (default 0)
 * @param {"x"|"y"} [opts.axis] primary axis (default "x")
 * @param {number} [opts.gap] spacing between items in world units (default 48)
 * @param {"start"|"center"|"end"} [opts.align] cross-axis alignment (default "center")
 * @returns {any[]}
 */
export function rowLayout(specs, opts = {}) {
  const x = opts.x ?? 0, y = opts.y ?? 0, z = opts.z ?? 0;
  const axis = opts.axis ?? "x";
  const gap = opts.gap ?? 48;
  const align = opts.align ?? "center";
  const entries = specs.map((s) => {
    const n = normalizeSpec(s);
    return { ...n, m: measureFactory(n.factory, n.props) };
  });
  const maxCross = entries.reduce((acc, e) => Math.max(acc, axis === "x" ? e.m.box.d : e.m.box.w), 0);
  const out = [];
  let cursor = axis === "x" ? x : y;
  for (const e of entries) {
    const crossSize = axis === "x" ? e.m.box.d : e.m.box.w;
    const crossOff = align === "start" ? 0 : align === "end" ? maxCross - crossSize : (maxCross - crossSize) / 2;
    const bx = axis === "x" ? cursor : x + crossOff;
    const by = axis === "x" ? y + crossOff : cursor;
    out.push(e.factory({ ...e.props, x: bx + e.m.dx, y: by + e.m.dy, ...(z !== 0 ? { z: z + e.m.dz } : {}) }));
    cursor += (axis === "x" ? e.m.box.w : e.m.box.d) + gap;
  }
  return out;
}

/**
 * Arranges items in a non-overlapping 2D isometric grid.
 * @param {Array<Function | [Function, object] | { factory: Function, props?: object }>} specs
 * @param {object} [opts]
 * @param {number} [opts.cols] number of columns along +x (default 3)
 * @param {number} [opts.x] start x (default 0)
 * @param {number} [opts.y] start y (default 0)
 * @param {number} [opts.gapX] gap along +x (default 48)
 * @param {number} [opts.gapY] gap along +y (default 48)
 * @returns {any[]}
 */
export function gridLayout(specs, opts = {}) {
  const cols = Math.max(1, Math.round(opts.cols ?? 3));
  const x0 = opts.x ?? 0, y0 = opts.y ?? 0;
  const gapX = opts.gapX ?? 48, gapY = opts.gapY ?? 48;
  const entries = specs.map((s) => {
    const n = normalizeSpec(s);
    return { ...n, m: measureFactory(n.factory, n.props) };
  });
  const rows = Math.ceil(entries.length / cols);
  const colW = new Array(cols).fill(0);
  const rowD = new Array(rows).fill(0);
  entries.forEach((e, idx) => {
    const c = idx % cols, r = Math.floor(idx / cols);
    colW[c] = Math.max(colW[c], e.m.box.w);
    rowD[r] = Math.max(rowD[r], e.m.box.d);
  });
  const colX = [];
  let cx = x0;
  for (let c = 0; c < cols; c++) { colX.push(cx); cx += colW[c] + gapX; }
  const rowY = [];
  let cy = y0;
  for (let r = 0; r < rows; r++) { rowY.push(cy); cy += rowD[r] + gapY; }

  return entries.map((e, idx) => {
    const c = idx % cols, r = Math.floor(idx / cols);
    const bx = colX[c] + (colW[c] - e.m.box.w) / 2;
    const by = rowY[r] + (rowD[r] - e.m.box.d) / 2;
    return e.factory({ ...e.props, x: bx + e.m.dx, y: by + e.m.dy });
  });
}

/**
 * Picks clean facing anchors between two items based on their relative vector.
 * @param {{ box: { x: number, y: number, z: number, w: number, d: number, h: number } }} a
 * @param {{ box: { x: number, y: number, z: number, w: number, d: number, h: number } }} b
 * @returns {[AnchorName, AnchorName]}
 */
function autoAnchors(a, b) {
  const ac = anchor(a, "center"), bc = anchor(b, "center");
  const dx = bc[0] - ac[0], dy = bc[1] - ac[1];
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? ["right", "left"] : ["left", "right"];
  }
  return dy >= 0 ? ["front", "back"] : ["back", "front"];
}

/**
 * Connects two placed items with a dashed `arrow()`, choosing facing anchors automatically.
 * @param {any} fromItem
 * @param {any} toItem
 * @param {object} [opts]
 * @param {AnchorName} [opts.fromAnchor]
 * @param {AnchorName} [opts.toAnchor]
 * @param {number} [opts.lift] arch height in world z (default 14)
 * @param {number} [opts.gap] trim gap in px at each end (default 10)
 * @param {string} [opts.tone] stroke colour token
 * @param {boolean} [opts.flow] animate dashes
 * @param {"ground"|"overlay"} [opts.layer] default "overlay"
 * @param {number[]} [opts.steps]
 * @param {string} [opts.id]
 * @param {string} [opts.attrs]
 */
export function connect(fromItem, toItem, opts = {}) {
  const [autoFrom, autoTo] = autoAnchors(fromItem, toItem);
  const from = anchor(fromItem, opts.fromAnchor ?? autoFrom);
  const to = anchor(toItem, opts.toAnchor ?? autoTo);
  return arrow({
    from,
    to,
    lift: opts.lift ?? 14,
    gap: opts.gap ?? 10,
    tone: opts.tone,
    flow: opts.flow,
    layer: opts.layer ?? "overlay",
    steps: opts.steps,
    id: opts.id,
    attrs: opts.attrs,
  });
}

/**
 * Connects two pins of placed Embedded components with a jumper `wire()`.
 * Automatically places the wire on `layer: "ground"` when either pin is marked
 * `under: true` (unless `opts.layer` is explicitly set), and picks a standard
 * electronics cable colour when `opts.tone` is omitted (`power` -> red,
 * `ground` -> charcoal, signal/passive -> blue).
 * @param {any} fromItem
 * @param {string} fromPin
 * @param {any} toItem
 * @param {string} toPin
 * @param {object} [opts]
 * @param {"female-female"|"male-male"|"male-female"|"female-male"} [opts.ends]
 * @param {number} [opts.lift]
 * @param {number[][]} [opts.via] optional world waypoints `[x, y, z][]` for routed wires
 * @param {number} [opts.cornerRadius] screen-space corner radius for `via` waypoints
 * @param {string} [opts.tone]
 * @param {"ground"|"overlay"} [opts.layer]
 * @param {number[]} [opts.steps]
 * @param {string} [opts.id]
 * @param {string} [opts.attrs]
 */
export function wirePins(fromItem, fromPin, toItem, toPin, opts = {}) {
  const from = pinAt(fromItem, fromPin);
  const to = pinAt(toItem, toPin);
  const pA = fromItem.pins?.find((p) => p.id === fromPin);
  const pB = toItem.pins?.find((p) => p.id === toPin);
  const hasUnder = Boolean(pA?.under || pB?.under);
  const autoTone = (pA?.kind === "power" || pB?.kind === "power")
    ? "red"
    : (pA?.kind === "ground" || pB?.kind === "ground")
      ? "charcoal"
      : "blue";
  return wire({
    from,
    to,
    via: opts.via,
    cornerRadius: opts.cornerRadius,
    ends: opts.ends,
    lift: opts.lift ?? (hasUnder ? -8 : 12),
    tone: opts.tone ?? autoTone,
    layer: opts.layer ?? (hasUnder ? "ground" : "overlay"),
    steps: opts.steps,
    id: opts.id,
    attrs: opts.attrs,
  });
}

/**
 * Creates a compact `pill()` callout anchored directly at a component pin.
 * Automatically picks a pill tone from the pin kind when `opts.tone` is omitted.
 * @param {any} item placed Embedded component
 * @param {string} pinId pin id on `item`
 * @param {object} [opts]
 * @param {string} [opts.text] override label text (default `pinId`)
 * @param {[number, number]} [opts.offset] screen `[dx, dy]` offset (default `[0, -18]`)
 * @param {string} [opts.tone] pill tone override
 * @param {string} [opts.icon] optional icon key
 * @param {number[]} [opts.steps]
 * @param {string} [opts.id]
 * @param {string} [opts.attrs]
 */
export function pinLabel(item, pinId, opts = {}) {
  const at = pinAt(item, pinId);
  const pin = item.pins?.find((p) => p.id === pinId);
  const defaultTone = pin?.kind === "power" ? "red" : pin?.kind === "ground" ? "label" : pin?.kind === "passive" ? "yellow" : "teal";
  return pill({
    at,
    offset: opts.offset ?? [0, -18],
    text: opts.text ?? pinId,
    tone: opts.tone ?? defaultTone,
    icon: opts.icon,
    steps: opts.steps,
    id: opts.id,
    attrs: opts.attrs,
  });
}

/**
 * Creates a `pill()` label cleanly anchored above or below a placed item.
 * @param {any} item
 * @param {string} text
 * @param {object} [opts]
 * @param {"bottom"|"top"} [opts.position] placement relative to the item (default "bottom")
 * @param {[number, number]} [opts.offset] screen `[dx, dy]` override
 * @param {string} [opts.icon] icon key
 * @param {string} [opts.tone] pill fill tone
 * @param {number[]} [opts.steps]
 * @param {string} [opts.id]
 * @param {string} [opts.attrs]
 */
export function labelFor(item, text, opts = {}) {
  const pos = opts.position ?? "bottom";
  const at = pos === "top"
    ? (Array.isArray(item?.head) ? item.head : anchor(item, "top"))
    : anchor(item, "bottom-front");
  const offset = opts.offset ?? (pos === "top" ? [0, -18] : [0, 22]);
  return pill({
    at,
    offset,
    text,
    icon: opts.icon,
    tone: opts.tone,
    steps: opts.steps,
    id: opts.id,
    attrs: opts.attrs,
  });
}

/**
 * Creates a floor `zone()` automatically sized to wrap one or more placed items.
 * @param {any[]} items
 * @param {object} [opts]
 * @param {number} [opts.margin] padding around item footprints in world units (default 18)
 * @param {string} [opts.label] corner label written flat on the mat
 * @param {string} [opts.tone] fill colour family
 * @param {boolean} [opts.dashed] dashed border (default true)
 * @param {number} [opts.r] corner radius (default 10)
 * @param {number[]} [opts.steps]
 * @param {string} [opts.id]
 * @param {string} [opts.attrs]
 */
export function zoneAround(items, opts = {}) {
  const list = (Array.isArray(items) ? items : [items]).flat(Infinity).filter((it) => it?.box);
  if (!list.length) throw new Error("zoneAround(): pass at least one item with a 3D bounding box");
  const margin = opts.margin ?? 18;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const it of list) {
    minX = Math.min(minX, it.box.x);
    minY = Math.min(minY, it.box.y);
    maxX = Math.max(maxX, it.box.x + it.box.w);
    maxY = Math.max(maxY, it.box.y + it.box.d);
  }
  return zone({
    x: minX - margin,
    y: minY - margin,
    w: maxX - minX + margin * 2,
    d: maxY - minY + margin * 2 + (opts.label ? 12 : 0),
    label: opts.label,
    tone: opts.tone,
    dashed: opts.dashed,
    r: opts.r,
    steps: opts.steps,
    id: opts.id,
    attrs: opts.attrs,
  });
}
