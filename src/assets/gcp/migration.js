/**
 * Google Cloud group 13 · Migration – Di chuyển lên cloud.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { server } from "../shared/props.js";
import { groundLine, panel, foot, tick, box2, dot, line2, clipboard } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsApp2Container } from "../aws/containers.js";
import { awsApplicationMigrationService, awsDataSync, awsDatabaseMigrationService, awsMainframeModernization, awsMigrationHub, awsMigrationHubStrategy } from "../aws/migration.js";
import { awsSnowballEdge } from "../aws/storage.js";

const { draw, reuse } = declare("migration");
const MI = "aws-migration";

/** A mainframe cabinet with two tape reels, 20 wide, 16 deep. */
function mainframe(ctx, { x, y, z, h }) {
  const w = 22, d = 18;
  const reel = (u) => dot(ctx, u, 8, 4.4, "metal-top", 0.8) + dot(ctx, u, 8, 1.4, "charcoal-left");
  return roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "charcoal" }) + onFace(ctx, "left", x, y + d, z + h,
    reel(6) + reel(w - 6) + [0, 1, 2].map((k) => box2(ctx, 3, 15.5 + k * 4, w - 6, 2.6, "panel-left")).join("") + ["green-top", "yellow-top", "red-top"].map((m, k) => dot(ctx, 4 + k * 3.4, h - 3.2, 1, m, 0.4)).join(""));
}

function mainframeAssessmentProp(ctx, c) {
  // A mainframe and a check list with most boxes ticked: is it ready to move?
  const z = c.z;
  let out = mainframe(ctx, { x: c.x - 1, y: c.y - 25, z, h: 36 });
  out += foot(ctx, { x: c.x - 19, y: c.y + 5, w: 22, z });
  return out + clipboard(ctx, { x: c.x - 23, y: c.y + 4, z: z + 3, w: 30, h: 33, draw: (W) =>
    [0, 1, 2].map((k) => box2(ctx, 5, 9.5 + k * 7, 4.6, 4.6, "paperwhite-top", { rx: 0.6, sw: 0.9 }) + (k < 2 ? tick(ctx, 7.6, 11.6 + k * 7, 0.9) : "") + line2(ctx, `M13 ${11.8 + k * 7}h${W - 18}`, "ink", 1.2, 0.5)).join("") });
}

function dualRunProp(ctx, c) {
  // The old mainframe and the new server get the same input; the scales check that both answers match.
  const z = c.z;
  const d = "M-16 -2V17H16V-2";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 3.8 }) + groundLine(ctx, c.x, c.y, z, d, { color: `${MI}-top`, sw: 2 });
  out += mainframe(ctx, { x: c.x - 27, y: c.y - 20, z, h: 31 }) + server(ctx, { x: c.x + 6, y: c.y - 20, z, w: 20, d: 18, h: 31, bays: 3, material: MI });
  out += foot(ctx, { x: c.x - 8, y: c.y + 15, w: 16, z });
  return out + panel(ctx, { x: c.x - 11, y: c.y + 15, z: z + 3, w: 22, h: 17, t: 2.4, draw: (W) =>
    box2(ctx, 2.6, 3, 5.4, 5.4, "charcoal-top", { rx: 0.8, sw: 0.8 }) + box2(ctx, W - 8, 3, 5.4, 5.4, `${MI}-top`, { rx: 0.8, sw: 0.8 }) + line2(ctx, `M${W / 2 - 1.6} 4.6h3.2M${W / 2 - 1.6} 6.9h3.2`, "ink", 1.2) + tick(ctx, W / 2, 12.4, 1, "green-left", 1.9) });
}

/* ---------- services ---------- */

export const gcpMigrationCenter = reuse(awsMigrationHub, "migration-center", "Migration Center", "Plan and track cloud migration", "Lập kế hoạch và theo dõi việc di chuyển");
export const gcpMigrateVms = reuse(awsApplicationMigrationService, "migrate-to-virtual-machines", "Migrate to Virtual Machines", "Move VMs to Compute Engine", "Chuyển máy ảo lên Compute Engine");
export const gcpMigrateContainers = reuse(awsApp2Container, "migrate-to-containers", "Migrate to Containers", "Turn VMs into containers", "Chuyển máy ảo thành container");
export const gcpDatabaseMigrationService = reuse(awsDatabaseMigrationService, "database-migration-service", "Database Migration Service", "Move databases with little downtime", "Di chuyển cơ sở dữ liệu ít gián đoạn");
export const gcpStorageTransferService = reuse(awsDataSync, "storage-transfer-service", "Storage Transfer Service", "Move data between storage systems", "Chuyển dữ liệu giữa các kho lưu trữ");
export const gcpTransferAppliance = reuse(awsSnowballEdge, "transfer-appliance", "Transfer Appliance", "Ship large data on a physical device", "Chuyển dữ liệu lớn bằng thiết bị vật lý");
export const gcpModernizationHub = reuse(awsMigrationHubStrategy, "modernization-hub", "Google Cloud Modernization Hub", "Evaluate and plan modernization", "Đánh giá và lập kế hoạch hiện đại hóa");
export const gcpMainframeConnector = reuse(awsMainframeModernization, "mainframe-connector", "Mainframe Connector", "Connect mainframes with Google Cloud", "Kết nối mainframe với Google Cloud");
export const gcpMainframeAssessmentTool = draw("mainframe-assessment-tool", "Mainframe Assessment Tool", "Assess mainframe migration readiness", "Đánh giá mainframe trước khi di chuyển", mainframeAssessmentProp, 40, awsMainframeModernization);
export const gcpDualRun = draw("dual-run", "Dual Run", "Run old and new systems side by side", "Chạy song song hệ thống cũ và mới", dualRunProp, 34, awsMainframeModernization);

/** The Migration services, in catalog order. */
export const GCP_MIGRATION_SERVICES = Object.freeze([
  gcpMigrationCenter, gcpMigrateVms, gcpMigrateContainers, gcpDatabaseMigrationService,
  gcpStorageTransferService, gcpTransferAppliance, gcpModernizationHub, gcpMainframeConnector,
  gcpMainframeAssessmentTool, gcpDualRun,
]);
