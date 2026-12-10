/**
 * Azure group 10 · Integration – Tích hợp ứng dụng.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { slab } from "../shared/props.js";
import { ring, groundLine, drum, bolt, cube, tube, line2 } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsEventBridge, awsMq, awsStepFunctions } from "../aws/app-integration.js";
import { awsHealthLake } from "../aws/healthcare.js";
import { awsApiGateway } from "../aws/networking.js";

const { draw, reuse } = declare("integration");
const IN = "aws-integration";

function eventGridProp(ctx, c) {
  // An event with a flash on it crosses a grid and reaches every place that asked for it.
  const z = c.z, x = c.x - 27, y = c.y - 27, n = 6, g = 54 / n;
  let out = roundedBox(ctx, { x, y, z, w: 54, d: 54, h: 3, r: 2, material: IN });
  let grid = "";
  for (let k = 1; k < n; k++) grid += `M${k * g} 0V54M0 ${k * g}H54`;
  const ways = ["M-13 -13H18", "M-13 -13V18", "M-13 -13H2V2H18V18"].join("");
  out += onFace(ctx, "top", x, y, z + 3, line2(ctx, grid, "paperwhite-top", 1, 0.8));
  out += groundLine(ctx, c.x, c.y, z + 3, ways, { sw: 4 }) + groundLine(ctx, c.x, c.y, z + 3, ways, { color: "yellow-top", sw: 2.2 });
  const s = 16;
  out += roundedBox(ctx, { x: c.x - 13 - s / 2, y: c.y - 13 - s / 2, z: z + 3, w: s, d: s, h: s, r: 2, material: "charcoal" });
  out += bolt(ctx, { x: c.x - 17, y: c.y - 13, z: z + 18, s: 0.65 });
  return out + [[18, -13, "blue"], [-13, 18, "green"], [18, 18, "purple"]].map(([u, v, m]) => cube(ctx, c.x + u - 5, c.y + v - 5, z + 3, 10, m)).join("");
}

function dataManagerForEnergyProp(ctx, c) {
  // An oil pump jack beside a database: data from wells and surveys, kept in one place.
  const z = c.z, y = c.y - 8, px = c.x - 4, top = z + 34;
  let out = roundedBox(ctx, { x: c.x - 25, y: y - 9, z, w: 50, d: 18, h: 3, r: 1.5, material: "stone" });
  const post = (dx, dy) => tube(ctx, [[px + dx, y + dy, z + 3], [px, y, top]], "metal-top", 2.2);
  out += post(-9, -6) + post(9, -6);
  // The well head under the horse head, the engine and its crank at the other end.
  out += cylinder(ctx, { cx: c.x - 22, cy: y, z: z + 3, r: 2.6, h: 8, material: "charcoal" });
  out += tube(ctx, [[c.x - 22, y, z + 11], [c.x - 22, y, z + 27]], "charcoal-top", 0.8);
  out += roundedBox(ctx, { x: c.x + 10, y: y - 6, z: z + 3, w: 13, d: 12, h: 10, r: 1.5, material: "blue" });
  // The beam leans; the head at its low end is round.
  const beam = [[px - 18, top - 6], [px + 19, top + 5], [px + 18, top + 9], [px - 19, top - 1]];
  out += slab(ctx, { y: y - 2, t: 4, material: "yellow", pts: beam });
  out += slab(ctx, { y: y - 2.5, t: 5, material: "red", smooth: true, pts: [[px - 18, top + 1], [px - 18, top - 8], [px - 20, top - 11], [px - 23, top - 8], [px - 24, top - 3], [px - 22, top + 1]] });
  out += post(-9, 6) + post(9, 6);
  out += tube(ctx, [[px + 17, y + 3, top + 5], [px + 20, y + 6, z + 11]], "metal-top", 1.4);
  out += slab(ctx, { y: y + 6, t: 2.5, smooth: true, material: "charcoal", pts: ring(c.x + 17, z + 10, 6, 0, 360, 20).slice(0, -1) });
  return out + drum(ctx, { cx: c.x - 10, cy: c.y + 17, z, r: 10, tiers: 2, th: 7, material: IN });
}

/* ---------- services ---------- */

export const azureApiManagement = reuse(awsApiGateway, "api-management", "Azure API Management", "Publish and secure APIs", "Cổng quản lý API");
export const azureEventGrid = draw("event-grid", "Azure Event Grid", "Event routing at scale", "Định tuyến sự kiện", eventGridProp, 30, awsEventBridge);
export const azureLogicApps = reuse(awsStepFunctions, "logic-apps", "Azure Logic Apps", "Automated workflows", "Tự động hóa quy trình");
export const azureServiceBus = reuse(awsMq, "service-bus", "Azure Service Bus", "Enterprise message broker", "Trung chuyển tin nhắn doanh nghiệp");
export const azureHealthDataServices = reuse(awsHealthLake, "health-data-services", "Azure Health Data Services", "Managed health data platform", "Quản lý dữ liệu y tế");
export const azureDataManagerForEnergy = draw("data-manager-for-energy", "Azure Data Manager for Energy", "Energy exploration data platform", "Nền tảng dữ liệu ngành năng lượng", dataManagerForEnergyProp, 46);

/** The Integration services, in catalog order. */
export const AZURE_INTEGRATION_SERVICES = Object.freeze([
  azureApiManagement, azureEventGrid, azureLogicApps, azureServiceBus, azureHealthDataServices,
  azureDataManagerForEnergy,
]);
