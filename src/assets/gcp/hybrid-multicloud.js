/**
 * Google Cloud group 7 · Distributed Cloud, Hybrid and Multicloud – Cloud phân tán, hybrid và multicloud.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, cylinder } from "../../core/shapes.js";
import { server, slab } from "../shared/props.js";
import { ring, groundLine, panel, foot, pathArrow, gitGraph, box2, dot, lines, flatWheel } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsEks, awsEksAnywhere, awsEksAutoMode } from "../aws/containers.js";
import { awsLocalZones, awsOutposts } from "../aws/hybrid-edge.js";
import { awsCloudMap, awsVpcLattice } from "../aws/networking.js";
import { azureKubernetesFleetManager } from "../azure/containers.js";
import { azureEnclave } from "../azure/networking.js";

const { draw, reuse } = declare("hybrid-multicloud");
const HY = "aws-hybrid-edge";

function locationFinderProp(ctx, c) {
  // Three regions, each with a server; the pin marks the one that fits best.
  const z = c.z;
  const isle = (u, v, m, h) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z, r: 12, h: 4, material: m }) + server(ctx, { x: c.x + u - 6, y: c.y + v - 6, z: z + 4, w: 12, d: 12, h, bays: h > 14 ? 2 : 1 });
  const d = "M-12 -14L15 -4M-12 -14L-10 14M15 -4L-10 14";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 1.5, dash: "3 2.5", opacity: 0.7 });
  out += isle(-13, -14, "blue", 14) + isle(15, -5, HY, 14);
  out += cylinder(ctx, { cx: c.x - 8, cy: c.y + 14, z, r: 13, h: 4, material: "green" }) + server(ctx, { x: c.x - 15, y: c.y + 8, z: z + 4, w: 13, d: 12, h: 14, bays: 1 });
  // The pin: a drop that points down, a hole in its head.
  const ox = c.x - 8.5, oz = z + 33, r = 8, y = c.y + 13;
  out += slab(ctx, { y, t: 3.5, smooth: true, material: "red", pts: [[ox, z + 18.5], ...ring(ox, oz, r, -35, 215, 22)] });
  return out + onFace(ctx, "left", ox - r, y + 3.5, oz + r, dot(ctx, r, r, 3.4, "paperwhite-top", 1));
}

function configSyncProp(ctx, c) {
  // One page with a branch graph feeds two clusters the same configuration.
  const z = c.z;
  let out = foot(ctx, { x: c.x - 14, y: c.y - 21, w: 24, z });
  out += panel(ctx, { x: c.x - 20, y: c.y - 22, z: z + 3, w: 36, h: 33, t: 2.2, draw: (W) => box2(ctx, 0, 0, W, 5, `${HY}-top`, { rx: 0, sw: 0.9 }) +
    gitGraph(ctx, 6, 16, W - 12, { main: "blue-top", branch: "orange-top" }) + lines(ctx, 5, 22, W - 10, 3, { gap: 3.4, sw: 1.2 }) });
  out += pathArrow(ctx, c.x, c.y, z, [[-6, -14], [-14, -14], [-14, -2]], { color: "teal-left", sw: 2.2 }) + pathArrow(ctx, c.x, c.y, z, [[2, -14], [17, -14], [17, -9]], { color: "teal-left", sw: 2.2 });
  return out + flatWheel(ctx, { cx: c.x + 16, cy: c.y + 9, z, r: 8.5, material: "orange" }) + flatWheel(ctx, { cx: c.x - 14, cy: c.y + 16, z, r: 8.5 });
}

/* ---------- services ---------- */

export const gcpDistributedCloudConnected = reuse(awsOutposts, "distributed-cloud-connected", "Google Distributed Cloud connected", "Google Cloud at your own site", "Google Cloud tại cơ sở của bạn");
export const gcpDistributedCloudAirGapped = reuse(azureEnclave, "distributed-cloud-air-gapped", "Google Distributed Cloud air-gapped", "Cloud cut off from the internet", "Cloud tách biệt khỏi Internet");
export const gcpDistributedCloudSoftware = reuse(awsEksAnywhere, "distributed-cloud-software-only", "Google Distributed Cloud software only", "GKE on your own hardware", "GKE trên phần cứng của bạn");
export const gcpGkeMultiCloud = reuse(azureKubernetesFleetManager, "gke-multi-cloud", "GKE Multi-Cloud", "Manage Kubernetes clusters in other clouds", "Quản lý cụm Kubernetes ở cloud khác");
export const gcpCloudServiceMesh = reuse(awsVpcLattice, "cloud-service-mesh", "Cloud Service Mesh", "Connect and secure microservices", "Kết nối và bảo vệ microservice");
export const gcpServiceDirectory = reuse(awsCloudMap, "service-directory", "Service Directory", "Publish and discover services", "Đăng ký và tìm dịch vụ");
export const gcpCloudLocationFinder = draw("cloud-location-finder", "Cloud Location Finder", "Find the best cloud region", "Tìm region phù hợp nhất", locationFinderProp, 40, awsLocalZones);
export const gcpConfigController = reuse(awsEksAutoMode, "config-controller", "Config Controller", "Manage resources with declared models", "Quản lý tài nguyên theo khai báo");
export const gcpConfigSync = draw("config-sync", "Config Sync", "Sync clusters from one source of truth", "Đồng bộ cấu hình cụm từ một nguồn", configSyncProp, 38, awsEks);

/** The Distributed Cloud, Hybrid and Multicloud services, in catalog order. */
export const GCP_HYBRID_MULTICLOUD_SERVICES = Object.freeze([
  gcpDistributedCloudConnected, gcpDistributedCloudAirGapped, gcpDistributedCloudSoftware,
  gcpGkeMultiCloud, gcpCloudServiceMesh, gcpServiceDirectory, gcpCloudLocationFinder, gcpConfigController,
  gcpConfigSync,
]);
