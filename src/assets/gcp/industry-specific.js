/**
 * Google Cloud group 8 · Industry Specific – Giải pháp theo ngành.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder, sphere } from "../../core/shapes.js";
import { slab } from "../shared/props.js";
import { ring, groundLine, panel, foot, magnifier, drum, waves, tube, box2, dot, line2, fill2, lines, browser } from "../shared/parts.js";
import { declare } from "./kit.js";
import { amazonConnectTalent } from "../aws/business-apps.js";
import { awsHealthLake } from "../aws/healthcare.js";
import { awsTelcoNetworkBuilder, awsWavelength } from "../aws/hybrid-edge.js";
import { awsFraudDetector, awsPersonalize, awsRekognition } from "../aws/machine-learning.js";

const { draw, reuse } = declare("industry-specific");
const HC = "aws-healthcare";

function antiMoneyLaunderingProp(ctx, c) {
  // Coins move between accounts; the magnifying glass finds the one pile that does not add up.
  const z = c.z;
  const coins = (u, v, n, m = "yellow") => { let g = ""; for (let k = 0; k < n; k++) g += cylinder(ctx, { cx: c.x + u, cy: c.y + v, z: z + k * 3, r: 7, h: 3, material: k === n - 1 ? m : "yellow" }); return g; };
  const d = "M-16 -17L18 -17L18 8L-12 14Z";
  let out = groundLine(ctx, c.x, c.y, z, d, { color: "ink", sw: 1.6, dash: "3 2.5" });
  out += coins(-16, -17, 4) + coins(18, -17, 6) + coins(18, 9, 3);
  out += coins(-12, 7, 7, "red");
  return out + magnifier(ctx, { ox: c.x - 11, y: c.y + 17, oz: z + 22, r: 12, L: 10, rim: HC, draw: (r) =>
    fill2(ctx, `M${r} ${r - 6.5}L${r + 7} ${r + 5.5}H${r - 7}Z`, "red-top", 1.1) + line2(ctx, `M${r} ${r - 2.6}v4`, "ink", 1.6) + dot(ctx, r, r + 3.6, 0.9, "ink", 0) });
}

function deviceConnectProp(ctx, c) {
  // A fitness watch with a heart on its face, the heart rate chart of its wearer behind it.
  const z = c.z;
  let out = browser(ctx, { x: c.x - 8, y: c.y - 15, z, w: 35, h: 33, fill: `${HC}-top`, draw: (W) => line2(ctx, `M3 17h7l2.5 -6 4 13 3.5 -9 2 2h${W - 25}`, "red-left", 1.8) + lines(ctx, 4, 27, W - 12, 2, { gap: 3 }) });
  const x = c.x - 23, y = c.y + 6, w = 22, h = 23, zz = z + 11;
  const strap = (a, b, n) => slab(ctx, { y: y + 1, t: 3, material: "charcoal", pts: [[x + 4, a], [x + w - 4, a], [x + w - n, b], [x + n, b]] });
  out += roundedBox(ctx, { x: x - 1, y: y - 3, z, w: w + 2, d: 12, h: 2, r: 1.5, material: "stone" });
  out += strap(z + 2, zz + 2, 2) + strap(zz + h - 1, zz + h + 9, 6);
  out += roundedBox(ctx, { x, y, z: zz, w, d: 5.5, h, r: 3, material: "charcoal" });
  return out + onFace(ctx, "left", x, y + 5.5, zz + h, box2(ctx, 2.4, 2.4, w - 4.8, h - 4.8, "panel-left", { rx: 2.4, sw: 0.9 }) +
    fill2(ctx, "M11 15.5C4.5 11 6 6.5 8.7 6.5 10.2 6.5 11 8 11 8.6 11 8 11.8 6.5 13.3 6.5 16 6.5 17.5 11 11 15.5Z", "red-top", 1) + line2(ctx, "M6 18h10", `${HC}-top`, 1.6));
}

function visionProductSearchProp(ctx, c) {
  // A photo of a bag inside a focus frame, and the same bag found on the shelf.
  const z = c.z, x = c.x - 13, y = c.y - 16, w = 40, h = 36;
  const bag = (u, v, s) => fill2(ctx, `M${u - 8 * s} ${v}h${16 * s}l${1.6 * s} ${15 * s}h${-19.2 * s}Z`, "orange-top", 1.1) + line2(ctx, `M${u - 4 * s} ${v + 3 * s}v${-5 * s}a${4 * s} ${4 * s} 0 0 1 ${8 * s} 0v${5 * s}`, "ink", 1.4);
  let out = foot(ctx, { x: x + 9, y: y + 1, w: w - 18, z }) + panel(ctx, { x, y, z: z + 3, w, h, t: 2.4, draw: (W, H) => {
    const d = "M6 11V6H11M29 6H34V11M34 25V30H29M11 30H6V25";
    return box2(ctx, 2.5, 2.5, W - 5, H - 5, "blue-top", { rx: 1, sw: 0.9 }) + bag(W / 2, 13, 0.85) + line2(ctx, d, "ink", 3.4) + line2(ctx, d, "yellow-top", 1.8);
  } });
  // The real bag, its price tag beside the handle.
  const bx = c.x - 22, by = c.y + 5, bw = 22, bd = 13, bh = 20;
  const handle = (v) => tube(ctx, ring(bx + bw / 2, z + bh, 6, 0, 180, 12).map(([u, q]) => [u, v, q]), "hair-top", 1.4);
  out += handle(by + 3) + roundedBox(ctx, { x: bx, y: by, z, w: bw, d: bd, h: bh, r: 1.2, material: "orange" }) + handle(by + bd - 1);
  return out + onFace(ctx, "left", bx, by + bd, z + bh, box2(ctx, bw - 9, 6, 6.4, 9, "paperwhite-top", { rx: 0.8, sw: 0.9 }) + dot(ctx, bw - 5.8, 8, 0.8, "ink", 0) + line2(ctx, `M${bw - 7.6} 11h3.6M${bw - 7.6} 13h2.4`, "ink", 0.8));
}

function telecomDataFabricProp(ctx, c) {
  // A cell tower and a database on one woven cloth: network data, all in one place.
  const z = c.z, x = c.x - 27, y = c.y - 25, w = 54, d = 50, h = 3.5, n = 5;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: HC });
  let weave = "";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) weave += box2(ctx, 2 + (i * (w - 4)) / n, 2 + (j * (d - 4)) / n, (w - 4) / n, (d - 4) / n, "paperwhite-top", { rx: 0, sw: 0.5 });
  out += onFace(ctx, "top", x, y, z + h, weave);
  // The tower: four legs that meet at the top, with cross bars.
  const tx = c.x - 4, ty = c.y - 10, t = z + h, H = 33, leg = (u, v, k) => [tx + u * 9 * (1 - k * 0.85), ty + v * 9 * (1 - k * 0.85), t + H * k];
  for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    out += tube(ctx, [leg(u, v, 0), leg(u, v, 1)], "red-top", 1.5);
    if (u === -1 && v === 1) for (const k of [0.25, 0.5, 0.75]) out += tube(ctx, [leg(-1, 1, k), leg(1, 1, k), leg(1, -1, k)], "paperwhite-top", 1);
  }
  out += sphere(ctx, { cx: tx, cy: ty, cz: t + H + 2, r: 2.6, fill: "red-top" }) + waves(ctx, [tx, ty, t + H + 4], { n: 2, color: "red-left" });
  out += roundedBox(ctx, { x: c.x + 10, y: c.y - 2, z: t, w: 11, d: 11, h: 11, r: 1.2, material: "yellow" }) + onFace(ctx, "left", c.x + 10, c.y + 9, t + 11, [3, 5, 7].map((q, k) => box2(ctx, 2 + k * 2.6, 9 - q, 1.8, q, "teal-left", { sw: 0.5 })).join(""));
  return out + drum(ctx, { cx: c.x - 10, cy: c.y + 13, z: t, r: 9, tiers: 2, th: 7 });
}

/* ---------- services ---------- */

