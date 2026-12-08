/**
 * Icon set · Group 21 · Customer Experience – Trải nghiệm khách hàng (3 items
 * with their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Props draw around c = the centre of the footprint on
 * the ground; keep them inside ±28.
 */

import { roundedBox, onFace, slab, rod, ball, arcPts, cloudPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "customer-experience";
const M = "aws-customer-experience";

/* ---------- shared pieces ---------- */

/**
 * Outline of a speech bubble in a 2D plane: a rounded rectangle from (u0, v0)
 * to (u1, v1) with a tail below its bottom edge at `tu`, leaning by `lean`.
 */
function bubblePts(u0, v0, u1, v1, r, tu, tl = 8, lean = 0) {
  const tw = 7;
  return [
    ...arcPts(u1 - r, v1 - r, r, 0, 90, 5), ...arcPts(u0 + r, v1 - r, r, 90, 180, 5),
    ...arcPts(u0 + r, v0 + r, r, 180, 270, 5),
    [tu - tw / 2, v0], [tu - tw / 2 + lean, v0 - tl], [tu + tw / 2, v0],
    ...arcPts(u1 - r, v0 + r, r, 270, 360, 5),
  ];
}

/* ---------- props ---------- */

/** Connect: a cloud-shaped speech bubble carrying a line chart of four points. */
function connectProp(ctx, c) {
  const y = c.y - 6, t = 6;
  // The tail under the cloud's left side, then the cloud.
  let out = slab(ctx, { y: y + 0.5, t: t - 1, material: M, pts: [[c.x - 13, 16], [c.x - 4, 16], [c.x - 13, 5]] });
  out += slab(ctx, { y, t, material: M, smooth: true, pts: cloudPts(c.x, 14, 1.05) });
  // The chart stands just in front of the cloud's face.
  const P = (u, z) => [c.x + u, y + t + 1.5, z];
  const pts = [P(-13, 25), P(-5, 33), P(3, 26), P(11, 34)];
  for (let i = 0; i < pts.length - 1; i++) out += rod(ctx, pts[i], pts[i + 1], { material: "paperwhite", w: 2.2 });
  for (const p of pts) out += ball(ctx, p, 2.8, "paperwhite");
  return out;
}

/** SES: an envelope inside an open ring, with a line branching down to three nodes. */
function sesProp(ctx, c) {
  const cz = 33, y = c.y;
  // The ring, open at the bottom, behind the envelope.
  let out = slab(ctx, { y: y - 5, t: 3, material: M, smooth: true, pts: [...arcPts(c.x, cz, 21, -40, 220, 26), ...arcPts(c.x, cz, 17.5, 220, -40, 26)] });
  // The tree below the envelope.
  const P = (u, z) => [c.x + u, y, z];
  out += rod(ctx, P(0, 24), P(0, 15), { material: "paperwhite" });
  out += rod(ctx, P(-13, 15), P(13, 15), { material: "paperwhite" });
  for (const u of [-13, 0, 13]) out += rod(ctx, P(u, 15), P(u, 8), { material: "paperwhite" });
  for (const u of [-13, 0, 13]) out += ball(ctx, P(u, 5), 4.5, M);
  // The envelope, with its flap drawn on the front.
  const x = c.x - 11, w = 22, d = 5, z = 24, h = 17;
  out += roundedBox(ctx, { x, y: y - 2.5, z, w, d, h, r: 1, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + 2.5, z + h, `<path d="M2 2L${w / 2} ${h * 0.55}L${w - 2} 2M2 ${h - 2}L8 ${h * 0.45}M${w - 2} ${h - 2}L${w - 8} ${h * 0.45}" ${ctx.paint({ stroke: M + "-right", sw: 1.8 })}/>`);
  return out;
}

/** End User Messaging: two chat bubbles, the front one showing a person. */
function endUserMessagingProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 12, t: 4, material: "paperwhite", pts: bubblePts(c.x - 26, 22, c.x + 8, 48, 3, c.x - 18, 0) });
  const y = c.y - 2, t = 5;
  out += slab(ctx, { y, t, material: M, pts: bubblePts(c.x - 16, 10, c.x + 24, 42, 3.5, c.x - 7, 9, -4) });
  // The person on the front bubble: a head and rounded shoulders.
  const cx = 20, art = `<circle cx="${cx}" cy="11" r="5" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink" })}/>` +
    `<path d="M${cx - 9} 26A9 9 0 0 1 ${cx + 9} 26Z" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink" })}/>`;
  out += onFace(ctx, "left", c.x - 16, y + t, 42, art);
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconConnect = svc("connect", "Amazon Connect Customer", "Contact Center trên cloud", "Amazon-Connect", connectProp, 50);
export const awsIconSimpleEmailService = svc("ses", "Amazon Simple Email Service (SES)", "Gửi và nhận email", "Amazon-Simple-Email-Service", sesProp, 54);
export const awsIconEndUserMessaging = svc("end-user-messaging", "AWS End User Messaging", "Nhắn tin đa kênh", "AWS-End-User-Messaging", endUserMessagingProp, 48);

/** Group 21 in the icon set, catalog order. */
export const ICON_CUSTOMER_EXPERIENCE_SERVICES = Object.freeze([
  awsIconConnect, awsIconSimpleEmailService, awsIconEndUserMessaging,
]);
