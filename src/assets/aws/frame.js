/**
 * The shared AWS service frame. Every AWS asset is built the same way:
 *
 *   base     a rounded plinth in the group colour, with a recessed pad on
 *            top (where the prop stands) and a plate with the group code on
 *            its front face
 *   prop     an original drawing that hints at what the service does
 *            (never the official AWS icon)
 *   name     a pill label under the base
 *   badge    for ⚪ items (component, feature, chip, tool): a small tag
 *            with a hollow dot, at the right corner of the base
 *   status   for 🟡 🟠 🔵 🔴 items: a coloured tag at the left corner
 *
 * A service factory returns a list of items (one solid plus overlays), so it
 * drops straight into `toSVG([...])` like any other asset.
 */

import { esc } from "../../core/context.js";
import { roundedBox, onFace, groundShadow } from "../../core/shapes.js";
import { icon } from "../icons.js";
import { pill } from "../annotations.js";
import { awsGroup } from "./groups.js";

/** Base size in world units. Props stand inside a PROP_SPAN square. */
export const BASE = Object.freeze({ w: 76, d: 76, h: 10, r: 7 });
export const PROP_SPAN = 56;

/** Status of a catalog item, keyed by its catalog mark. */
export const AWS_STATUS = Object.freeze({
  maintenance: { mark: "🟡", text: "hạn chế", tone: "yellow", note: "Maintenance – hạn chế hoặc không nhận khách hàng mới" },
  sunset: { mark: "🟠", text: "sắp ngừng", tone: "orange", note: "Sunset – đang trong lộ trình ngừng hoạt động" },
  preview: { mark: "🔵", text: "preview", tone: "blue", note: "Preview – đang thử nghiệm" },
  shutdown: { mark: "🔴", text: "đã ngừng", tone: "red", note: "Shutdown – đã ngừng hoạt động" },
});

const TAG_FONT = 8;
const TAG_H = 15;
const tagWidth = (text, lead) => Math.ceil(12 + lead + [...text].length * TAG_FONT * 0.62);

/** A small upright tag on the overlay layer. */
function tag({ at, offset, text, fill, lead, kind, id, attrs }) {
  const w = tagWidth(text, lead.w);
  const centre = (ctx) => {
    const p = ctx.P(...at);
    return [p[0] + offset[0], p[1] + offset[1]];
  };
  return {
    layer: "overlay",
    kind,
    id,
    attrs,
    bounds(ctx) {
      const [cx, cy] = centre(ctx);
      return [cx - w / 2 - 1, cy - TAG_H / 2 - 1, cx + w / 2 + 1, cy + TAG_H / 2 + 3];
    },
    render(ctx) {
      const [cx, cy] = centre(ctx);
      const x = cx - w / 2, y = cy - TAG_H / 2;
      return (
        `<rect x="${x}" y="${y + 2}" width="${w}" height="${TAG_H}" rx="${TAG_H / 2}" ${ctx.paint({ fill: "ink", opacity: 0.85 })}/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${TAG_H}" rx="${TAG_H / 2}" ${ctx.paint({ fill, stroke: "ink", sw: 1.3 })}/>` +
        lead.draw(ctx, x + 6, cy) +
        `<text x="${x + 6 + lead.w}" y="${cy + 2.9}" font-size="${TAG_FONT}" font-weight="700" letter-spacing="0.3" ${ctx.paint({ fill: "ink" })}>${esc(text)}</text>`
      );
    },
  };
}

/** The ⚪ badge: hollow dot + short uppercase text. */
export function awsBadge({ at, text, offset = [0, -16], id, attrs }) {
  return tag({
    at, offset, text: String(text).toUpperCase(), fill: "label", kind: "aws-badge", id, attrs,
    lead: { w: 10, draw: (ctx, x, cy) => `<circle cx="${x + 3.2}" cy="${cy}" r="3" ${ctx.paint({ fill: "card", stroke: "ink", sw: 1.1 })}/>` },
  });
}

