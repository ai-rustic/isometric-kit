/**
 * Azure group 4 · Containers – Container và Kubernetes.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { container } from "../shared/props.js";
import { groundLine, drive, wheelMarks, shipWheel } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsAppRunner, awsFargate } from "../aws/compute.js";
import { awsEcr, awsEks, awsRosa } from "../aws/containers.js";
import { awsEbs } from "../aws/storage.js";

const { draw, reuse } = declare("containers");
const CN = "aws-containers";

function kubernetesFleetManagerProp(ctx, c) {
  // Three ship's wheels on stands, joined to one hub: many Kubernetes clusters, one helm.
  const z = c.z;
  const wheel = (u, v, m) => cylinder(ctx, { cx: c.x + u, cy: c.y + v - 2, z, r: 6.5, h: 3, material: "charcoal" }) +
    roundedBox(ctx, { x: c.x + u - 1.6, y: c.y + v - 4.6, z: z + 3, w: 3.2, d: 3.2, h: 12, r: 0.8, material: "charcoal" }) +
    shipWheel(ctx, { ox: c.x + u, y: c.y + v - 1, oz: z + 20, R: 9.6, t: 2.4, material: m });
  const d = "M-19 -19L0 0M19 -19L0 0M-19 19L0 0";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 3.6 }) + groundLine(ctx, c.x, c.y, z, d, { color: `${CN}-left`, sw: 2 });
  out += wheel(-17, -17, "purple") + wheel(19, -17, "blue") + wheel(-19, 18, "orange");
  out += cylinder(ctx, { cx: c.x + 8, cy: c.y + 8, z, r: 10, h: 8, material: CN });
  return out + onFace(ctx, "top", c.x + 8, c.y + 8, z + 8, wheelMarks(ctx, 7));
}

function containerStorageProp(ctx, c) {
  // Containers that stand on a hard drive: the data stays when a container goes.
  const z = c.z;
  let out = drive(ctx, { x: c.x - 26, y: c.y - 24, z, w: 52, d: 46, h: 12 });
  out += container(ctx, { x: c.x - 22, y: c.y - 21, z: z + 12, w: 30, d: 13, h: 12, material: "blue" });
  out += container(ctx, { x: c.x - 19, y: c.y - 20, z: z + 24, w: 26, d: 11, h: 9, material: "orange" });
  return out;
}

/* ---------- services ---------- */

export const azureKubernetesService = reuse(awsEks, "kubernetes-service", "Azure Kubernetes Service (AKS)", "Managed Kubernetes", "Kubernetes có quản lý");
export const azureKubernetesFleetManager = draw("kubernetes-fleet-manager", "Azure Kubernetes Fleet Manager", "Manage many Kubernetes clusters", "Quản lý nhiều cụm Kubernetes", kubernetesFleetManagerProp, 40, awsEks);
export const azureContainerApps = reuse(awsAppRunner, "container-apps", "Azure Container Apps", "Serverless apps from containers", "Chạy ứng dụng container serverless");
export const azureContainerInstances = reuse(awsFargate, "container-instances", "Azure Container Instances", "Run a container without servers", "Chạy container không cần máy chủ");
export const azureContainerRegistry = reuse(awsEcr, "container-registry", "Azure Container Registry", "Store container images", "Kho lưu image container");
export const azureContainerStorage = draw("container-storage", "Azure Container Storage", "Persistent volumes for containers", "Ổ lưu trữ bền cho container", containerStorageProp, 33, awsEbs);
export const azureRedHatOpenShift = reuse(awsRosa, "red-hat-openshift", "Azure Red Hat OpenShift", "Managed OpenShift clusters", "Cụm OpenShift có quản lý");

/** The Containers services, in catalog order. */
export const AZURE_CONTAINERS_SERVICES = Object.freeze([
  azureKubernetesService, azureKubernetesFleetManager, azureContainerApps, azureContainerInstances,
  azureContainerRegistry, azureContainerStorage, azureRedHatOpenShift,
]);
