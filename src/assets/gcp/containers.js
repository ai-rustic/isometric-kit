/**
 * Google Cloud group 3 · Containers – Container và Kubernetes.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder } from "../../core/shapes.js";
import { container, ghostBox } from "../shared/props.js";
import { panel, foot, loopArrows, pathArrow, codeLines, codeSign, dot, line2, flatWheel, shipWheel } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsFargate } from "../aws/compute.js";
import { awsApp2Container, awsEks, awsRosa } from "../aws/containers.js";
import { awsBackup } from "../aws/storage.js";

const { draw, reuse } = declare("containers");
const CN = "aws-containers";

function backupForGkeProp(ctx, c) {
  // Two backup drives with a ship's wheel on top, arrows run around them: a cluster you can bring back.
  const z = c.z, x = c.x - 14, y = c.y - 14;
  let out = loopArrows(ctx, c.x, c.y, z, 26, `${CN}-left`);
  for (const [k, m] of [[0, "charcoal"], [1, "paperwhite"], [2, "charcoal"]]) {
    out += roundedBox(ctx, { x, y, z: z + k * 6, w: 28, d: 28, h: 6, r: 2, material: m });
    out += onFace(ctx, "left", x, y + 28, z + (k + 1) * 6, dot(ctx, 23, 3, 1.2, "green-top") + line2(ctx, "M4 3h12", k === 1 ? "ink" : "metal-top", 1, 0.6));
  }
  return out + flatWheel(ctx, { cx: c.x, cy: c.y, z: z + 18, r: 8.5 });
}

function knativeProp(ctx, c) {
  // A ship's wheel and one running container; two more wait as outlines until traffic comes.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x - 12, cy: c.y - 15, z, r: 9, h: 3.5, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 14, y: c.y - 18, z: z + 3.5, w: 4, d: 4, h: 12, r: 0.8, material: "charcoal" });
  out += shipWheel(ctx, { ox: c.x - 12, y: c.y - 14, oz: z + 25, R: 12.5, t: 3 });
  out += ghostBox(ctx, { x: c.x + 4, y: c.y - 16, z, w: 21, d: 13, h: 13, material: CN }) + ghostBox(ctx, { x: c.x + 4, y: c.y + 2, z, w: 21, d: 13, h: 13, material: CN });
  return out + container(ctx, { x: c.x - 25, y: c.y + 8, z, w: 25, d: 15, h: 15, material: "orange" });
}

function buildpacksProp(ctx, c) {
  // A page of source code goes in, a container built in clean layers comes out.
  const z = c.z;
  const x = c.x - 2, y = c.y - 20, w = 28, d = 24;
  let out = "";
  ["charcoal", "blue", "yellow", CN].forEach((m, k) => { out += container(ctx, { x, y, z: z + k * 7, w, d, h: 7, material: m }); });
  out += foot(ctx, { x: c.x - 24, y: c.y + 9, w: 18, z }) + panel(ctx, { x: c.x - 27, y: c.y + 8, z: z + 3, w: 24, h: 31, t: 2, draw: (W) => codeSign(ctx, W / 2, 7, 3) + codeLines(ctx, 3.5, 14, W - 8, 5, { gap: 3.4 }) });
  out += pathArrow(ctx, c.x, c.y, z, [[-14, 14], [-14, 22], [13, 22], [13, 11]], { color: `${CN}-left`, sw: 2.2 });
  return out;
}

/* ---------- services ---------- */

export const gcpKubernetesEngine = reuse(awsEks, "google-kubernetes-engine", "Google Kubernetes Engine (GKE)", "Managed Kubernetes", "Kubernetes có quản lý");
export const gcpBackupForGke = draw("backup-for-gke", "Backup for GKE", "Back up and restore GKE workloads", "Sao lưu và khôi phục ứng dụng trên GKE", backupForGkeProp, 24, awsBackup);
export const gcpOpenShift = reuse(awsRosa, "cluster-services-for-openshift", "Cluster Services for OpenShift", "Connect OpenShift with Google services", "Kết nối cụm OpenShift với dịch vụ Google");
export const gcpKnativeServing = draw("knative-serving", "Knative serving", "Serverless containers on Kubernetes", "Container serverless trên Kubernetes", knativeProp, 40, awsFargate);
export const gcpBuildpacks = draw("buildpacks", "Buildpacks", "Turn source code into containers", "Chuyển mã nguồn thành container", buildpacksProp, 36, awsApp2Container);

/** The Containers services, in catalog order. */
export const GCP_CONTAINERS_SERVICES = Object.freeze([
  gcpKubernetesEngine, gcpBackupForGke, gcpOpenShift, gcpKnativeServing, gcpBuildpacks,
]);