/** The 🟡 🟠 🔵 🔴 status tag. */
export function awsStatusTag({ at, status, offset = [0, -16], id, attrs }) {
  const s = AWS_STATUS[status];
  if (!s) throw new Error(`Unknown AWS status: ${status}`);
  return tag({
    at, offset, text: s.text, fill: `${s.tone}-top`, kind: "aws-status", id, attrs,
    lead: { w: 12, draw: (ctx, x, cy) => icon(ctx, "warn", x, cy - 4.5, 9) },
  });
}

/**
 * The plinth in the group colour.
 * @param {object} ctx
 * @param {{x:number,y:number,group:string}} o
 */
export function awsBase(ctx, { x, y, group }) {
  const g = awsGroup(group);
  const { w, d, h, r } = BASE;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r, material: g.material });
  // Recessed pad: where the prop stands.
  const inset = (w - PROP_SPAN) / 2 - 2;
  out += onFace(ctx, "top", x, y, h,
    `<rect x="${inset}" y="${inset}" width="${w - 2 * inset}" height="${d - 2 * inset}" rx="5" ${ctx.paint({ fill: `${g.material}-left`, stroke: "ink", sw: 0.7, opacity: 0.55 })}/>`);
  // Front plate with the group code, on a card-coloured plate so it reads on any group colour.
  const code = `${String(g.no).padStart(2, "0")} ${g.code}`;
  const pw = Math.min(w - 14, 8 + code.length * 3.6);
  out += onFace(ctx, "left", x, y + d, h,
    `<rect x="${(w - pw) / 2}" y="2" width="${pw}" height="${h - 4}" rx="1.6" ${ctx.paint({ fill: "card", stroke: "ink", sw: 0.6 })}/>` +
    `<text x="${w / 2}" y="${h / 2 + 1.9}" font-size="5.2" font-weight="700" text-anchor="middle" letter-spacing="0.4" ${ctx.paint({ fill: "ink" })}>${esc(code)}</text>`);
  return out;
}

/**
 * Builds the items of one AWS service.
 * @param {object} o
 * @param {string} o.group group key
 * @param {string} o.label text of the name pill
 * @param {(ctx:object, c:{x:number,y:number,z:number})=>string} o.prop draws the prop around
 *   c = the centre of the base top
 * @param {number} o.propH prop height above the base (for depth and framing)
 * @param {string} [o.badge] ⚪ badge text
 * @param {string} [o.status] maintenance | sunset | preview | shutdown
 * @param {string} [o.serviceId] data attribute for the solid
 * @param {number} [o.x] @param {number} [o.y] world position of the back corner
 * @param {string} [o.id] item id (the solid gets it; overlays get `<id>-name` and so on)
 * @param {boolean} [o.name] set false to hide the name pill
 */
export function awsFrame(o) {
  const x = o.x ?? 0, y = o.y ?? 0;
  const { w, d, h } = BASE;
  const g = awsGroup(o.group);
  const c = { x: x + w / 2, y: y + d / 2, z: h };
  const sub = (s) => (o.id ? `${o.id}-${s}` : undefined);
  const data = `data-aws-group="${esc(g.key)}"${o.serviceId ? ` data-aws-service="${esc(o.serviceId)}"` : ""}${o.status ? ` data-aws-status="${esc(o.status)}"` : ""}`;
  const items = [{
    kind: "aws-service",
    id: o.id,
    attrs: [data, o.attrs].filter(Boolean).join(" "),
    box: { x, y, z: 0, w, d, h: h + (o.propH ?? 30) },
    shadow: (ctx) => groundShadow(ctx, { x, y, w, d, r: BASE.r, grow: 6 }),
    render: (ctx) => awsBase(ctx, { x, y, group: o.group }) + (o.prop ? o.prop(ctx, c) : ""),
  }];
  if (o.name !== false) items.push(pill({ at: [x + w, y + d, 0], offset: [0, 20], text: o.label, id: sub("name") }));
  if (o.badge) items.push(awsBadge({ at: [x + w, y, h], text: o.badge, offset: [-4, -18], id: sub("badge") }));
  if (o.status) items.push(awsStatusTag({ at: [x, y + d, h], status: o.status, offset: [4, -18], id: sub("status") }));
  return items;
}
