/**
 * Icon set · Group 14 · Developer Tools – Công cụ phát triển (14 items with
 * their own icon, COMP-939).
 *
 * Each prop redraws the main shape of the official service icon as solids
 * (COMP-939 option A). Several Code* icons carry the same code mark, a
 * bracket-slash-bracket drawn here as strokes on a front face; the object
 * around it (git graph, crane, parachute, outlet, hexagon) tells them apart.
 * Props draw around c = the centre of the footprint on the ground; keep
 * them inside ±28.
 */

import { roundedBox, cylinder, onFace, slab, arrowPts, rod, ball, cloudPts, arcPts, cube } from "./parts.js";
import { iconService } from "./define.js";

const group = "developer-tools";
const M = "aws-developer-tools";

/* ---------- shared pieces ---------- */

/**
 * The code mark (angle bracket, slash, angle bracket) centred in a w × h box
 * on a front (+y) face whose top-left corner is (x, y, z).
 */
function codeMark(ctx, x, y, z, w, h, color = "ink", sw = 1.8) {
  const k = Math.min(w / 20, h / 14), ox = (w - 20 * k) / 2, oy = (h - 14 * k) / 2;
  const d = "M7 2L2 7L7 12M11.5 1.5L8.5 12.5M13 2L18 7L13 12";
  return onFace(ctx, "left", x, y, z, `<g transform="translate(${ox} ${oy}) scale(${k})"><path d="${d}" ${ctx.paint({ stroke: color, sw })}/></g>`);
}

/** A shell prompt (chevron and underscore) in a w × h box on a front face. */
function promptMark(ctx, x, y, z, w, h, color = "ink", sw = 2) {
  const k = Math.min(w / 22, h / 12), ox = (w - 22 * k) / 2, oy = (h - 12 * k) / 2;
  const d = "M2 1L9 6L2 11M12 11H21";
  return onFace(ctx, "left", x, y, z, `<g transform="translate(${ox} ${oy}) scale(${k})"><path d="${d}" ${ctx.paint({ stroke: color, sw })}/></g>`);
}

/** Outline of an annulus sector in a 2D plane (angles in degrees). */
const ringPts = (cu, cv, ro, ri, a0, a1, n = 16) => [...arcPts(cu, cv, ro, a0, a1, n), ...arcPts(cu, cv, ri, a1, a0, n)];

/* ---------- props ---------- */

