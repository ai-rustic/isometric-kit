/**
 * Google Cloud group 16 · Productivity and Collaboration – Năng suất và cộng tác.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { panel, gear, box2, dot, line2, lines } from "../shared/parts.js";
import { declare } from "./kit.js";
import { amazonWorkMail } from "../aws/business-apps.js";
import { amazonWorkSpacesApplications } from "../aws/end-user-computing.js";
import { awsAppStudio } from "../aws/frontend-mobile.js";
import { awsIamIdentityCenter } from "../aws/security.js";

const { draw, reuse } = declare("productivity");
const BA = "aws-business-apps";

function workspaceProp(ctx, c) {
  // A document, a calendar and a letter on one desk: the daily tools of a team.
  const z = c.z, t = z + 4;
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 24, z, w: 54, d: 48, h: 4, r: 3, material: BA });
  out += panel(ctx, { x: c.x - 21, y: c.y - 16, z: t, w: 22, h: 31, t: 2.4, draw: (W) => box2(ctx, 3.5, 4, 11, 3.4, "blue-left", { rx: 0.8, sw: 0.7 }) + lines(ctx, 3.5, 11.5, W - 7, 5, { gap: 3.7, sw: 1.2 }) });
  out += panel(ctx, { x: c.x + 3, y: c.y - 10, z: t, w: 22, h: 22, t: 2.4, draw: (W) => {
    let f = box2(ctx, 0, 0, W, 5.4, "red-top", { rx: 0, sw: 0.9 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) f += box2(ctx, 2.2 + k * 4.6, 7.6 + r * 4.5, 3.4, 3.2, r === 1 && k === 2 ? "yellow-top" : "stone-top", { rx: 0.5, sw: 0.6 });
    return f;
  } });
  // The letter stands in front.
  return out + panel(ctx, { x: c.x - 20, y: c.y + 13, z: t, w: 30, h: 18, t: 3, draw: (W, H) => line2(ctx, `M0.6 0.8L${W / 2} ${H * 0.58}L${W - 0.6} 0.8`, "ink", 1.3) + line2(ctx, `M0.8 ${H - 0.8}L${W * 0.36} ${H * 0.44}M${W - 0.8} ${H - 0.8}L${W * 0.64} ${H * 0.44}`, "ink", 0.9, 0.5) + dot(ctx, W / 2, H * 0.56, 2.6, "red-top", 0.9) });
}

function chromeEnterpriseProp(ctx, c) {
  // A laptop with a browser on it and a cog beside it: work devices set up from one place.
  const z = c.z, x = c.x - 18, y = c.y - 18, w = 44, d = 28;
  const base = roundedBox(ctx, { x, y, z, w, d, h: 3, r: 2, material: "metal" });
  let keys = "";
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) keys += box2(ctx, 4 + k * 4.1, 8 + r * 3.8, 3.2, 2.8, "charcoal-top", { rx: 0.4, sw: 0.4 });
  let out = base + onFace(ctx, "top", x, y, z + 3, keys + box2(ctx, 15, 20.6, 14, 5.4, "stone-right", { rx: 0.8, sw: 0.6 }));
  out += panel(ctx, { x, y, z: z + 3, w, h: 31, t: 2.6, material: "charcoal", draw: (W, H) =>
    box2(ctx, 2, 2, W - 4, H - 4, "paperwhite-top", { rx: 0.8, sw: 0.7 }) + box2(ctx, 2, 2, W - 4, 5.6, `${BA}-top`, { rx: 0.8, sw: 0.8 }) + box2(ctx, 4, 2.9, 11, 4.6, "paperwhite-top", { rx: 1, sw: 0.7 }) + box2(ctx, 5, 10, W - 10, 3.8, "stone-top", { rx: 1.9, sw: 0.8 }) +
    box2(ctx, 5, 16.5, 10, 8.6, "blue-top", { rx: 0.8, sw: 0.7 }) + lines(ctx, 18, 18, W - 24, 3, { gap: 3.2 }) });
  out += roundedBox(ctx, { x: c.x - 26, y: c.y + 13, z, w: 18, d: 9, h: 3, r: 1, material: "charcoal" });
  return out + gear(ctx, { ox: c.x - 17, y: c.y + 15, oz: z + 13, r: 11, t: 4, material: "orange" });
}

/* ---------- services ---------- */

export const gcpAppSheet = reuse(awsAppStudio, "appsheet", "AppSheet", "Build apps without code", "Tạo ứng dụng không cần viết mã");
export const gcpWorkspace = draw("google-workspace", "Google Workspace", "Mail, documents and calendar for teams", "Thư, tài liệu và lịch cho nhóm", workspaceProp, 40, amazonWorkMail);
export const gcpCloudIdentity = reuse(awsIamIdentityCenter, "cloud-identity", "Cloud Identity", "Manage users, devices and apps", "Quản lý người dùng, thiết bị và ứng dụng");
export const gcpChromeEnterprise = draw("chrome-enterprise", "Chrome Enterprise", "Managed browser and devices for work", "Trình duyệt và thiết bị cho doanh nghiệp", chromeEnterpriseProp, 34, amazonWorkSpacesApplications);

/** The Productivity and Collaboration services, in catalog order. */
export const GCP_PRODUCTIVITY_SERVICES = Object.freeze([
  gcpAppSheet, gcpWorkspace, gcpCloudIdentity, gcpChromeEnterprise,
]);
