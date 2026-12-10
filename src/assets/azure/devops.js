/**
 * Azure group 7 · DevOps – Quy trình DevOps.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, sphere, onFace } from "../../core/shapes.js";
import { slab } from "../shared/props.js";
import { panel, foot, tick, cross, padlock, magnifier, codeLines, gitGraph, tube, box2, line2, clipboard, lines, browser, officeTower } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsAuditManager } from "../aws/cryptography.js";
import { awsCodeArtifact, awsCodeCatalyst, awsCodeCommit, awsCodeGuruSecurity, awsCodePipeline } from "../aws/devtools.js";
import { awsQDeveloper } from "../aws/generative-ai.js";
import { awsProfessionalServices } from "../aws/support.js";

const { draw, reuse } = declare("devops");
const DO = "group-devops";

function boardsProp(ctx, c) {
  // A board with three columns of cards, one card on its way to the next column: work you can see moving.
  const z = c.z, w = 54, h = 37, x = c.x - 27, y = c.y - 4;
  let out = roundedBox(ctx, { x: x + 6, y: y - 3, z, w: 3, d: 9, h: 9, r: 1, material: "charcoal" }) + roundedBox(ctx, { x: x + w - 9, y: y - 3, z, w: 3, d: 9, h: 9, r: 1, material: "charcoal" });
  out += panel(ctx, { x, y, z: z + 8, w, h, t: 2.4, material: DO, draw: (W, H) => {
    const g = (W - 4) / 3;
    const cols = [["red-top", [["yellow", 0], ["blue", 1], ["purple", 2]]], ["yellow-top", [["green", 0], ["orange", 1]]], ["green-top", [["blue", 0], ["yellow", 1]]]];
    return cols.map(([m, cards], k) => {
      const u = 2 + k * g;
      return box2(ctx, u + 0.6, 2, g - 1.2, H - 4, "paperwhite-top", { rx: 1, sw: 0.7 }) + box2(ctx, u + 0.6, 2, g - 1.2, 3.6, m, { rx: 0.8, sw: 0.6 }) +
        cards.map(([q, r]) => box2(ctx, u + 2.5, 7.5 + r * 8.6, g - 5, 7, `${q}-top`, { rx: 0.8, sw: 0.7 }) + line2(ctx, `M${u + 4.5} ${10 + r * 8.6}h${g - 9}M${u + 4.5} ${12.2 + r * 8.6}h${g - 12}`, "ink", 0.8, 0.55)).join("");
    }).join("");
  } });
  return out + slab(ctx, { y: y + 7, t: 2, material: "teal", pts: [[c.x - 3, z + 13], [c.x + 13, z + 15], [c.x + 12, z + 25], [c.x - 4, z + 23]] }) +
    onFace(ctx, "left", c.x - 3, y + 9, z + 23, line2(ctx, "M2.5 2.5l8 -1M2.5 5.8l6 -0.8", "ink", 0.9, 0.6));
}

function testPlansProp(ctx, c) {
  // A clipboard of test cases, most passed and one failed, with a bug in front of it.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 8, y: c.y - 6, w: 22, z });
  out += clipboard(ctx, { x: c.x - 14, y: c.y - 7, z: z + 3, w: 34, h: 38, draw: (W) =>
    [0, 1, 2, 3].map((k) => (k === 2 ? cross(ctx, 8, 11.5 + k * 7, 0.9) : tick(ctx, 8, 11.5 + k * 7, 0.9)) + lines(ctx, 14, 11.5 + k * 7, W - 19, 1)).join("") });
  // The bug: a round body with spots, six feet, its head toward the viewer's left.
  const bx = c.x - 11, by = c.y + 14;
  for (const k of [-5, 0, 5]) out += tube(ctx, [[bx - 11, by + k, z], [bx - 5, by + k, z + 5], [bx + 5, by + k, z + 5], [bx + 11, by + k, z]], "charcoal-top", 0.8);
  out += sphere(ctx, { cx: bx, cy: by, cz: z + 6, r: 7, fill: "red-top" }) + sphere(ctx, { cx: bx, cy: by + 8, cz: z + 5, r: 3.6, fill: "charcoal-top", shine: false });
  const [sx, sy] = ctx.P(bx, by, z + 6);
  return out + [[-2, -4], [4, -2], [2, 4]].map(([u, v]) => `<circle cx="${(sx + u).toFixed(2)}" cy="${(sy + v).toFixed(2)}" r="1.4" ${ctx.paint({ fill: "ink" })}/>`).join("");
}

function gitHubEnterpriseProp(ctx, c) {
  // An office tower beside a box with a branch graph on it: Git for a whole company.
  const z = c.z;
  let out = officeTower(ctx, { x: c.x - 2, y: c.y - 26, z, w: 26, d: 24, h: 52, material: "blue" });
  const x = c.x - 24, y = c.y - 1, w = 36, d = 24, h = 24;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: DO });
  out += onFace(ctx, "left", x, y + d, z + h, box2(ctx, 3, 4, w - 6, h - 8, "paperwhite-top", { rx: 1.2, sw: 0.9 }) + gitGraph(ctx, 7, 15, w - 14, { branch: "orange-top", main: "blue-top" }));
  return out + onFace(ctx, "top", x, y, z + h, box2(ctx, 15, 0, 6, d, "yellow-top", { rx: 0, sw: 0.7 }));
}

function gitHubAdvancedSecurityProp(ctx, c) {
  // A magnifying glass over code finds a bug, a padlock guards the secrets in it.
  const z = c.z, x = c.x - 15, y = c.y - 15;
  let out = browser(ctx, { x, y, z, w: 42, h: 38, fill: `${DO}-top`, draw: (W) => codeLines(ctx, 4, 10, W - 10, 7, { gap: 3.8 }) });
  out += magnifier(ctx, { ox: c.x - 8, y: c.y + 4, oz: z + 25, r: 11, L: 9, rim: DO, draw: (r) =>
    line2(ctx, `M${r - 4.6} ${r - 3}l9.2 6M${r + 4.6} ${r - 3}l-9.2 6M${r - 5} ${r}h10`, "ink", 0.9) + `<ellipse cx="${r}" cy="${r}" rx="3" ry="4.2" ${ctx.paint({ fill: "red-top", stroke: "ink", sw: 0.8 })}/>` + line2(ctx, `M${r} ${r - 4}v8`, "ink", 0.7) });
  return out + padlock(ctx, { x: c.x - 25, y: c.y + 18, z, s: 1.15 });
}

/* ---------- services ---------- */

