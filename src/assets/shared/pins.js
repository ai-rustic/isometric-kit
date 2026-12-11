/**
 * Connection points ("pins") of an item. A layout is declared once; the same
 * declaration draws the metal contacts and gives the pin data, so the two
 * cannot drift apart:
 *
 *   const LEGS = contacts([row({ ids: ["1", "2"], from: [-8, 10, 0], step: [16, 0, 0] })]);
 *   LEGS.pins             → the pin data of the item
 *   LEGS.draw(ctx, c)     → the contacts, drawn around the footprint centre c
 *   pinAt(item, "1")      → the world point of a pin once the item is placed
 */

import { esc, polyPath } from "../../core/context.js";

/** @typedef {"power" | "ground" | "signal" | "passive"} PinKind */

/**
 * `at` is relative to the centre of the item's footprint, at ground level.
 * `under` marks a pin that its own component hides from the viewer, e.g. the
 * far row below a board: give a wire to it `layer: "ground"`, so it runs under
 * the board instead of across it.
 * @typedef {Readonly<{ id: string, kind: PinKind, at: readonly [number, number, number], under?: true }>} Pin
 */

/** @typedef {"top" | "left" | "right" | "round"} ContactLook */

/** @typedef {{ id: string | null, kind: PinKind, at: [number, number, number], look: ContactLook, size: number, under: boolean }} Contact */

/** @type {readonly PinKind[]} */
export const PIN_KINDS = Object.freeze(["power", "ground", "signal", "passive"]);

/**
 * Contacts at equal steps. A `null` id is a contact that is drawn but has no
 * pin data, e.g. the less used pins of a long header.
 * @param {object} o
 * @param {(string|null)[]} o.ids
 * @param {number[]} o.from the first contact, relative to the footprint centre
 * @param {number[]} o.step from one contact to the next
 * @param {Record<string, PinKind>} [o.kinds] kind per id
 * @param {PinKind} [o.kind] kind of the ids that `kinds` does not name
 * @param {ContactLook} [o.look] a square on a face, or a disc for a wire end
 * @param {number} [o.size] half the width of a contact
 * @param {string[]} [o.under] ids that the component itself hides from the viewer
 * @returns {Contact[]}
 */
export function row({ ids, from, step, kinds = {}, kind = "signal", look = "top", size = 1.3, under = [] }) {
  return ids.map((id, n) => ({
    id,
    kind: kinds[id] ?? kind,
    at: /** @type {[number, number, number]} */ ([0, 1, 2].map((k) => from[k] + n * step[k])),
    look,
    size,
    under: under.includes(id),
  }));
}

/** The corners of a square contact, as [u, v] signs. */
const SQUARE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
/** How a square contact lies in the world, per look. */
const ON_FACE = {
  top: (u, v) => [u, v, 0],
  left: (u, v) => [u, 0, v],
  right: (u, v) => [0, u, v],
};

/** Outline of a contact in screen space, symmetric around its point. */
function outline(ctx, c, { at, look, size }) {
  const [x, y, z] = [c.x + at[0], c.y + at[1], c.z + at[2]];
  if (look === "round") {
    const [sx, sy] = ctx.P(x, y, z);
    return Array.from({ length: 12 }, (_, k) => [sx + size * Math.cos((k * Math.PI) / 6), sy + size * Math.sin((k * Math.PI) / 6)]);
  }
  return SQUARE.map(([u, v]) => ON_FACE[look](u * size, v * size)).map(([dx, dy, dz]) => ctx.P(x + dx, y + dy, z + dz));
}

/**
 * The layout of an item: its pin data, and the drawing of its contacts.
 * @param {Contact[][]} rows
 * @returns {Readonly<{ pins: readonly Pin[], points: number[][], draw: (ctx: any, c: { x: number, y: number, z: number }, k?: number) => string }>}
 */
export function contacts(rows) {
  const named = rows.flat().filter((p) => p.id != null);
  const seen = new Set();
  for (const { id, kind } of named) {
    if (seen.has(id)) throw new Error(`Duplicate pin id "${id}"`);
    if (!PIN_KINDS.includes(kind)) throw new Error(`Unknown pin kind "${kind}" of pin "${id}"`);
    seen.add(id);
  }
  return Object.freeze({
    pins: Object.freeze(named.map(({ id, kind, at, under }) => Object.freeze({ id, kind, at: Object.freeze([...at]), ...(under ? { under } : {}) }))),
    /** Position of every contact, also of those without data. */
    points: rows.flat().map((p) => p.at),
    /** Draws every row, or only row `k`. */
    draw: (ctx, c, k) => (k == null ? rows.flat() : rows[k]).map((p) => {
      const path = `<path d="${polyPath(outline(ctx, c, p))}" ${ctx.paint({ fill: "metal-top", stroke: "ink", sw: 0.6 })}/>`;
      return p.id == null ? path : `<g data-pin="${esc(p.id)}">${path}</g>`;
    }).join(""),
  });
}

/**
 * World point of a pin of a placed item, at rest: a `track` displacement of a
 * step scene is not included.
 * @param {{ box: { x: number, y: number, z: number, w: number, d: number }, pins?: readonly Pin[], [key: string]: any }} item a placed item, or a copy of it with more keys such as `steps`
 * @param {string} id
 * @returns {[number, number, number]}
 */
export function pinAt(item, id) {
  if (!item?.pins?.length) throw new Error(`Pin "${id}": this item has no pins`);
  const pin = item.pins.find((p) => p.id === id);
  if (!pin) throw new Error(`Unknown pin "${id}". Pins of this item: ${item.pins.map((p) => p.id).join(", ")}`);
  const { x, y, z, w, d } = item.box;
  return [x + w / 2 + pin.at[0], y + d / 2 + pin.at[1], z + pin.at[2]];
}
