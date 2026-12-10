/**
 * Azure group 6 · Developer Tools – Công cụ phát triển.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder } from "../../core/shapes.js";
import { slab } from "../shared/props.js";
import { panel, foot, tick, codeLines, header, box2, dot, line2, lines, browser, puzzlePts, dialGauge } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsSdks, awsToolkitVisualStudio, awsToolkitVsCode } from "../aws/devtools.js";
import { awsAppConfig } from "../aws/management.js";
import { awsCloudWatchApplicationSignals } from "../aws/monitoring.js";
import { awsSigner } from "../aws/security.js";

const { draw, reuse } = declare("developer-tools");
const DT = "aws-developer-tools";

function visualStudioProp(ctx, c) {
  // A wide window with a file tree, code, a break point, a run button and an output pane: the whole workshop on one screen.
  const z = c.z, w = 52, h = 40, x = c.x - 26, y = c.y - 3;
  let out = foot(ctx, { x: x + 12, y: y + 1, w: w - 24, z });
  return out + panel(ctx, { x, y, z: z + 3, w, h, t: 2.4, draw: (W, H) => {
    let f = header(ctx, W, "plum-top", 5) + box2(ctx, 0, 5, W, 5, "stone-top", { rx: 0 });
    f += `<path d="M14 5.8l3.4 1.7l-3.4 1.7Z" ${ctx.paint({ fill: "green-left", stroke: "ink", sw: 0.6 })}/>` + box2(ctx, 20, 6, 3, 3, "red-top") + line2(ctx, "M27 7.5h8M38 7.5h6", "ink", 1, 0.5);
    f += box2(ctx, 0, 10, 12, H - 10, "purple-top", { rx: 0 }) + [0, 1, 2, 3, 4, 5].map((k) => box2(ctx, k % 3 ? 4 : 2, 12.5 + k * 4.2, 2, 2, ["yellow-top", "blue-top", "green-top"][k % 3], { rx: 0.4 }) + line2(ctx, `M${k % 3 ? 7 : 5} ${13.5 + k * 4.2}h${k % 3 ? 3.5 : 5}`, "ink", 0.8, 0.55)).join("");
    f += box2(ctx, 12, 18.6, W - 12, 3.6, "yellow-top", { rx: 0, sw: 0.4 }) + codeLines(ctx, 17, 13.2, W - 22, 4, { gap: 3.6 }) + dot(ctx, 14.2, 20.4, 1.2, "red-top");
    return f + box2(ctx, 12, H - 11, W - 12, 11, "panel-left", { rx: 0 }) + line2(ctx, `M15 ${H - 7.6}h17M15 ${H - 4.2}h11`, "paperwhite-top", 1, 0.8);
  } });
}

function visualStudioCodeProp(ctx, c) {
  // A slim dark editor and one puzzle piece that clicks into it: light at the start, extended as you need.
  const z = c.z, w = 42, h = 35, x = c.x - 16, y = c.y - 12;
  let out = foot(ctx, { x: x + 9, y: y + 1, w: w - 18, z });
  out += panel(ctx, { x, y, z: z + 3, w, h, t: 2, material: "charcoal", draw: (W, H) =>
    box2(ctx, 0, 0, 5, H, "blue-left", { rx: 0 }) + [4, 9, 14].map((v) => dot(ctx, 2.5, v, 1.2, "paperwhite-top")).join("") +
    box2(ctx, 5, 0, 13, 4.6, "panel-right", { rx: 0 }) + line2(ctx, "M7 2.3h8", "paperwhite-top", 1) +
    codeLines(ctx, 9, 9, W - 13, 7, { gap: 3.5, light: true }) });
  const s = 17;
  return out + slab(ctx, { y: c.y + 11, t: 5, smooth: true, material: "blue", pts: puzzlePts(c.x - 24, z, s, { right: 1, top: 1 }) });
}

function appTestingProp(ctx, c) {
  // A web page under load, a gauge in front of it: how the app holds up when many people come.
  const z = c.z;
  let out = browser(ctx, { x: c.x - 15, y: c.y - 18, z, w: 42, h: 37, fill: `${DT}-top`, draw: (W) =>
    [0, 1, 2].map((k) => tick(ctx, 7, 11 + k * 7, 0.9) + lines(ctx, 13, 10.5 + k * 7, W - 17, 1)).join("") });
  return out + dialGauge(ctx, { ox: c.x - 9, y: c.y + 14, z, R: 16, material: DT });
}

function devTestLabsProp(ctx, c) {
  // Three test tubes in a rack, each with its own brew: separate environments for separate experiments.
  const z = c.z, x = c.x - 27, y = c.y - 9, w = 54, d = 18;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 4, r: 2, material: DT });
  for (const u of [1, w - 4]) out += roundedBox(ctx, { x: x + u, y: y + 2, z: z + 4, w: 3, d: d - 4, h: 17, r: 0.8, material: DT });
  const tubes = [[10.5, "green", 10], [27, "purple", 16], [43.5, "orange", 7]];
  for (const [u, m, lv] of tubes) {
    const cx = x + u, cy = y + d / 2;
    out += cylinder(ctx, { cx, cy, z: z + 4, r: 5.6, h: lv, material: m, sw: 1.1 });
    out += cylinder(ctx, { cx, cy, z: z + 4 + lv, r: 5.6, h: 30 - lv, material: "blue", sw: 1.1 });
    out += cylinder(ctx, { cx, cy, z: z + 34, r: 6.6, h: 1.8, material: "paperwhite", sw: 1.1 });
    const a = ctx.P(cx - 1.5, cy + 5.4, z + 4 + lv + 3), b = ctx.P(cx - 1.5, cy + 5.4, z + 31);
    out += `<path d="M${a.map((n) => n.toFixed(2)).join(" ")}L${b.map((n) => n.toFixed(2)).join(" ")}" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.6, opacity: 0.8 })}/>`;
  }
  // The front rail of the rack, over the tubes.
  return out + roundedBox(ctx, { x, y: y + d - 1, z: z + 17, w, d: 2.4, h: 5, r: 0.8, material: DT });
}

/* ---------- services ---------- */

