/**
 * Google Cloud group 5 · Databases – Cơ sở dữ liệu.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { server, building } from "../shared/props.js";
import { groundLine, tick, drum, box2, dot, monitor } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsEcsAnywhere } from "../aws/containers.js";
import { awsDocumentDb, awsElastiCache, awsKeyspaces, awsRds } from "../aws/databases.js";
import { awsCloudWatchOam } from "../aws/monitoring.js";
import { azureCosmosDb, azurePostgreSql, azureSqlServerVirtualMachines } from "../azure/databases.js";

const { draw, reuse } = declare("databases");
const DB = "aws-databases";

function alloyDbOmniProp(ctx, c) {
  // The same database at home, beside a server: it runs wherever you put it.
  const z = c.z;
  let out = server(ctx, { x: c.x + 10, y: c.y - 26, z, w: 16, d: 17, h: 32, bays: 3 });
  out += building(ctx, { x: c.x - 26, y: c.y - 8, z, w: 26, d: 20, h: 19, roof: DB });
  return out + drum(ctx, { cx: c.x + 14, cy: c.y + 10, z, r: 11.5, tiers: 2, th: 8, material: "teal" });
}

function databaseCenterProp(ctx, c) {
  // One screen that shows the health of three databases in front of it.
  const z = c.z;
  let out = monitor(ctx, { x: c.x - 18, y: c.y - 21, z, w: 44, h: 32, lift: 8, draw: (W, H) => {
    let f = box2(ctx, 0, 0, W, H, "paperwhite-top", { rx: 0.8 }) + box2(ctx, 0, 0, W, 4.6, `${DB}-top`, { rx: 0.8 });
    ["blue-top", "teal-top", "orange-top"].forEach((m, k) => { const v = 8.6 + k * 6.6; f += dot(ctx, 4.5, v + 1.6, 1.9, m, 0.7) + box2(ctx, 9, v, 20, 3.4, "stone-top", { rx: 1 }) + box2(ctx, 9, v, [17, 12, 8][k], 3.4, m, { rx: 1 }) + tick(ctx, W - 6, v + 1.6, 0.7); });
    return f;
  } });
  const d = "M-18 14L2 -14M2 14V-14M20 4L2 -14";
  out += groundLine(ctx, c.x, c.y, z, d, { color: `${DB}-left`, sw: 1.6, dash: "3 2" });
  return out + drum(ctx, { cx: c.x + 19, cy: c.y + 4, z, r: 7.5, tiers: 2, th: 6, material: "orange" }) + drum(ctx, { cx: c.x + 1, cy: c.y + 12, z, r: 7.5, tiers: 2, th: 6, material: "teal" }) + drum(ctx, { cx: c.x - 18, cy: c.y + 18, z, r: 7.5, tiers: 2, th: 6 });
}

/* ---------- services ---------- */

export const gcpAlloyDb = reuse(azurePostgreSql, "alloydb", "AlloyDB for PostgreSQL", "High-performance PostgreSQL database", "Cơ sở dữ liệu PostgreSQL hiệu năng cao");
export const gcpAlloyDbOmni = draw("alloydb-omni", "AlloyDB Omni", "AlloyDB you can run anywhere", "AlloyDB chạy ở mọi nơi", alloyDbOmniProp, 36, awsEcsAnywhere);
export const gcpCloudSql = reuse(awsRds, "cloud-sql", "Cloud SQL", "Managed MySQL, PostgreSQL and SQL Server", "MySQL, PostgreSQL và SQL Server có quản lý");
export const gcpSpanner = reuse(azureCosmosDb, "spanner", "Spanner", "Globally scalable relational database", "Cơ sở dữ liệu quan hệ quy mô toàn cầu");
export const gcpSpannerOmni = reuse(azureSqlServerVirtualMachines, "spanner-omni", "Spanner Omni", "Spanner on your own infrastructure", "Spanner trên hạ tầng của bạn");
export const gcpFirestore = reuse(awsDocumentDb, "firestore", "Firestore", "Serverless document database", "Cơ sở dữ liệu tài liệu serverless");
export const gcpBigtable = reuse(awsKeyspaces, "bigtable", "Bigtable", "Low-latency wide-column database", "Cơ sở dữ liệu NoSQL dạng cột, độ trễ thấp");
export const gcpMemorystore = reuse(awsElastiCache, "memorystore", "Memorystore", "Managed Redis and Valkey", "Dữ liệu trong bộ nhớ (Redis, Valkey)");
export const gcpDatabaseCenter = draw("database-center", "Database Center", "One view of every database", "Quản lý tập trung mọi cơ sở dữ liệu", databaseCenterProp, 42, awsCloudWatchOam);

/** The Databases services, in catalog order. */
export const GCP_DATABASES_SERVICES = Object.freeze([
  gcpAlloyDb, gcpAlloyDbOmni, gcpCloudSql, gcpSpanner, gcpSpannerOmni, gcpFirestore, gcpBigtable,
  gcpMemorystore, gcpDatabaseCenter,
]);
