/**
 * Google Cloud group 9 · Integration Services – Tích hợp ứng dụng.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { server } from "../shared/props.js";
import { codeSign, tube, box2, dot, line2, lines, browser, phone } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsAppFlow, awsEventBridgeScheduler, awsSqs, awsStepFunctions } from "../aws/app-integration.js";
import { awsAppFabric } from "../aws/business-apps.js";
import { awsApiGateway } from "../aws/networking.js";
import { azureEventGrid } from "../azure/integration.js";

const { draw, reuse } = declare("integration");
const IN = "aws-integration";

function apigeeProp(ctx, c) {
  // One control box with a dial on it, and a phone, a web page and a server plugged into it.
  const z = c.z, x = c.x - 13, y = c.y - 13, w = 26, d = 22, h = 24;
  const cable = (pts, m) => tube(ctx, pts.map(([u, v]) => [c.x + u, c.y + v, z + 1]), m, 2);
  let out = server(ctx, { x: c.x + 14, y: c.y - 27, z, w: 13, d: 13, h: 25, bays: 2 });
  out += cable([[20, -14], [20, 0], [13, 0]], "blue-top");
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: IN });
  out += onFace(ctx, "top", x, y, z + h, `<g transform="translate(${w / 2} ${d / 2})">${codeSign(ctx, 0, 0, 4.4, "ink", 2)}</g>`);
  out += onFace(ctx, "left", x, y + d, z + h, dot(ctx, w / 2, 10, 7, "paperwhite-top", 1) + line2(ctx, `M${w / 2 - 4.6} 12a5 5 0 0 1 9.2 0`, "green-left", 2) + line2(ctx, `M${w / 2} 11.5l2.6 -4`, "ink", 1.6) +
    [5, 13, 21].map((u, k) => dot(ctx, u, 20.4, 1.5, ["green-top", "yellow-top", "green-top"][k], 0.7)).join(""));
  out += cable([[-7, 9], [-7, 15], [-16, 15]], "green-top") + cable([[13, 4], [19, 4], [19, 10]], "orange-top");
  out += browser(ctx, { x: c.x + 10, y: c.y + 11, z, w: 17, h: 15, fill: "orange-top", draw: (W) => lines(ctx, 3, 8.5, W - 6, 2, { gap: 3.4, sw: 1.2 }) });
  return out + phone(ctx, { x: c.x - 26, y: c.y + 14, z, w: 13, h: 23, screen: (W) => box2(ctx, 1.4, 1.6, W - 2.8, 4, "green-top", { sw: 0.6 }) + line2(ctx, `M2 8.5h${W - 4}M2 11.5h${W - 6}`, "ink", 1, 0.6) });
}

/* ---------- services ---------- */

export const gcpApplicationIntegration = reuse(awsAppFabric, "application-integration", "Application Integration", "Connect business apps without code", "Kết nối ứng dụng doanh nghiệp không cần mã");
export const gcpIntegrationConnectors = reuse(awsAppFlow, "integration-connectors", "Integration Connectors", "Ready-made links to apps and data", "Đầu nối sẵn tới ứng dụng và dữ liệu");
export const gcpWorkflows = reuse(awsStepFunctions, "workflows", "Workflows", "Orchestrate services step by step", "Điều phối dịch vụ theo từng bước");
export const gcpApigee = draw("apigee", "Apigee API Management", "Manage the full life of APIs", "Quản lý toàn bộ vòng đời API", apigeeProp, 34, awsApiGateway);
export const gcpCloudTasks = reuse(awsSqs, "cloud-tasks", "Cloud Tasks", "Queue and run tasks later", "Hàng đợi tác vụ chạy bất đồng bộ");
export const gcpCloudScheduler = reuse(awsEventBridgeScheduler, "cloud-scheduler", "Cloud Scheduler", "Managed cron jobs", "Lập lịch tác vụ định kỳ");
export const gcpEventarc = reuse(azureEventGrid, "eventarc", "Eventarc", "Route events between services", "Định tuyến sự kiện giữa các dịch vụ");

/** The Integration Services services, in catalog order. */
export const GCP_INTEGRATION_SERVICES = Object.freeze([
  gcpApplicationIntegration, gcpIntegrationConnectors, gcpWorkflows, gcpApigee, gcpCloudTasks,
  gcpCloudScheduler, gcpEventarc,
]);