export const azureAppConfiguration = reuse(awsAppConfig, "app-configuration", "Azure App Configuration", "Central app settings and feature flags", "Quản lý cấu hình ứng dụng");
export const azureSdks = reuse(awsSdks, "sdks", "Azure SDKs", "Libraries for many languages", "Thư viện cho nhiều ngôn ngữ");
export const azureVisualStudio = draw("visual-studio", "Visual Studio", "Full-featured IDE", "Môi trường lập trình đầy đủ", visualStudioProp, 44, awsToolkitVisualStudio);
export const azureVisualStudioCode = draw("visual-studio-code", "Visual Studio Code", "Lightweight code editor", "Trình soạn mã gọn nhẹ", visualStudioCodeProp, 40, awsToolkitVsCode);
export const azureAppTesting = draw("app-testing", "Azure App Testing", "Load and end-to-end testing", "Kiểm thử tải và kiểm thử ứng dụng", appTestingProp, 42, awsCloudWatchApplicationSignals);
export const azureArtifactSigning = reuse(awsSigner, "artifact-signing", "Artifact Signing", "Managed code signing", "Ký số phần mềm");
export const azureDevTestLabs = draw("devtest-labs", "Azure DevTest Labs", "Quick dev and test environments", "Môi trường thử nghiệm dựng nhanh", devTestLabsProp, 40);

/** The Developer Tools services, in catalog order. */
export const AZURE_DEVELOPER_TOOLS_SERVICES = Object.freeze([
  azureAppConfiguration, azureSdks, azureVisualStudio, azureVisualStudioCode, azureAppTesting,
  azureArtifactSigning, azureDevTestLabs,
]);
