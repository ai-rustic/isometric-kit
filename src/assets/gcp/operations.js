/**
 * Google Cloud group 15 · Operations – Giám sát và vận hành.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { tick, cross, box2, line2, browser } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsCodeGuruProfiler } from "../aws/devtools.js";
import { awsServiceQuotas } from "../aws/management.js";
import { awsCloudWatch, awsCloudWatchLogs, awsCloudWatchOmni, awsManagedPrometheus, awsXRay } from "../aws/monitoring.js";

const { draw, reuse } = declare("operations");
const MO = "aws-monitoring";

function errorReportingProp(ctx, c) {
  // A log with the failed lines marked, the same errors sorted into piles in front of it.
  const z = c.z;
  let out = browser(ctx, { x: c.x - 15, y: c.y - 15, z, w: 42, h: 36, fill: `${MO}-top`, draw: (W) =>
    [0, 1, 2, 3].map((k) => { const v = 11 + k * 6.6, bad = k !== 1; return (bad ? box2(ctx, 2.4, v - 2.8, W - 4.8, 5.6, "red-top", { rx: 1, sw: 0.7 }) + cross(ctx, 7, v, 0.75, "ink", 1.5) : tick(ctx, 7, v, 0.75)) + line2(ctx, `M12 ${v}h${[22, 17, 20, 14][k]}`, "ink", 1.2, 0.65); }).join("") });
  const pile = (x, y, n, m) => Array.from({ length: n }, (_, k) => roundedBox(ctx, { x, y, z: z + k * 4, w: 12, d: 12, h: 4, r: 1, material: m })).join("") + onFace(ctx, "top", x, y, z + n * 4, cross(ctx, 6, 6, 1.3, "ink", 1.6));
  return out + pile(c.x + 8, c.y + 5, 1, "yellow") + pile(c.x - 8, c.y + 9, 2, "orange") + pile(c.x - 25, c.y + 13, 4, "red");
}

/* ---------- services ---------- */

export const gcpObservability = reuse(awsCloudWatchOmni, "google-cloud-observability", "Google Cloud Observability", "Metrics, logs and traces together", "Metric, log và trace ở một nơi");
export const gcpCloudLogging = reuse(awsCloudWatchLogs, "cloud-logging", "Cloud Logging", "Store and search logs", "Lưu trữ và tìm kiếm log");
export const gcpCloudMonitoring = reuse(awsCloudWatch, "cloud-monitoring", "Cloud Monitoring", "Monitor apps and infrastructure", "Giám sát ứng dụng và hạ tầng");
export const gcpErrorReporting = draw("error-reporting", "Error Reporting", "Group and count application errors", "Gom nhóm và đếm lỗi ứng dụng", errorReportingProp, 40, awsCloudWatchLogs);
export const gcpManagedPrometheus = reuse(awsManagedPrometheus, "managed-service-for-prometheus", "Managed Service for Prometheus", "Managed Prometheus metrics", "Prometheus có quản lý");
export const gcpCloudTrace = reuse(awsXRay, "cloud-trace", "Cloud Trace", "Find where requests slow down", "Theo dõi độ trễ của yêu cầu");
export const gcpCloudProfiler = reuse(awsCodeGuruProfiler, "cloud-profiler", "Cloud Profiler", "CPU and memory use of your code", "Phân tích CPU và bộ nhớ của mã");
export const gcpCloudQuotas = reuse(awsServiceQuotas, "cloud-quotas", "Cloud Quotas", "Manage service limits", "Quản lý hạn mức dịch vụ");

/** The Operations services, in catalog order. */
export const GCP_OPERATIONS_SERVICES = Object.freeze([
  gcpObservability, gcpCloudLogging, gcpCloudMonitoring, gcpErrorReporting, gcpManagedPrometheus,
  gcpCloudTrace, gcpCloudProfiler, gcpCloudQuotas,
]);