export const gcpAntiMoneyLaunderingAi = draw("anti-money-laundering-ai", "Anti Money Laundering AI", "Detect suspicious money flows", "Phát hiện dòng tiền đáng ngờ", antiMoneyLaunderingProp, 36, awsFraudDetector);
export const gcpHealthcareApi = reuse(awsHealthLake, "cloud-healthcare-api", "Cloud Healthcare API", "Store and exchange healthcare data", "Lưu trữ và trao đổi dữ liệu y tế");
export const gcpDeviceConnectFitbit = draw("device-connect-for-fitbit", "Device Connect for Fitbit", "Use wearable data in patient care", "Đưa dữ liệu thiết bị đeo vào chăm sóc bệnh nhân", deviceConnectProp, 44);
export const gcpAiCommerceSearch = reuse(awsPersonalize, "ai-commerce-search", "AI Commerce Search", "Product search and recommendations", "Tìm kiếm và gợi ý sản phẩm");
export const gcpVisionProductSearch = draw("vision-api-product-search", "Vision API Product Search", "Find products from a photo", "Tìm sản phẩm bằng hình ảnh", visionProductSearchProp, 40, awsRekognition);
export const gcpTalentSolution = reuse(amazonConnectTalent, "cloud-talent-solution", "Cloud Talent Solution", "Job search with machine learning", "Tìm việc làm bằng học máy");
export const gcpTelecomNetworkAutomation = reuse(awsTelcoNetworkBuilder, "telecom-network-automation", "Telecom Network Automation", "Automate telecom networks", "Tự động hóa mạng viễn thông");
export const gcpTelecomDataFabric = draw("telecom-data-fabric", "Telecom Data Fabric", "Unify and analyze telecom data", "Hợp nhất và phân tích dữ liệu viễn thông", telecomDataFabricProp, 46, awsWavelength);

/** The Industry Specific services, in catalog order. */
export const GCP_INDUSTRY_SPECIFIC_SERVICES = Object.freeze([
  gcpAntiMoneyLaunderingAi, gcpHealthcareApi, gcpDeviceConnectFitbit, gcpAiCommerceSearch,
  gcpVisionProductSearch, gcpTalentSolution, gcpTelecomNetworkAutomation, gcpTelecomDataFabric,
]);
