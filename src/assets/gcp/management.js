/**
 * Google Cloud group 10 · Management Tools – Quản trị hạ tầng.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder } from "../../core/shapes.js";
import { server, crate } from "../shared/props.js";
import { groundLine, panel, foot, padlock, drum, tube, box2, dot, line2, shipWheel } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsMarketplace } from "../aws/business-apps.js";
import { awsEks } from "../aws/containers.js";
import { awsBillingCostManagement, awsCostExplorer, awsSustainability } from "../aws/cost-management.js";
import { awsCloudControlApi, awsCloudShell } from "../aws/devtools.js";
import { awsConfig, awsControlTower, awsManagementConsole, awsServiceCatalog } from "../aws/management.js";
import { awsApiGateway } from "../aws/networking.js";
import { azureAdvisor } from "../azure/management.js";

const { draw, reuse } = declare("management");
const MG = "aws-management";

function cloudEndpointsProp(ctx, c) {
  // A server with three sockets on its front: two plugs are in, the third endpoint is locked.
  const z = c.z, x = c.x - 24, y = c.y - 22, w = 48, d = 22, h = 31;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: MG });
  const us = [9, 24, 39], sock = (u) => dot(ctx, u, 17, 6, "paperwhite-top", 1.1) + line2(ctx, `M${u - 2} 15v4M${u + 2} 15v4`, "ink", 1.6);
  out += onFace(ctx, "left", x, y + d, z + h, us.map(sock).join("") + line2(ctx, "M5 5.5h20", "ink", 1.2, 0.5) + dot(ctx, 37, 5.5, 1.4, "green-top") + dot(ctx, 42, 5.5, 1.4, "green-top"));
  const plug = (u, m) => {
    const px = x + u, py = y + d, pz = z + h - 17;
    return tube(ctx, [[px, py + 10, pz], [px, py + 13, pz - 2], [px, py + 15, pz - 7], [px, py + 16, z + 1], [px, py + 27, z + 1]], "charcoal-top", 1.8) + roundedBox(ctx, { x: px - 4, y: py + 1, z: pz - 4, w: 8, d: 9, h: 8, r: 1.6, material: m });
  };
  out += padlock(ctx, { x: x + us[2] - 6.4, y: y + d + 0.6, z: z + 5, s: 0.95 });
  return out + plug(us[1], "orange") + plug(us[0], "teal");
}

function configConnectorProp(ctx, c) {
  // A ship's wheel steers a server, a database and a crate: cloud resources run from Kubernetes.
  const z = c.z;
  const d = "M-12 -14V14M-12 -14H16M-12 -14L12 12";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 3.8 }) + groundLine(ctx, c.x, c.y, z, d, { color: `${MG}-top`, sw: 2 });
  out += cylinder(ctx, { cx: c.x - 12, cy: c.y - 14, z, r: 9, h: 4, material: "charcoal" }) + roundedBox(ctx, { x: c.x - 14, y: c.y - 17, z: z + 4, w: 4, d: 4, h: 10, r: 0.8, material: "charcoal" });
  out += shipWheel(ctx, { ox: c.x - 12, y: c.y - 13, oz: z + 23, R: 12, t: 3 });
  out += server(ctx, { x: c.x + 13, y: c.y - 21, z, w: 13, d: 13, h: 20, bays: 2 });
  return out + crate(ctx, { x: c.x + 7, y: c.y + 7, z, s: 13, material: "orange" }) + drum(ctx, { cx: c.x - 15, cy: c.y + 16, z, r: 9, tiers: 2, th: 6.5 });
}

function serviceUsageProp(ctx, c) {
  // A switch board: each row is a service, its switch on or off.
  const z = c.z, x = c.x - 22, y = c.y - 4, w = 44, h = 39;
  const rows = [["blue-top", 1], ["orange-top", 1], ["purple-top", 0], ["yellow-top", 1]];
  return foot(ctx, { x: x + 8, y: y + 2, w: w - 16, z }) + panel(ctx, { x, y, z: z + 3, w, h, t: 4, material: MG, draw: (W, H) =>
    box2(ctx, 2.2, 2.2, W - 4.4, H - 4.4, "paperwhite-top", { rx: 1.6, sw: 0.9 }) + rows.map(([m, on], k) => {
      const v = 8 + k * 7.8;
      return box2(ctx, 5.5, v - 2.5, 5, 5, m, { rx: 1, sw: 0.9 }) + line2(ctx, `M13.5 ${v}h${[10, 8, 11, 7][k]}`, "ink", 1.4, 0.6) + box2(ctx, W - 16.5, v - 2.8, 11, 5.6, on ? "green-left" : "stone-right", { rx: 2.8, sw: 1 }) + dot(ctx, on ? W - 8.3 : W - 13.7, v, 2.2, "paperwhite-top", 0.9);
    }).join("") });
}

/* ---------- services ---------- */