/** CodeCommit: a git graph (three commits and a branch) before a code sheet. */
function codeCommitProp(ctx, c) {
  const x = c.x - 2, y = c.y - 12, w = 28, d = 5, h = 38;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: M });
  out += onFace(ctx, "left", x, y + d, h, `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  out += codeMark(ctx, x + 4, y + d, h - 12, w - 8, 14);
  const gy = c.y + 8, P = (u, z) => [c.x + u, gy, z];
  out += rod(ctx, P(-24, 44), P(-24, 6), { material: "stone" });
  out += rod(ctx, P(-24, 10), P(-8, 26), { material: "stone" });
  out += rod(ctx, P(-8, 26), P(-20, 40), { material: "stone", w: 1.8 });
  for (const z of [44, 25, 6]) out += ball(ctx, P(-24, z), 4.8, M);
  out += ball(ctx, P(-8, 26), 4.8, "paperwhite");
  return out;
}

/** CodeBuild: a lattice crane lifting a box with the code mark. */
function codeBuildProp(ctx, c) {
  const y = c.y - 6, P = (u, z) => [c.x + u, y, z];
  let out = roundedBox(ctx, { x: c.x - 26, y: y - 4, z: 0, w: 12, d: 8, h: 3, r: 1, material: "stone" });
  const L = (a, b) => (out += rod(ctx, P(...a), P(...b), { material: M, w: 2.2 }));
  // Mast: two uprights with a zigzag brace.
  L([-23, 3], [-23, 52]); L([-17, 3], [-17, 46]);
  for (let z = 3; z < 44; z += 8.5) { L([-23, z], [-17, z + 4.25]); L([-17, z + 4.25], [-23, z + 8.5]); }
  // Jib: two chords with a zigzag brace.
  L([-23, 52], [24, 52]); L([-17, 46], [24, 46]);
  for (let u = -17; u < 22; u += 8) { L([u, 46], [u + 4, 52]); L([u + 4, 52], [u + 8, 46]); }
  L([24, 46], [24, 52]);
  out += rod(ctx, P(10, 46), P(10, 30), { material: "metal", w: 1.4 });
  // The load: a box hanging on the hook.
  const bx = c.x - 1, by = y - 6, bw = 22, bd = 12, bz = 14, bh = 16;
  out += roundedBox(ctx, { x: bx, y: by, z: bz, w: bw, d: bd, h: bh, r: 1.5, material: "paperwhite" });
  out += codeMark(ctx, bx + 3, by + bd, bz + bh - 1, bw - 6, bh - 2);
  return out;
}

/** CodeDeploy: a parachute with a scalloped canopy lowering a code box. */
function codeDeployProp(ctx, c) {
  const y = c.y - 6, t = 7, cz = 30, R = 25;
  // Canopy: a half disc whose lower edge bulges down in four scallops.
  const pts = [...arcPts(c.x, cz, R, 0, 180, 24)];
  for (let i = 0; i < 4; i++) pts.push(...arcPts(c.x - 18.75 + i * 12.5, cz, 6.25, 180, 360, 8).slice(1));
  let out = "";
  // Strings behind the box first.
  const bz = 15, bx = c.x - 10, bw = 20, by = c.y - 5, bd = 12;
  for (const [u, k] of [[-25, bx], [-12.5, bx + 5], [12.5, bx + bw - 5], [25, bx + bw]]) {
    out += rod(ctx, [c.x + u, y + t / 2, cz - 3], [k, by + bd / 2, bz], { material: "stone", w: 1.2 });
  }
  out += slab(ctx, { y, t, material: M, smooth: true, pts });
  const ribs = [-12.5, 0, 12.5].map((u) => `M${u * 0.25} ${-R}Q${u * 0.9} ${-R * 0.6} ${u} ${-3}`).join("");
  out += onFace(ctx, "left", c.x, y + t, cz, `<path d="${ribs}" ${ctx.paint({ stroke: "ink", sw: 1 })}/>`);
  out += roundedBox(ctx, { x: bx, y: by, z: 0, w: bw, d: bd, h: bz, r: 1.5, material: "paperwhite" });
  out += codeMark(ctx, bx + 3, by + bd, bz - 1, bw - 6, bz - 2);
  return out;
}

/** CodePipeline: a wide outlet unit on top feeding a tall code box. */
function codePipelineProp(ctx, c) {
  const bx = c.x - 15, by = c.y - 7, bw = 30, bd = 14, bh = 38;
  let out = roundedBox(ctx, { x: bx, y: by, z: 0, w: bw, d: bd, h: bh, r: 1.5, material: "paperwhite" });
  out += codeMark(ctx, bx + 4, by + bd, 26, bw - 8, 16);
  const ux = c.x - 24, uy = c.y - 9, uw = 48, ud = 18, uz = bh, uh = 11;
  out += roundedBox(ctx, { x: ux, y: uy, z: uz, w: uw, d: ud, h: uh, r: 4, material: M });
  out += onFace(ctx, "left", ux, uy + ud, uz + uh,
    `<path d="M5 ${uh - 3}H${uw - 5}" ${ctx.paint({ stroke: "ink", sw: 1.2 })}/>` +
    `<path d="M${uw / 2 - 6} 4H${uw / 2 - 2}M${uw / 2 + 1} 4H${uw / 2 + 5}" ${ctx.paint({ stroke: "ink", sw: 1.4 })}/>`);
  return out;
}

/** CodeArtifact: a hexagon with the code mark between two broken hex brackets. */
function codeArtifactProp(ctx, c) {
  const cz = 26, hex = (cu, r) => arcPts(cu, cz, r, 90, 450, 6).slice(0, 6);
  const bracket = (a0) => [...arcPts(c.x, cz, 26, a0, a0 + 120, 2), ...arcPts(c.x, cz, 22, a0 + 120, a0, 2)];
  let out = slab(ctx, { y: c.y - 10, t: 4, material: M, pts: bracket(90) });
  out += slab(ctx, { y: c.y - 4, t: 8, material: "paperwhite", pts: hex(c.x, 17) });
  out += codeMark(ctx, c.x - 10, c.y + 4, cz + 7, 20, 14);
  out += slab(ctx, { y: c.y + 6, t: 4, material: M, pts: bracket(270) });
  return out;
}

/** CodeCatalyst: a thick C inside a ring broken into four arcs. */
function codeCatalystProp(ctx, c) {
  const cz = 26, y = c.y - 3, t = 6;
  let out = "";
  for (const [a0, a1] of [[-25, 60], [70, 165], [175, 260], [270, 325]]) {
    out += slab(ctx, { y, t, material: "paperwhite", smooth: true, pts: ringPts(c.x, cz, 25, 20.5, a0, a1, 10) });
  }
  out += slab(ctx, { y: y - 1, t: t + 2, material: M, smooth: true, pts: ringPts(c.x, cz, 17, 9, 40, 320, 36) });
  return out;
}

/** Cloud9: a cloud with a raised figure nine on its face. */
function cloud9Prop(ctx, c) {
  const y = c.y - 6, t = 7;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: cloudPts(c.x, 6, 1.1) });
  const fy = y + t, ft = 3, u0 = c.x, v0 = 26, R = 8.5, r = 4.2;
  out += slab(ctx, { y: fy, t: ft, material: "paperwhite", pts: [[u0 + r, 8], [u0 + R, 8], [u0 + R, v0], [u0 + r, v0]] });
  out += slab(ctx, { y: fy, t: ft, material: "paperwhite", pts: ringPts(u0, v0, R, r, 180, 360, 12), smooth: true });
  out += slab(ctx, { y: fy, t: ft, material: "paperwhite", pts: ringPts(u0, v0, R, r, 0, 180, 12), smooth: true });
  return out;
}

/** CloudShell: a cloud behind a dark terminal showing a prompt. */
function cloudShellProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 14, t: 6, material: M, smooth: true, pts: cloudPts(c.x - 9, 18, 0.72) });
  const x = c.x - 14, y = c.y - 4, w = 38, d = 6, h = 27;
  out += roundedBox(ctx, { x, y, z: 0, w, d, h, r: 1.5, material: "paperwhite" });
  out += onFace(ctx, "left", x, y + d, h, `<rect x="2.5" y="2.5" width="${w - 5}" height="${h - 5}" rx="1" ${ctx.paint({ fill: "charcoal-top", stroke: "ink", sw: 0.9 })}/>`);
  out += promptMark(ctx, x + 6, y + d, h - 7, w - 12, 13, "paperwhite-top", 2.2);
  return out;
}

/** Cloud Control API: a cloud with two arrows passing each other. */
function cloudControlProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 7, t: 7, material: M, smooth: true, pts: cloudPts(c.x + 2, 8, 1.05) });
  const y = c.y, t = 3.5;
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x - 26, 26], [c.x + 14, 26], 3.6, 10, 7) });
  out += slab(ctx, { y, t, material: "paperwhite", pts: arrowPts([c.x + 18, 15], [c.x - 22, 15], 3.6, 10, 7) });
  return out;
}

/** Cloud Development Kit: a cloud behind a stack of three cubes. */
function cdkProp(ctx, c) {
  let out = slab(ctx, { y: c.y - 14, t: 7, material: M, smooth: true, pts: cloudPts(c.x, 14, 1.0) });
  const s = 14, cy = c.y + 7;
  out += cube(ctx, { cx: c.x - 7.5, cy, z: 0, s, material: "paperwhite" });
  out += cube(ctx, { cx: c.x + 7.5, cy, z: 0, s, material: "paperwhite" });
  out += cube(ctx, { cx: c.x, cy, z: s, s, material: "paperwhite" });
  return out;
}

/** Infrastructure Composer: a 3 × 3 grid of nodes, a branching path through five. */
function composerProp(ctx, c) {
  const y = c.y, P = (u, z) => [c.x + u, y, z];
  const us = [-19, 0, 19], zs = [44, 25, 6];
  let out = "";
  for (const [a, b] of [[[-19, 25], [0, 44]], [[0, 44], [19, 44]], [[-19, 25], [0, 6]], [[0, 6], [19, 6]]]) {
    out += rod(ctx, P(...a), P(...b), { material: "stone", w: 2.6 });
  }
  const linked = new Set(["-19,25", "0,44", "19,44", "0,6", "19,6"]);
  for (const z of zs) for (const u of us) {
    out += linked.has(`${u},${z}`) ? ball(ctx, P(u, z), 6, M) : ball(ctx, P(u, z), 3.6, "paperwhite");
  }
  return out;
}

/** CLI: a window with a title bar of three dots and a shell prompt. */
function cliProp(ctx, c) {
  const x = c.x - 22, y = c.y - 4, w = 44, d = 7, h = 42;
  let out = roundedBox(ctx, { x, y, z: 0, w, d, h, r: 2, material: M });
  const dots = [5, 9.5, 14].map((u) => `<circle cx="${u}" cy="4.5" r="1.5" ${ctx.paint({ fill: "ink" })}/>`).join("");
  out += onFace(ctx, "left", x, y + d, h, dots +
    `<rect x="3" y="9" width="${w - 6}" height="${h - 12}" rx="1" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.9 })}/>`);
  out += promptMark(ctx, x + 8, y + d, h - 16, w - 16, 16, "ink", 2.4);
  return out;
}

/** SDKs: a solid cube inside the hexagonal outline of a larger glass cube. */
function sdkProp(ctx, c) {
  const a = 20, x0 = c.x - a, x1 = c.x + a, y0 = c.y - a, y1 = c.y + a, z0 = 2, z1 = 42;
  const E = (p, q) => rod(ctx, p, q, { material: M, w: 2.6 });
  // The three edges at the hidden back corner.
  let out = E([x0, y0, z0], [x1, y0, z0]) + E([x0, y0, z0], [x0, y1, z0]) + E([x0, y0, z0], [x0, y0, z1]);
  out += cube(ctx, { cx: c.x, cy: c.y, z: z0 + 11, s: 18, material: "paperwhite" });
  // The six silhouette edges (the hexagon); the three front edges are left out.
  out += E([x1, y0, z0], [x1, y1, z0]) + E([x0, y1, z0], [x1, y1, z0]);
  out += E([x1, y0, z0], [x1, y0, z1]) + E([x0, y1, z0], [x0, y1, z1]);
  out += E([x0, y0, z1], [x1, y0, z1]) + E([x0, y0, z1], [x0, y1, z1]);
  return out;
}

/** Corretto: a cup with a handle on a saucer, small cubes rising as steam. */
function correttoProp(ctx, c) {
  const cx = c.x - 3, cy = c.y + 2, r = 14, z = 3, h = 20;
  let out = cylinder(ctx, { cx, cy, z: 0, r: 23, h: z, material: "paperwhite" });
  out += cylinder(ctx, { cx, cy, z, r, h, material: M });
  out += onFace(ctx, "top", cx, cy, z + h, `<circle r="${r - 2.5}" ${ctx.paint({ fill: "hair-top", stroke: "ink", sw: 0.8 })}/>`);
  out += slab(ctx, { y: cy - 2, t: 4, material: M, pts: ringPts(cx + r - 1, z + h / 2, 7.5, 3.8, -90, 90, 10) });
  out += cube(ctx, { cx: c.x - 6, cy: c.y - 2, z: 29, s: 7, r: 1.2, material: "paperwhite" });
  out += cube(ctx, { cx: c.x + 3, cy: c.y - 6, z: 38, s: 6, r: 1, material: "paperwhite" });
  out += cube(ctx, { cx: c.x - 2, cy: c.y - 10, z: 46, s: 5, r: 1, material: "paperwhite" });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconCodeCommit = svc("codecommit", "AWS CodeCommit", "Kho Git được quản lý", "AWS-CodeCommit", codeCommitProp, 49);
export const awsIconCodeBuild = svc("codebuild", "AWS CodeBuild", "Build và test phần mềm", "AWS-CodeBuild", codeBuildProp, 53);
export const awsIconCodeDeploy = svc("codedeploy", "AWS CodeDeploy", "Tự động triển khai", "AWS-CodeDeploy", codeDeployProp, 55);
export const awsIconCodePipeline = svc("codepipeline", "AWS CodePipeline", "CI/CD pipeline", "AWS-CodePipeline", codePipelineProp, 49);
export const awsIconCodeArtifact = svc("codeartifact", "AWS CodeArtifact", "Kho artifact phần mềm", "AWS-CodeArtifact", codeArtifactProp, 52);
export const awsIconCodeCatalyst = svc("codecatalyst", "Amazon CodeCatalyst", "Nền tảng phát triển phần mềm", "Amazon-CodeCatalyst", codeCatalystProp, 51);
export const awsIconCloud9 = svc("cloud9", "AWS Cloud9", "IDE trên cloud", "AWS-Cloud9", cloud9Prop, 42);
export const awsIconCloudShell = svc("cloudshell", "AWS CloudShell", "Terminal trên trình duyệt", "AWS-CloudShell", cloudShellProp, 43);
export const awsIconCloudControlApi = svc("cloud-control-api", "AWS Cloud Control API", "API quản lý hạ tầng thống nhất", "AWS-Cloud-Control-API", cloudControlProp, 44);
export const awsIconCdk = svc("cdk", "AWS Cloud Development Kit (CDK)", "Infrastructure as Code bằng ngôn ngữ lập trình", "AWS-Cloud-Development-Kit", cdkProp, 48);
export const awsIconInfrastructureComposer = svc("infrastructure-composer", "AWS Infrastructure Composer", "Thiết kế trực quan hạ tầng", "AWS-Infrastructure-Composer", composerProp, 51);
export const awsIconCli = svc("cli", "AWS CLI", "Công cụ dòng lệnh", "AWS-Command-Line-Interface", cliProp, 42);
export const awsIconSdks = svc("sdks", "AWS SDKs", "Bộ thư viện lập trình", "AWS-Tools-and-SDKs", sdkProp, 44);
export const awsIconCorretto = svc("corretto", "Amazon Corretto", "Bản phân phối OpenJDK", "Amazon-Corretto", correttoProp, 51);

/** Group 14 in the icon set, catalog order. */
export const ICON_DEVELOPER_TOOLS_SERVICES = Object.freeze([
  awsIconCodeCommit, awsIconCodeBuild, awsIconCodeDeploy, awsIconCodePipeline, awsIconCodeArtifact, awsIconCodeCatalyst,
  awsIconCloud9, awsIconCloudShell, awsIconCloudControlApi, awsIconCdk, awsIconInfrastructureComposer, awsIconCli,
  awsIconSdks, awsIconCorretto,
]);
