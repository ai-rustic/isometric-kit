/**
 * Azure group 12 · Management and Governance – Quản trị hạ tầng.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { server, crate, building, ghostBox } from "../shared/props.js";
import { panel, foot, tick, loopArrows, cube, tube, box2, moveArrow, lines, browser, lighthouse } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsEc2 } from "../aws/compute.js";
import { awsBillingCostManagement } from "../aws/cost-management.js";
import { awsCloudShell } from "../aws/devtools.js";
import { awsAssistant } from "../aws/generative-ai.js";
import { awsCloudFormation, awsHealthDashboard, awsManagementConsole, awsResilienceHub, awsResourceGroups, awsServiceCatalog, awsSystemsManager, awsTrustedAdvisor } from "../aws/management.js";
import { awsApplicationMigrationService, awsMigrationHubStrategy } from "../aws/migration.js";
import { awsCloudWatch, awsFaultInjectionService, awsManagedGrafana, awsOpsAgent } from "../aws/monitoring.js";
import { awsVerifiedPermissions } from "../aws/security.js";
import { awsBackup } from "../aws/storage.js";

const { draw, reuse } = declare("management");
const MG = "aws-management";

function advisorProp(ctx, c) {
  // A report with three scores and a lit bulb in front of it: ideas to make your setup better.
  const z = c.z;
  let out = browser(ctx, { x: c.x - 13, y: c.y - 16, z, w: 40, h: 36, fill: `${MG}-top`, draw: (W) =>
    [["green-top", 24], ["yellow-top", 15], ["red-top", 9]].map(([m, w], k) => lines(ctx, 5, 9.5 + k * 9, 12, 1) + box2(ctx, 5, 11.5 + k * 9, W - 10, 3.6, "stone-top", { rx: 1.4, sw: 0.6 }) + box2(ctx, 5, 11.5 + k * 9, w, 3.6, m, { rx: 1.4, sw: 0.6 })).join("") });
  const bx = c.x - 12, by = c.y + 15;
  out += cylinder(ctx, { cx: bx, cy: by, z, r: 7, h: 2.5, material: "charcoal" }) + cylinder(ctx, { cx: bx, cy: by, z: z + 2.5, r: 3.6, h: 7, material: "metal" });
  out += sphere(ctx, { cx: bx, cy: by, cz: z + 17.5, r: 8, fill: "yellow-top" });
  const [px, py] = ctx.P(bx, by, z + 17.5);
  out += `<path d="M${px - 3} ${py + 7}L${px - 4} ${py - 1}l2.5 2.5l1.5 -2.5l1.5 2.5l2.5 -2.5L${px + 3} ${py + 7}" ${ctx.paint({ stroke: "orange-left", sw: 1.4 })}/>`;
  return out + [-150, -120, -90, -60, -30].map((a) => { const r = (a * Math.PI) / 180; return `<path d="M${(px + 13 * Math.cos(r)).toFixed(2)} ${(py + 13 * Math.sin(r)).toFixed(2)}L${(px + 17 * Math.cos(r)).toFixed(2)} ${(py + 17 * Math.sin(r)).toFixed(2)}" ${ctx.paint({ stroke: "yellow-left", sw: 2 })}/>`; }).join("");
}

function policyProp(ctx, c) {
  // A rule sheet beside a barrier: what fits the rules passes, the rest waits.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 18, y: c.y - 17, w: 18, z });
  out += panel(ctx, { x: c.x - 24, y: c.y - 18, z: z + 3, w: 30, h: 37, t: 2, draw: (W) =>
    box2(ctx, 0, 0, W, 6, `${MG}-top`, { rx: 0, sw: 0.7 }) + [0, 1, 2].map((k) => box2(ctx, 4, 10 + k * 8, 5, 5, "paperwhite-top", { rx: 0.8, sw: 0.8 }) + tick(ctx, 6.5, 12.3 + k * 8, 0.7, "green-left", 1.5) + lines(ctx, 12, 12.5 + k * 8, W - 16, 1)).join("") });
  // The cube that passed, behind the arm; the one that waits, in front of it.
  out += cube(ctx, c.x + 11, c.y - 12, z, 10, "green");
  const y = c.y + 7, px = c.x - 24;
  out += roundedBox(ctx, { x: px, y: y - 4, z, w: 9, d: 9, h: 17, r: 2, material: "charcoal" });
  const L = 43, n = 6;
  out += roundedBox(ctx, { x: px + 7, y: y - 1.5, z: z + 11, w: L, d: 3.5, h: 4, r: 0.6, material: "paperwhite" });
  out += onFace(ctx, "left", px + 7, y + 2, z + 15, Array.from({ length: n }, (_, k) => (k % 2 ? "" : box2(ctx, (k * L) / n, 0, L / n, 4, "red-top", { rx: 0, sw: 0.6 }))).join(""));
  out += onFace(ctx, "top", px + 7, y - 1.5, z + 15, Array.from({ length: n }, (_, k) => (k % 2 ? "" : box2(ctx, (k * L) / n, 0, L / n, 3.5, "red-top", { rx: 0, sw: 0.6 }))).join(""));
  return out + cube(ctx, c.x + 3, c.y + 15, z, 10, "red");
}

function updateManagerProp(ctx, c) {
  // A server inside a loop of arrows, a patch on its front: updates that come round on schedule.
  const z = c.z, x = c.x - 13, y = c.y - 13, w = 27, d = 25, h = 42;
  let out = loopArrows(ctx, c.x, c.y, z, 25, `${MG}-left`);
  out += server(ctx, { x, y, z, w, d, h, bays: 4 });
  // The patch: a tile with a down arrow, stitched on.
  const s = 18;
  out += panel(ctx, { x: x + 4, y: y + d, z: z + 11, w: s, h: s, t: 2, material: MG, draw: (W, H) =>
    `<rect x="1.8" y="1.8" width="${W - 3.6}" height="${H - 3.6}" rx="1" ${ctx.paint({ stroke: "paperwhite-top", sw: 1, dash: "2 1.6" })}/>` +
    `<path d="M${W / 2 - 2} 4h4v5h3.2l-5.2 5.5l-5.2 -5.5h3.2Z" ${ctx.paint({ fill: "green-top", stroke: "ink", sw: 0.9 })}/>` });
  return out;
}

function lighthouseProp(ctx, c) {
  // A lighthouse among the houses of many customers: one operator watches over all of them.
  const z = c.z;
  const house = (u, v, roof) => building(ctx, { x: c.x + u, y: c.y + v, z, w: 15, d: 11, h: 9, roof });
  let out = lighthouse(ctx, { cx: c.x - 8, cy: c.y - 8, z, roof: MG });
  return out + house(-27, 13, "blue") + house(13, -24, "green") + house(8, 12, "yellow");
}

function resourceMoverProp(ctx, c) {
  // A crate flies from one region to another, each region marked by its pin.
  const z = c.z;
  const region = (u, v, m) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z, r: 13, h: 4, material: m });
  const pin = (u, v, m) => mapPin(ctx, c.x + u, c.y + v, z + 4, m);
  let out = region(15, -15, "green") + pin(9, -24, MG) + region(-15, 15, "blue") + pin(-24, 9, "orange");
  out += crate(ctx, { x: c.x - 19, y: c.y + 11, z: z + 4, s: 11 });
  out += moveArrow(ctx, [c.x - 13, c.y + 17, z + 16], [c.x + 16, c.y - 12, z + 17], { lift: 22, color: MG });
  out += ghostBox(ctx, { x: c.x + 11, y: c.y - 17, z: z + 4, w: 11, d: 11, h: 11, material: "yellow" });
  return out;
}

/** A map pin standing at (cx, cy, z), 19 tall. */
function mapPin(ctx, cx, cy, z, material) {
  return tube(ctx, [[cx, cy, z], [cx, cy, z + 12]], "metal-top", 1.6) + sphere(ctx, { cx, cy, cz: z + 15, r: 4.2, fill: `${material}-top` });
}

