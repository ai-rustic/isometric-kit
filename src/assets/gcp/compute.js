/**
 * Google Cloud group 2 · Compute – Điện toán đám mây.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { server, container } from "../shared/props.js";
import { shield, prompt, tube, box2, dot, line2 } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsAmazonLinux, awsBatch, awsEc2, awsEc2SpotInstances, awsParallelCluster, awsParallelComputingService } from "../aws/compute.js";
import { awsOracleDatabaseAtAws } from "../aws/databases.js";
import { amazonDcv } from "../aws/end-user-computing.js";
import { awsForecast } from "../aws/machine-learning.js";
import { awsSystemsManager, awsWellArchitectedTool } from "../aws/management.js";
import { awsElasticVmwareService } from "../aws/migration.js";
import { awsShield } from "../aws/security.js";
import { azureDedicatedHost } from "../azure/compute.js";

const { draw, reuse } = declare("compute");
const CP = "aws-compute";

function cloudGpusProp(ctx, c) {
  // A graphics card with two fans, plugged upright into a board.
  const z = c.z, w = 52, d = 9, h = 25, x = c.x - 26, y = c.y - 5;
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 18, z, w: 54, d: 36, h: 4, r: 2, material: "green" });
  out += onFace(ctx, "top", c.x - 27, c.y - 18, z + 4, line2(ctx, "M6 5h16v6M30 5v5h18M8 31h12v-4M44 31v-5H30", "ink", 0.8, 0.45) + box2(ctx, 36, 25.5, 12, 7, "charcoal-top", { rx: 0.8, sw: 0.7 }));
  out += roundedBox(ctx, { x: x + 4, y: y + 2, z: z + 4, w: w - 8, d: 5, h: 3, r: 0.6, material: "yellow" });
  out += roundedBox(ctx, { x, y, z: z + 7, w, d, h, r: 2, material: CP });
  const fan = (u) => { let f = dot(ctx, u, h / 2, 9.6, "charcoal-left", 1); for (let k = 0; k < 7; k++) { const a = (k * 2 * Math.PI) / 7; f += line2(ctx, `M${u + 2.5 * Math.cos(a)} ${h / 2 + 2.5 * Math.sin(a)}Q${u + 6 * Math.cos(a + 0.15)} ${h / 2 + 6 * Math.sin(a + 0.15)} ${u + 8.4 * Math.cos(a + 0.6)} ${h / 2 + 8.4 * Math.sin(a + 0.6)}`, "metal-top", 1.7); } return f + dot(ctx, u, h / 2, 2.8, "metal-top", 0.8); };
  out += onFace(ctx, "left", x, y + d, z + 7 + h, fan(13.5) + fan(w - 13.5));
  return out + onFace(ctx, "right", x + w, y + d, z + 7 + h, box2(ctx, 2, 4, 5, 3.6, "panel-left", { sw: 0.7 }) + box2(ctx, 2, 11, 5, 3.6, "panel-left", { sw: 0.7 }));
}

function bareMetalProp(ctx, c) {
  // An open steel frame with the machines in plain sight, one pulled out on its rails: hardware, nothing in between.
  const z = c.z, x = c.x - 21, y = c.y - 25, w = 42, d = 30, H = 43;
  const post = (u, v) => roundedBox(ctx, { x: x + u, y: y + v, z, w: 3.4, d: 3.4, h: H, r: 0.6, material: "charcoal" });
  const sled = (k, out) => {
    const sx = x + 4, sy = y + 2 + out, sz = z + 2 + k * 13.5, sw = w - 8, sd = d - 2, sh = 12;
    let g = roundedBox(ctx, { x: sx, y: sy, z: sz, w: sw, d: sd, h: sh, r: 1, material: k === 1 ? CP : "metal" });
    g += onFace(ctx, "left", sx, sy + sd, sz + sh, box2(ctx, 2.5, 2.5, 15, 7, "panel-left", { rx: 0.8, sw: 0.7 }) + line2(ctx, "M5 6h8", "metal-top", 0.9, 0.8) + dot(ctx, 24, 6, 1.5, "green-top") + dot(ctx, 29, 6, 1.5, k === 1 ? "yellow-top" : "green-top"));
    if (out) g += onFace(ctx, "top", sx, sy, sz + sh, box2(ctx, 4, sd - 13, 10, 10, "charcoal-top", { rx: 0.8, sw: 0.8 }) + [0, 1, 2].map((q) => box2(ctx, 18 + q * 4.6, sd - 14, 2.8, 12, "green-top", { rx: 0.3, sw: 0.7 })).join(""));
    return g;
  };
  // The middle machine slides out between the two front posts.
  const out = post(0, 0) + post(w - 3.4, 0) + sled(0, 0) + post(0, d - 2) + sled(1, 15) + sled(2, 0) + post(w - 3.4, d - 2);
  return out + roundedBox(ctx, { x, y, z: z + H, w, d: d + 1.4, h: 2.4, r: 0.8, material: "charcoal" });
}

function clusterToolkitProp(ctx, c) {
  // A row of servers and, in front of it, the toolbox that builds it.
  const z = c.z;
  let out = server(ctx, { x: c.x - 22, y: c.y - 25, z, w: 15, d: 17, h: 34, bays: 3 }) + server(ctx, { x: c.x - 5, y: c.y - 25, z, w: 15, d: 17, h: 34, bays: 3 }) + server(ctx, { x: c.x + 12, y: c.y - 25, z, w: 15, d: 17, h: 34, bays: 3 });
  const x = c.x - 22, y = c.y + 2, w = 38, d = 19, h = 13;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 1.8, material: CP }) + roundedBox(ctx, { x: x - 1, y: y - 1, z: z + h, w: w + 2, d: d + 2, h: 4, r: 1.8, material: CP });
  out += onFace(ctx, "left", x - 1, y + d + 1, z + h + 4, box2(ctx, 8, 2, 5, 5, "metal-top", { rx: 0.6, sw: 0.8 }) + box2(ctx, w - 11, 2, 5, 5, "metal-top", { rx: 0.6, sw: 0.8 }));
  return out + tube(ctx, [[x + 11, y + d / 2, z + h + 4], [x + 11, y + d / 2, z + h + 9], [x + w - 11, y + d / 2, z + h + 9], [x + w - 11, y + d / 2, z + h + 4]], "charcoal-top", 2.6);
}

function shieldedVmProp(ctx, c) {
  // A server with a shield in front of its power button: only trusted software may start.
  const z = c.z;
  let out = server(ctx, { x: c.x - 12, y: c.y - 24, z, w: 34, d: 28, h: 48, bays: 4 });
  out += roundedBox(ctx, { x: c.x - 19, y: c.y + 12, z, w: 18, d: 10, h: 3, r: 1, material: "charcoal" });
  return out + shield(ctx, { ox: c.x - 10, y: c.y + 14, oz: z + 3, s: 1.35, t: 3.5, material: "teal", draw: (W) =>
    line2(ctx, `M${W / 2 - 3.2} 9.4a5 5 0 1 0 6.4 0`, "paperwhite-top", 2) + line2(ctx, `M${W / 2} 6.6v6`, "paperwhite-top", 2) });
}

function containerOptimizedOsProp(ctx, c) {
  // A thin operating system, two layers only, with a container standing on it.
  const z = c.z, x = c.x - 26, y = c.y - 22, w = 52, d = 44;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 11, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", x, y + d, z + 11, prompt(ctx, 6, 5.5, 1, "green-top") + dot(ctx, w - 6, 5.5, 1.3, "green-top") + dot(ctx, w - 11, 5.5, 1.3, "yellow-top"));
  out += roundedBox(ctx, { x, y, z: z + 11, w, d, h: 5, r: 2, material: "green" });
  return out + container(ctx, { x: c.x - 20, y: c.y - 12, z: z + 16, w: 40, d: 22, h: 21, material: CP });
}

/* ---------- services ---------- */

