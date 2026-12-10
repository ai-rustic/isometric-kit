/**
 * Azure group 16 · Security – Bảo mật.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { server, slab, chip } from "../shared/props.js";
import { panel, foot, shield, padlock, magnifier, globe, box2, dot, line2, lines, rosette } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsCertificateManager, awsCloudHsm, awsKms } from "../aws/cryptography.js";
import { awsFirewallManager, awsGuardDuty, awsInspector, awsMacie, awsNetworkFirewall, awsSecurityAgent, awsSecurityHub, awsShield, awsWaf } from "../aws/security.js";

const { draw, reuse } = declare("security");
const SEC = "aws-security";

function defenderEasmProp(ctx, c) {
  // A magnifying glass over the globe, red marks on what lies open: see your own network as an attacker sees it.
  const z = c.z, gx = c.x + 3, gy = c.y - 3, R = 17 * Math.sqrt(1.5);
  let out = cylinder(ctx, { cx: gx, cy: gy, z, r: 10, h: 3, material: "charcoal" }) + cylinder(ctx, { cx: gx, cy: gy, z: z + 3, r: 2.4, h: 6, material: "charcoal" });
  out += globe(ctx, { cx: gx, cy: gy, cz: z + 25, r: 17 });
  const [sx, sy] = ctx.P(gx, gy, z + 25);
  out += [[0.55, -0.5], [0.15, 0.6], [0.72, 0.2], [-0.2, -0.62]].map(([u, v]) => `<circle cx="${(sx + u * R).toFixed(2)}" cy="${(sy + v * R).toFixed(2)}" r="2.6" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 1 })}/>`).join("");
  return out + magnifier(ctx, { ox: c.x - 10, y: c.y + 12, oz: z + 24, r: 12, L: 10, rim: SEC, draw: (r) =>
    box2(ctx, r - 4, r - 4, 8, 8, "red-top", { rx: 1, sw: 1 }) + line2(ctx, `M${r} ${r - 2}v2.8M${r} ${r + 2.4}v0.2`, "paperwhite-top", 1.6) });
}

function attestationProp(ctx, c) {
  // A certificate with a seal stands on a chip: proof that the hardware and its code are what they claim.
  const z = c.z;
  let out = chip(ctx, { x: c.x - 24, y: c.y - 24, z, s: 48, board: "green" });
  const w = 33, h = 27, x = c.x - 17, y = c.y - 4, Z = z + 9;
  out += foot(ctx, { x: x + 6, y: y + 1, w: w - 12, z: Z });
  out += panel(ctx, { x, y, z: Z + 3, w, h, t: 2, draw: (W, H) =>
    `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="1" ${ctx.paint({ stroke: `${SEC}-left`, sw: 1.8 })}/>` + lines(ctx, 6, 8, 18, 3, { gap: 4 }) });
  return out + rosette(ctx, { ox: x + w - 8, y: y + 2.4, oz: Z + 13, r: 6.5, material: SEC });
}

function confidentialLedgerProp(ctx, c) {
  // A thick ledger strapped shut, a padlock on the strap: what is written stays as it was written.
  const z = c.z, x = c.x - 24, y = c.y - 20, w = 46, d = 40, h = 15;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2.6, r: 1.5, material: "plum" });
  out += roundedBox(ctx, { x: x + 1, y: y + 2, z: z + 2.6, w: w - 3, d: d - 4, h: h - 5.2, r: 0.8, material: "paperwhite" });
  const edge = (n) => [2.5, 5, 7.5].map((v) => line2(ctx, `M1.5 ${v}h${n}`, "ink", 0.7, 0.4)).join("");
  out += onFace(ctx, "left", x + 1, y + d - 2, z + h - 2.6, edge(w - 6)) + onFace(ctx, "right", x + w - 2, y + d - 2, z + h - 2.6, edge(d - 7));
  out += roundedBox(ctx, { x, y, z: z + h - 2.6, w, d, h: 2.6, r: 1.5, material: "plum" });
  out += onFace(ctx, "top", x, y, z + h, box2(ctx, 4, 4, w - 8, d - 8, "none", { rx: 1, sw: 0.9 }) + box2(ctx, 26, 8, 13, 9, "paperwhite-top", { rx: 1, sw: 0.9 }) + line2(ctx, "M28.5 11.2h8M28.5 14h5", "ink", 1, 0.6));
  // The strap: over the top and down the front.
  const sw = 8, sx = x + 13;
  out += onFace(ctx, "top", sx, y, z + h, box2(ctx, 0, 0, sw, d, `${SEC}-top`, { rx: 0, sw: 1 }) + line2(ctx, `M1.6 1V${d - 1}M${sw - 1.6} 1V${d - 1}`, "ink", 0.6, 0.4));
  out += onFace(ctx, "left", sx, y + d, z + h, box2(ctx, 0, 0, sw, h, `${SEC}-left`, { rx: 0, sw: 1 }));
  return out + padlock(ctx, { x: sx - 5, y: y + d, z: z + 1, s: 1.25 });
}

function informationProtectionProp(ctx, c) {
  // A document with a label tied to its corner and a padlock in front: files that carry their own protection.
  const z = c.z, w = 32, h = 39, x = c.x - 10, y = c.y - 10;
  let out = foot(ctx, { x: x + 7, y: y + 1, w: w - 14, z });
  out += panel(ctx, { x, y, z: z + 3, w, h, t: 2, draw: (W) =>
    box2(ctx, 4, 4, 13, 4, "blue-top", { rx: 0.8, sw: 0.7 }) + lines(ctx, 4, 13, W - 8, 3, { gap: 4 }) + box2(ctx, 4, 24, W - 12, 3.5, "charcoal-top", { rx: 0.4, sw: 0.5 }) + box2(ctx, 4, 29.5, W - 17, 3.5, "charcoal-top", { rx: 0.4, sw: 0.5 }) });
  // The label: a tag with a hole, on a string.
  const tx = x + 15, ty = y + 5, tz = z + 25, m = ctx.P(x + w - 3, y + 2, z + h - 1), n = ctx.P(tx + 13.5, ty + 2, tz + 10);
  out += line2(ctx, `M${m.map((q) => q.toFixed(2)).join(" ")}Q${(m[0] + 5).toFixed(2)} ${((m[1] + n[1]) / 2).toFixed(2)} ${n.map((q) => q.toFixed(2)).join(" ")}`, "ink", 1.2);
  out += slab(ctx, { y: ty, t: 2, material: "red", pts: [[tx - 3, tz - 7], [tx + 18, tz - 7], [tx + 18, tz + 7], [tx + 13, tz + 13], [tx + 2, tz + 13], [tx - 3, tz + 7]] });
  out += onFace(ctx, "left", tx - 3, ty + 2, tz + 13, dot(ctx, 10.5, 4, 1.6, "paperwhite-top", 0.8) + line2(ctx, "M4 10h13M4 14h9", "paperwhite-top", 1.6));
  return out + padlock(ctx, { x: c.x - 25, y: c.y + 16, z, s: 1.35, material: SEC });
}

function adaptiveVirtualPatchingProp(ctx, c) {
  // A cracked server behind a shield, a plaster across the shield: the hole is covered until the real patch comes.
  const z = c.z, x = c.x - 3, y = c.y - 25;
  let out = server(ctx, { x, y, z, w: 28, d: 25, h: 44, bays: 4 });
  const crack = "M3 5l5 7l-3 5l6 7l-3 6l4 6";
  out += onFace(ctx, "left", x, y + 25, z + 44, line2(ctx, crack, "red-top", 3.4) + line2(ctx, crack, "ink", 1.3));
  const ox = c.x - 9, oy = c.y + 11;
  out += roundedBox(ctx, { x: ox - 10, y: oy - 3, z, w: 20, d: 9, h: 3, r: 1.5, material: "charcoal" });
  return out + shield(ctx, { ox, y: oy, oz: z + 3, s: 1.5, t: 3.5, draw: (W, H) =>
    `<g transform="translate(${W / 2} ${H * 0.44}) rotate(-35)">` + `<rect x="-11" y="-4.2" width="22" height="8.4" rx="4.2" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 1 })}/>` +
    `<rect x="-4" y="-4.2" width="8" height="8.4" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>` + [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6], [-7.5, 0], [7.5, 0]].map(([u, v]) => dot(ctx, u, v, 0.6, "ink", 0)).join("") + "</g>" });
}

/* ---------- services ---------- */