export const gcpCloudConsole = reuse(awsManagementConsole, "cloud-console", "Google Cloud console", "Web console for Google Cloud", "Bảng điều khiển web của Google Cloud");
export const gcpCloudShell = reuse(awsCloudShell, "cloud-shell", "Cloud Shell", "Command line in the browser", "Dòng lệnh trên trình duyệt");
export const gcpCloudEndpoints = draw("cloud-endpoints", "Cloud Endpoints", "Deploy and protect your APIs", "Triển khai và bảo vệ API", cloudEndpointsProp, 36, awsApiGateway);
export const gcpCloudApis = reuse(awsCloudControlApi, "cloud-apis", "Cloud APIs", "Control Google Cloud from code", "Điều khiển Google Cloud bằng mã");
export const gcpServiceCatalog = reuse(awsServiceCatalog, "service-catalog", "Service Catalog", "Approved solutions for your company", "Danh mục giải pháp nội bộ");
export const gcpCloudBilling = reuse(awsBillingCostManagement, "cloud-billing", "Cloud Billing", "Track and control costs", "Theo dõi và kiểm soát chi phí");
export const gcpCarbonFootprint = reuse(awsSustainability, "carbon-footprint", "Carbon Footprint", "Measure cloud carbon emissions", "Đo lượng phát thải carbon");
export const gcpConfigConnector = draw("config-connector", "Config Connector", "Manage resources through Kubernetes", "Quản lý tài nguyên qua Kubernetes", configConnectorProp, 36, awsEks);
export const gcpRecommender = reuse(azureAdvisor, "recommender", "Recommender", "Usage recommendations and insights", "Khuyến nghị tối ưu");
export const gcpCloudHub = reuse(awsControlTower, "cloud-hub", "Cloud Hub", "One place to watch and run resources", "Nơi quản lý tập trung tài nguyên");
export const gcpCloudMarketplace = reuse(awsMarketplace, "cloud-marketplace", "Google Cloud Marketplace", "Ready-to-use software", "Chợ phần mềm cloud");
export const gcpServiceUsage = draw("service-usage", "Service Usage", "Turn APIs and services on or off", "Bật hoặc tắt API và dịch vụ", serviceUsageProp, 42, awsConfig);
export const gcpAppOptimize = reuse(awsCostExplorer, "app-optimize-api", "App Optimize API", "Cost and usage data per application", "Dữ liệu chi phí theo từng ứng dụng");

/** The Management Tools services, in catalog order. */
export const GCP_MANAGEMENT_SERVICES = Object.freeze([
  gcpCloudConsole, gcpCloudShell, gcpCloudEndpoints, gcpCloudApis, gcpServiceCatalog, gcpCloudBilling,
  gcpCarbonFootprint, gcpConfigConnector, gcpRecommender, gcpCloudHub, gcpCloudMarketplace,
  gcpServiceUsage, gcpAppOptimize,
]);
