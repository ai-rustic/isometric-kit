/**
 * The AWS service item. Each service is one solid: an original drawing that
 * hints at what the service does, standing on the ground like the other
 * assets of this kit. No base, label, badge or status tag: the service name
 * lives outside the drawing (the preview page shows it under the card).
 */

import { esc } from "../../core/context.js";
import { groundShadow } from "../../core/shapes.js";
import { awsGroup } from "./groups.js";

/** Every prop stands inside a SPAN × SPAN square, centred on the item. */
export const AWS_SPAN = 56;

/**
 * Builds the scene item of one AWS service.
 * @param {object} o
 * @param {string} o.group group key
 * @param {(ctx:object, c:{x:number,y:number,z:number})=>string} o.prop draws the prop around
 *   c = the centre of its footprint on the ground
 * @param {number} o.propH prop height (for depth and framing)
 * @param {string} [o.serviceId] data attribute
 * @param {number} [o.x] @param {number} [o.y] world position of the back corner
 * @param {string} [o.id] item id
 * @param {string} [o.attrs] extra attributes on the item group
 */
export function awsItem(o) {
  const x = o.x ?? 0, y = o.y ?? 0, s = AWS_SPAN;
  const g = awsGroup(o.group);
  const c = { x: x + s / 2, y: y + s / 2, z: 0 };
  const data = `data-aws-group="${esc(g.key)}"${o.serviceId ? ` data-aws-service="${esc(o.serviceId)}"` : ""}`;
  return {
    kind: "aws-service",
    id: o.id,
    attrs: [data, o.attrs].filter(Boolean).join(" "),
    box: { x, y, z: 0, w: s, d: s, h: o.propH ?? 30 },
    shadow: (ctx) => groundShadow(ctx, { x: x + 6, y: y + 6, w: s - 12, d: s - 12, r: 6, grow: 5 }),
    render: (ctx) => o.prop(ctx, c),
  };
}