export const azureDevOps = reuse(awsCodeCatalyst, "azure-devops", "Azure DevOps", "Plan, build and ship software", "Bộ công cụ làm và phát hành phần mềm");
export const azureBoards = draw("boards", "Azure Boards", "Plan and track work", "Lập kế hoạch và theo dõi việc", boardsProp, 48);
export const azureRepos = reuse(awsCodeCommit, "repos", "Azure Repos", "Private Git repositories", "Kho mã Git riêng");
export const azurePipelines = reuse(awsCodePipeline, "pipelines", "Azure Pipelines", "Continuous build and deploy", "Build và triển khai tự động");
export const azureTestPlans = draw("test-plans", "Azure Test Plans", "Manual and exploratory testing", "Quản lý kiểm thử thủ công", testPlansProp, 45, awsAuditManager);
export const azureArtifacts = reuse(awsCodeArtifact, "artifacts", "Azure Artifacts", "Share packages with your team", "Kho gói phần mềm");
export const azureGitHubAdvancedSecurityAzureDevOps = reuse(awsCodeGuruSecurity, "github-advanced-security-azure-devops", "GitHub Advanced Security for Azure DevOps", "Code scanning in Azure DevOps", "Quét lỗi bảo mật mã trong Azure DevOps");
export const azureGitHubEnterprise = draw("github-enterprise", "GitHub Enterprise", "Git platform for companies", "Nền tảng Git cho doanh nghiệp", gitHubEnterpriseProp, 54, awsProfessionalServices);
export const azureGitHubAdvancedSecurity = draw("github-advanced-security", "GitHub Advanced Security", "Find secrets and flaws in code", "Tìm lỗ hổng và khóa bí mật trong mã", gitHubAdvancedSecurityProp, 43, awsCodeGuruSecurity);
export const azureGitHubCopilot = reuse(awsQDeveloper, "github-copilot", "GitHub Copilot", "AI coding assistant", "Trợ lý AI viết mã");

/** The DevOps services, in catalog order. */
export const AZURE_DEVOPS_SERVICES = Object.freeze([
  azureDevOps, azureBoards, azureRepos, azurePipelines, azureTestPlans, azureArtifacts,
  azureGitHubAdvancedSecurityAzureDevOps, azureGitHubEnterprise, azureGitHubAdvancedSecurity,
  azureGitHubCopilot,
]);
