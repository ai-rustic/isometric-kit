/**
 * Azure group 3 · Compute – Điện toán đám mây.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { server } from "../shared/props.js";
import { groundLine, panel, foot, header, prompt, ballCloud, tube, box2, dot, line2, monitor, truck } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsAppFabric, awsSupplyChain } from "../aws/business-apps.js";
import { awsAmazonLinux, awsBatch, awsEc2, awsEc2AutoScaling, awsEc2ImageBuilder, awsEc2SpotInstances, awsLambda, awsParallelComputingService } from "../aws/compute.js";
import { awsElasticVmwareService } from "../aws/migration.js";
import { awsBraket } from "../aws/quantum.js";

const { draw, reuse } = declare("compute");
const CO = "aws-compute";

function linuxVirtualMachinesProp(ctx, c) {
  // A server with a terminal in front of it: a machine you run from the command line.
  const z = c.z;
  let out = server(ctx, { x: c.x - 10, y: c.y - 25, z, w: 32, d: 28, h: 44, bays: 4 });
  const x = c.x - 23, y = c.y + 12;
  out += foot(ctx, { x: x + 8, y: y + 1, w: 18, z });
  return out + panel(ctx, { x, y, z: z + 3, w: 34, h: 24, t: 2, material: "charcoal", draw: (W) =>
    header(ctx, W, `${CO}-top`, 4.6) + prompt(ctx, 4, 10.5, 1.1) + line2(ctx, "M4 16.5h14M4 20.5h9", "paperwhite-top", 1.2, 0.8) });
}

function windowsServerProp(ctx, c) {
  // A server with a desktop in front of it: a machine you run from windows and a task bar.
  const z = c.z;
  let out = server(ctx, { x: c.x - 8, y: c.y - 26, z, w: 32, d: 28, h: 44, bays: 4 });
  return out + monitor(ctx, { x: c.x - 24, y: c.y + 10, z, w: 36, h: 25, lift: 4, draw: (W, H) =>
    box2(ctx, 0, 0, W, H, "blue-top", { rx: 0.8 }) +
    box2(ctx, 9, 2.6, 17, 11, "paperwhite-top", { sw: 0.8 }) + box2(ctx, 9, 2.6, 17, 3, `${CO}-top`, { sw: 0.8 }) +
    box2(ctx, 3, 7, 14, 9, "paperwhite-top", { sw: 0.8 }) + box2(ctx, 3, 7, 14, 3, "teal-top", { sw: 0.8 }) +
    box2(ctx, 0, H - 3.6, W, 3.6, "charcoal-left") + [0, 1, 2, 3].map((k) => box2(ctx, 2 + k * 3.6, H - 2.8, 2.2, 2, ["yellow-top", "green-top", "paperwhite-top", "red-top"][k], { rx: 0.3, sw: 0.3 })).join("") });
}

function dedicatedHostProp(ctx, c) {
  // One big server behind a rope: the whole machine is reserved for you.
  const z = c.z, p = 24, rope = (a, b) => tube(ctx, Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z + 14 - 14 * t * (1 - t)]; }), "red-top", 1.8);
  const post = (u, v) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z, r: 3.2, h: 1.6, material: "yellow" }) + cylinder(ctx, { cx: c.x + u, cy: c.y + v, z: z + 1.6, r: 1.2, h: 13, material: "yellow" }) + sphere(ctx, { cx: c.x + u, cy: c.y + v, cz: z + 16, r: 1.9, fill: "yellow-top" });
  const at = (u, v) => [c.x + u, c.y + v];
  let out = post(-p, -p) + rope(at(-p, -p), at(p, -p)) + rope(at(-p, -p), at(-p, p));
  out += roundedBox(ctx, { x: c.x - 19, y: c.y - 18, z, w: 38, d: 34, h: 4, r: 2, material: CO });
  out += server(ctx, { x: c.x - 15, y: c.y - 15, z: z + 4, w: 30, d: 27, h: 42, bays: 4 });
  return out + post(p, -p) + post(-p, p) + rope(at(p, -p), at(p, p)) + rope(at(-p, p), at(p, p)) + post(p, p);
}

function computeFleetProp(ctx, c) {
  // A truck loaded with servers of every size: many machines, delivered in one order.
  const x = c.x - 22, y = c.y - 9;
  return truck(ctx, { x, y, z: c.z, material: CO, load: (top) =>
    server(ctx, { x: x + 31, y: y + 2, z: top, w: 10, d: 14, h: 22, bays: 3 }) +
    server(ctx, { x: x + 23, y: y + 2, z: top, w: 8, d: 14, h: 16, bays: 2, material: "blue" }) +
    server(ctx, { x: x + 15, y: y + 2, z: top, w: 8, d: 14, h: 11, bays: 1, material: "green" }) });
}

function serviceFabricProp(ctx, c) {
  // A woven cloth that holds small services together, threads running from one to the next.
  const z = c.z, x = c.x - 27, y = c.y - 27, n = 9, g = 54 / n;
  let out = roundedBox(ctx, { x, y, z, w: 54, d: 54, h: 3, r: 2, material: CO });
  let weave = "";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) weave += box2(ctx, i * g, j * g, g, g, "yellow-top", { rx: 0, sw: 0.4 });
  out += onFace(ctx, "top", x, y, z + 3, weave + `<rect width="54" height="54" rx="2" ${ctx.paint({ stroke: "ink" })}/>`);
  const at = [[-15, -15], [15, -15], [-15, 15], [15, 15], [0, 0]], mat = ["blue", "green", "purple", "red", "teal"];
  out += groundLine(ctx, c.x, c.y, z + 3, "M-15 -15L15 15M15 -15L-15 15", { sw: 4 }) + groundLine(ctx, c.x, c.y, z + 3, "M-15 -15L15 15M15 -15L-15 15", { color: "paperwhite-top", sw: 2.2 });
  const order = [0, 1, 2, 4, 3];
  return out + order.map((k) => { const s = k === 4 ? 15 : 11; return roundedBox(ctx, { x: c.x + at[k][0] - s / 2, y: c.y + at[k][1] - s / 2, z: z + 3, w: s, d: s, h: s, r: 2.4, material: mat[k] }); }).join("");
}

function nutanixCloudClustersProp(ctx, c) {
  // Three equal nodes, each with its own compute and disks, stacked into one block under a cloud.
  const z = c.z, x = c.x - 21, y = c.y - 17, w = 42, d = 34, h = 12;
  let out = "";
  for (let k = 0; k < 3; k++) {
    const Z = z + k * (h + 1.6);
    if (k) out += roundedBox(ctx, { x: x + 3, y: y + 3, z: Z - 1.6, w: w - 6, d: d - 6, h: 1.6, r: 1, material: "charcoal" });
    out += roundedBox(ctx, { x, y, z: Z, w, d, h, r: 2, material: ["blue", "green", CO][k] });
    out += onFace(ctx, "left", x, y + d, Z + h, box2(ctx, 3, 2.6, 17, 6.8, "panel-left", { rx: 1, sw: 0.8 }) +
      [0, 1].map((q) => line2(ctx, `M5 ${4.8 + q * 2.6}h8`, "metal-top", 0.9, 0.8) + dot(ctx, 17, 4.8 + q * 2.6, 0.9, ["green-top", "yellow-top"][q], 0.3)).join("") +
      [0, 1, 2].map((q) => dot(ctx, 25 + q * 6, 6, 2.5, "metal-top", 0.7) + dot(ctx, 25 + q * 6, 6, 0.7, "charcoal-top", 0)).join(""));
    out += onFace(ctx, "right", x + w, y + d, Z + h, line2(ctx, "M8 4h18M8 7.6h18", "ink", 0.8, 0.4));
  }
  return out + ballCloud(ctx, c.x, c.y, z + 45, 1.2);
}

/* ---------- services ---------- */