export const gcpComputeEngine = reuse(awsEc2, "compute-engine", "Compute Engine", "Virtual machines in the cloud", "Máy chủ ảo");
export const gcpCloudGpus = draw("cloud-gpus", "Cloud GPUs", "GPUs for AI, science and graphics", "GPU cho AI, khoa học và đồ họa", cloudGpusProp, 34, amazonDcv);
export const gcpSpotVms = reuse(awsEc2SpotInstances, "spot-vms", "Spot VMs", "Low-cost VMs from spare capacity", "Máy ảo giá rẻ từ năng lực dư");
export const gcpSoleTenantNodes = reuse(azureDedicatedHost, "sole-tenant-nodes", "Sole-tenant nodes", "Physical servers reserved for you", "Máy chủ vật lý dành riêng");
export const gcpBareMetalSolution = draw("bare-metal-solution", "Bare Metal Solution", "Dedicated hardware for specialized workloads", "Phần cứng riêng cho hệ thống đặc thù", bareMetalProp, 48, awsEc2);
export const gcpBatch = reuse(awsBatch, "batch", "Batch", "Managed batch processing", "Xử lý tác vụ hàng loạt");
export const gcpVmwareEngine = reuse(awsElasticVmwareService, "vmware-engine", "Google Cloud VMware Engine", "Run VMware on Google Cloud", "Chạy VMware trên Google Cloud");
export const gcpAiHypercomputer = reuse(awsParallelComputingService, "ai-hypercomputer", "AI Hypercomputer", "Supercomputer architecture for AI", "Kiến trúc siêu máy tính cho AI");
export const gcpClusterDirector = reuse(awsParallelCluster, "cluster-director", "Cluster Director", "Set up and run large compute clusters", "Dựng và vận hành cụm máy tính lớn");
export const gcpClusterToolkit = draw("cluster-toolkit", "Cluster Toolkit", "Blueprints for HPC and AI clusters", "Bộ công cụ triển khai cụm HPC và AI", clusterToolkitProp, 36, awsParallelCluster);
export const gcpCapacityPlanner = reuse(awsForecast, "capacity-planner", "Capacity Planner", "View and forecast compute usage", "Xem và dự báo mức dùng máy chủ");
export const gcpVmManager = reuse(awsSystemsManager, "vm-manager", "VM Manager", "Manage the OS of VM fleets", "Quản lý hệ điều hành của nhóm máy ảo");
export const gcpShieldedVm = draw("shielded-vm", "Shielded VM", "VMs protected from boot threats", "Máy ảo được bảo vệ khi khởi động", shieldedVmProp, 48, awsShield);
export const gcpContainerOptimizedOs = draw("container-optimized-os", "Container-Optimized OS", "Operating system made for containers", "Hệ điều hành dành cho container", containerOptimizedOsProp, 40, awsAmazonLinux);
export const gcpOracleCompute = reuse(awsOracleDatabaseAtAws, "oracle-on-google-cloud-compute", "Oracle on Google Cloud Compute", "Run Oracle workloads on Google Cloud", "Chạy hệ thống Oracle trên Google Cloud");
export const gcpWorkloadManager = reuse(awsWellArchitectedTool, "workload-manager", "Workload Manager", "Check workloads against best practices", "Đánh giá hệ thống theo quy tắc chuẩn");

/** The Compute services, in catalog order. */
export const GCP_COMPUTE_SERVICES = Object.freeze([
  gcpComputeEngine, gcpCloudGpus, gcpSpotVms, gcpSoleTenantNodes, gcpBareMetalSolution, gcpBatch,
  gcpVmwareEngine, gcpAiHypercomputer, gcpClusterDirector, gcpClusterToolkit, gcpCapacityPlanner,
  gcpVmManager, gcpShieldedVm, gcpContainerOptimizedOs, gcpOracleCompute, gcpWorkloadManager,
]);