/* ---------- services ---------- */

export const azurePortal = reuse(awsManagementConsole, "portal", "Microsoft Azure portal", "Web console for Azure", "Bảng điều khiển web của Azure");
export const azureCopilot = reuse(awsAssistant, "copilot", "Azure Copilot", "AI assistant for cloud operations", "Trợ lý AI vận hành cloud");
export const azureMonitor = reuse(awsCloudWatch, "monitor", "Azure Monitor", "Metrics, logs and alerts", "Giám sát ứng dụng và hạ tầng");
export const azureManagedGrafana = reuse(awsManagedGrafana, "managed-grafana", "Azure Managed Grafana", "Managed Grafana dashboards", "Dashboard Grafana có quản lý");
export const azureServiceHealth = reuse(awsHealthDashboard, "service-health", "Azure Service Health", "Status of the Azure services you use", "Tình trạng dịch vụ Azure");
export const azureAdvisor = draw("advisor", "Azure Advisor", "Best practice recommendations", "Khuyến nghị tối ưu", advisorProp, 42, awsMigrationHubStrategy);
export const azureCostManagement = reuse(awsBillingCostManagement, "cost-management", "Microsoft Cost Management", "Track and optimize cloud costs", "Theo dõi và tối ưu chi phí");
export const azurePolicy = draw("policy", "Azure Policy", "Enforce rules on resources", "Áp quy định lên tài nguyên", policyProp, 41, awsVerifiedPermissions);
export const azureResourceManager = reuse(awsResourceGroups, "resource-manager", "Azure Resource Manager", "Deploy and group resources", "Triển khai và gom nhóm tài nguyên");
export const azureResourceManagerTemplates = reuse(awsCloudFormation, "resource-manager-templates", "Azure Resource Manager templates", "Infrastructure as code", "Khai báo hạ tầng bằng mã");
export const azureAutomation = reuse(awsSystemsManager, "automation", "Azure Automation", "Automate cloud management tasks", "Tự động hóa việc quản trị");
export const azureUpdateManager = draw("update-manager", "Azure Update Manager", "Patch servers at scale", "Cập nhật bản vá cho máy chủ", updateManagerProp, 46, awsEc2);
export const azureCloudShell = reuse(awsCloudShell, "cloud-shell", "Azure Cloud Shell", "Command line in the browser", "Dòng lệnh trên trình duyệt");
export const azureLighthouse = draw("lighthouse", "Azure Lighthouse", "Manage many customer tenants", "Quản lý nhiều khách hàng", lighthouseProp, 42, awsTrustedAdvisor);
export const azureManagedApplications = reuse(awsServiceCatalog, "managed-applications", "Azure Managed Applications", "Catalog of managed cloud offers", "Danh mục ứng dụng có quản lý");
export const azureChaosStudio = reuse(awsFaultInjectionService, "chaos-studio", "Azure Chaos Studio", "Fault injection experiments", "Tạo sự cố để thử độ bền");
export const azureInfrastructureResiliencyManager = reuse(awsResilienceHub, "infrastructure-resiliency-manager", "Azure Infrastructure Resiliency Manager", "Set and check resiliency goals", "Đặt và kiểm tra mục tiêu phục hồi");
export const azureBackup = reuse(awsBackup, "backup", "Azure Backup", "Managed backups", "Sao lưu dữ liệu");
export const azureResourceMover = draw("resource-mover", "Azure Resource Mover", "Move resources between regions", "Chuyển tài nguyên giữa các region", resourceMoverProp, 38, awsApplicationMigrationService);
export const azureSreAgent = reuse(awsOpsAgent, "sre-agent", "Azure SRE Agent", "AI agent for incident response", "AI agent xử lý sự cố");

/** The Management and Governance services, in catalog order. */
export const AZURE_MANAGEMENT_SERVICES = Object.freeze([
  azurePortal, azureCopilot, azureMonitor, azureManagedGrafana, azureServiceHealth, azureAdvisor,
  azureCostManagement, azurePolicy, azureResourceManager, azureResourceManagerTemplates, azureAutomation,
  azureUpdateManager, azureCloudShell, azureLighthouse, azureManagedApplications, azureChaosStudio,
  azureInfrastructureResiliencyManager, azureBackup, azureResourceMover, azureSreAgent,
]);