export const azureVirtualMachines = reuse(awsEc2, "virtual-machines", "Azure Virtual Machines", "Virtual cloud servers", "Máy chủ ảo");
export const azureLinuxVirtualMachines = draw("linux-virtual-machines", "Linux virtual machines in Azure", "Virtual servers that run Linux", "Máy chủ ảo chạy Linux", linuxVirtualMachinesProp, 44, awsEc2);
export const azureWindowsServer = draw("windows-server", "Windows Server on Azure", "Virtual servers that run Windows Server", "Máy chủ ảo chạy Windows Server", windowsServerProp, 44, awsEc2);
export const azureVirtualMachineScaleSets = reuse(awsEc2AutoScaling, "virtual-machine-scale-sets", "Azure Virtual Machine Scale Sets", "Autoscaled groups of VMs", "Nhóm máy ảo tự co giãn");
export const azureSpotVirtualMachines = reuse(awsEc2SpotInstances, "spot-virtual-machines", "Azure Spot Virtual Machines", "Spare capacity at a discount", "Máy ảo giá rẻ từ năng lực dư");
export const azureDedicatedHost = draw("dedicated-host", "Azure Dedicated Host", "Physical server reserved for you", "Máy chủ vật lý dành riêng", dedicatedHostProp, 48, awsEc2);
export const azureComputeFleet = draw("compute-fleet", "Azure Compute Fleet", "Launch mixed VM fleets at scale", "Triển khai đội máy ảo nhiều loại", computeFleetProp, 34, awsSupplyChain);
export const azureVmImageBuilder = reuse(awsEc2ImageBuilder, "vm-image-builder", "Azure VM Image Builder", "Automated VM image builds", "Tự động tạo image máy ảo");
export const azureFunctions = reuse(awsLambda, "functions", "Azure Functions", "Event-driven serverless code", "Chạy mã serverless theo sự kiện");
export const azureBatch = reuse(awsBatch, "batch", "Azure Batch", "Large-scale batch jobs", "Xử lý tác vụ hàng loạt");
export const azureCycleCloud = reuse(awsParallelComputingService, "cyclecloud", "Azure CycleCloud", "Manage HPC clusters", "Quản lý cụm HPC");
export const azureServiceFabric = draw("service-fabric", "Azure Service Fabric", "Microservices platform", "Nền tảng microservice", serviceFabricProp, 22, awsAppFabric);
export const azureVmwareSolution = reuse(awsElasticVmwareService, "vmware-solution", "Azure VMware Solution", "VMware workloads on Azure", "Chạy VMware trên Azure");
export const azureNutanixCloudClusters = draw("nutanix-cloud-clusters", "Nutanix Cloud Clusters (NC2) on Azure", "Nutanix clusters on Azure bare metal", "Cụm Nutanix trên máy chủ Azure", nutanixCloudClustersProp, 52, awsElasticVmwareService);
export const azureLinux = reuse(awsAmazonLinux, "azure-linux", "Azure Linux", "Linux distribution for Azure", "Bản phân phối Linux cho Azure");
export const azureQuantum = reuse(awsBraket, "quantum", "Azure Quantum", "Quantum computing service", "Điện toán lượng tử");

/** The Compute services, in catalog order. */
export const AZURE_COMPUTE_SERVICES = Object.freeze([
  azureVirtualMachines, azureLinuxVirtualMachines, azureWindowsServer, azureVirtualMachineScaleSets,
  azureSpotVirtualMachines, azureDedicatedHost, azureComputeFleet, azureVmImageBuilder, azureFunctions,
  azureBatch, azureCycleCloud, azureServiceFabric, azureVmwareSolution, azureNutanixCloudClusters, azureLinux,
  azureQuantum,
]);