export const azureDefenderForCloud = reuse(awsSecurityHub, "defender-for-cloud", "Microsoft Defender for Cloud", "Cloud workload protection", "Bảo vệ tài nguyên cloud");
export const azureDefenderEasm = draw("defender-easm", "Microsoft Defender External Attack Surface Management", "Find internet-exposed assets", "Tìm tài nguyên lộ ra internet", defenderEasmProp, 47, awsInspector);
export const azureSentinel = reuse(awsGuardDuty, "sentinel", "Microsoft Sentinel", "Security analytics and response (SIEM)", "Phân tích và phản ứng sự cố bảo mật");
export const azureSecurityCopilot = reuse(awsSecurityAgent, "security-copilot", "Microsoft Security Copilot", "AI assistant for security teams", "Trợ lý AI cho đội bảo mật");
export const azureKeyVault = reuse(awsKms, "key-vault", "Azure Key Vault", "Store keys and secrets", "Lưu khóa và thông tin bí mật");
export const azureCloudHsm = reuse(awsCloudHsm, "cloud-hsm", "Azure Cloud HSM", "Dedicated hardware key storage", "Phần cứng giữ khóa mã hóa");
export const azureAttestation = draw("attestation", "Microsoft Azure Attestation", "Verify that a platform is trusted", "Xác minh nền tảng đáng tin cậy", attestationProp, 46, awsCertificateManager);
export const azureConfidentialLedger = draw("confidential-ledger", "Azure confidential ledger", "Tamper-proof data ledger", "Sổ cái chống sửa đổi", confidentialLedgerProp, 33);
export const azureInformationProtection = draw("information-protection", "Microsoft Purview Information Protection", "Label and protect sensitive files", "Gắn nhãn và bảo vệ tài liệu nhạy cảm", informationProtectionProp, 43, awsMacie);
export const azureFirewall = reuse(awsNetworkFirewall, "firewall", "Azure Firewall", "Managed network firewall", "Tường lửa mạng");
export const azureFirewallManager = reuse(awsFirewallManager, "firewall-manager", "Azure Firewall Manager", "Central firewall policies", "Quản lý tập trung tường lửa");
export const azureWebApplicationFirewall = reuse(awsWaf, "web-application-firewall", "Azure Web Application Firewall", "Protect web apps from attacks", "Bảo vệ ứng dụng web");
export const azureDdosProtection = reuse(awsShield, "ddos-protection", "Azure DDoS Protection", "Absorb DDoS attacks", "Chống tấn công DDoS");
export const azureAdaptiveVirtualPatching = draw("adaptive-virtual-patching", "Azure Adaptive Virtual Patching", "Shield flaws before the patch ships", "Che lỗ hổng trước khi có bản vá", adaptiveVirtualPatchingProp, 45, awsShield);

/** The Security services, in catalog order. */
export const AZURE_SECURITY_SERVICES = Object.freeze([
  azureDefenderForCloud, azureDefenderEasm, azureSentinel, azureSecurityCopilot, azureKeyVault, azureCloudHsm,
  azureAttestation, azureConfidentialLedger, azureInformationProtection, azureFirewall, azureFirewallManager,
  azureWebApplicationFirewall, azureDdosProtection, azureAdaptiveVirtualPatching,
]);
