/**
 * Azure group 8 · Hybrid + Multicloud – Hybrid và multicloud.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, sphere, onFace } from "../../core/shapes.js";
import { server, slab, chip, building } from "../shared/props.js";
import { ring, flatCloud, star, ballCloud, waves, tube, box2, dot, line2 } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsEksAnywhere } from "../aws/containers.js";
import { awsOutposts, awsTelcoNetworkBuilder, awsWavelength } from "../aws/hybrid-edge.js";
import { awsElementalOnPremises } from "../aws/media.js";
import { awsApplicationMigrationService } from "../aws/migration.js";
import { awsSnowballEdge } from "../aws/storage.js";

const { draw, reuse } = declare("hybrid-multicloud");
const HE = "aws-hybrid-edge";

function arcProp(ctx, c) {
  // One arch over a customer's building, a server and a cloud: the same tools for all of them, wherever they run.
  const z = c.z, y = c.y - 12, R = 28, r = 23;
  let out = slab(ctx, { y, t: 6, smooth: true, material: HE, pts: ring(c.x, z + 11, R, 0, 180, 32).concat([[c.x - R, z], [c.x - r, z]], ring(c.x, z + 11, r, 180, 0, 32), [[c.x + r, z], [c.x + R, z]]) });
  out += building(ctx, { x: c.x - 25, y: c.y + 4, z, w: 14, d: 13, h: 11 });
  out += server(ctx, { x: c.x - 5, y: c.y + 2, z, w: 11, d: 13, h: 20, bays: 3 });
  return out + flatCloud(ctx, { ox: c.x + 17, y: c.y + 8, oz: z, s: 0.5, t: 4, material: "blue" });
}

function stackHubProp(ctx, c) {
  // A stack of equal units in the customer's own building, a cloud on top: Azure services without leaving the site.
  const z = c.z, x = c.x - 2, y = c.y - 23, w = 27, d = 26;
  let out = "";
  for (let k = 0; k < 4; k++) {
    out += roundedBox(ctx, { x, y, z: z + k * 9, w, d, h: 8.4, r: 1.5, material: k % 2 ? "charcoal" : HE });
    out += onFace(ctx, "left", x, y + d, z + k * 9 + 8.4, box2(ctx, 2.6, 2, 13, 4.4, k % 2 ? "panel-right" : "paperwhite-left", { rx: 0.8, sw: 0.7 }) + line2(ctx, "M4.5 4.2h7", k % 2 ? "metal-top" : "ink", 0.8, 0.7) + dot(ctx, 19.5, 4.2, 1.2, "green-top") + dot(ctx, 23, 4.2, 1.2, "yellow-top"));
  }
  out += ballCloud(ctx, x + w / 2, y + d / 2, z + 40, 1.05);
  return out + building(ctx, { x: c.x - 25, y: c.y + 4, z, w: 22, d: 19, h: 14 });
}

function stackEdgeProp(ctx, c) {
  // A low appliance with an AI chip on top and an antenna: cloud computing beside the machines that make the data.
  const z = c.z, x = c.x - 26, y = c.y - 20, w = 52, d = 40, h = 11;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2.5, material: "charcoal" });
  out += onFace(ctx, "left", x, y + d, z + h, [0, 1, 2, 3].map((k) => box2(ctx, 4 + k * 7, 2.8, 5.6, 5.4, "panel-right", { rx: 0.8, sw: 0.8 })).join("") + box2(ctx, 34, 2.8, 9, 5.4, `${HE}-top`, { rx: 0.8, sw: 0.8 }) + dot(ctx, 47, 4, 1.2, "green-top") + dot(ctx, 47, 7.5, 1.2, "yellow-top"));
  out += tube(ctx, [[x + w - 6, y + 6, z + h], [x + w - 6, y + 6, z + h + 14]], "metal-top", 1.4) + sphere(ctx, { cx: x + w - 6, cy: y + 6, cz: z + h + 15, r: 2, fill: "red-top" }) + waves(ctx, [x + w - 6, y + 6, z + h + 16], { n: 2, color: `${HE}-left` });
  out += chip(ctx, { x: c.x - 19, y: c.y - 15, z: z + h, s: 28, board: "green", die: HE });
  return out + star(ctx, { ox: c.x - 5, y: c.y - 2, oz: z + h + 16, r: 7 });
}

/* ---------- services ---------- */

export const azureArc = draw("arc", "Azure Arc", "Manage servers and apps anywhere", "Quản lý tài nguyên ở mọi nơi", arcProp, 42, awsApplicationMigrationService);
export const azureLocal = reuse(awsOutposts, "local", "Azure Local", "Azure infrastructure on your site", "Hạ tầng Azure tại chỗ");
export const azureStackHub = draw("stack-hub", "Azure Stack Hub", "Azure services in your datacenter", "Dịch vụ Azure trong trung tâm dữ liệu riêng", stackHubProp, 47, awsElementalOnPremises);
export const azureStackEdge = draw("stack-edge", "Azure Stack Edge", "Edge appliance with AI compute", "Thiết bị biên có năng lực AI", stackEdgeProp, 34, awsSnowballEdge);
export const azureOperatorNexus = reuse(awsWavelength, "operator-nexus", "Azure Operator Nexus", "Hybrid cloud for telecom networks", "Cloud lai cho nhà mạng viễn thông");
export const azureOperatorServiceManager = reuse(awsTelcoNetworkBuilder, "operator-service-manager", "Azure Operator Service Manager", "Deploy and update telecom services", "Triển khai dịch vụ viễn thông");
export const azureAksEdgeEssentials = reuse(awsEksAnywhere, "aks-edge-essentials", "Azure Kubernetes Service Edge Essentials", "Lightweight Kubernetes at the edge", "Kubernetes gọn nhẹ tại biên");

/** The Hybrid + Multicloud services, in catalog order. */
export const AZURE_HYBRID_MULTICLOUD_SERVICES = Object.freeze([
  azureArc, azureLocal, azureStackHub, azureStackEdge, azureOperatorNexus, azureOperatorServiceManager,
  azureAksEdgeEssentials,
]);
