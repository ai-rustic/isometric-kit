/**
 * Azure group 5 · Databases – Cơ sở dữ liệu.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { server, slab } from "../shared/props.js";
import { ring, groundLine, gear, drum, globe, tube, box2, dot, line2, lines, browser, puzzlePts } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsAurora, awsDocumentDb, awsDynamoDb, awsElastiCache, awsKeyspaces, awsOracleDatabaseAtAws, awsRds, awsRdsCustom } from "../aws/databases.js";
import { awsCloudFront } from "../aws/networking.js";

const { draw, reuse } = declare("databases");
const DB = "aws-databases";

function cosmosDbProp(ctx, c) {
  // A planet with databases in orbit around it: the same data, close to users everywhere.
  const z = c.z, R = 23;
  const ringD = `M${R} 0A${R} ${R} 0 1 1 ${-R} 0A${R} ${R} 0 1 1 ${R} 0`;
  const at = (deg) => { const a = (deg * Math.PI) / 180; return { cx: c.x + R * Math.cos(a), cy: c.y + R * Math.sin(a) }; };
  const db = (deg, material) => drum(ctx, { ...at(deg), z, r: 6.5, tiers: 2, th: 5.5, material });
  let out = groundLine(ctx, c.x, c.y, z, ringD, { sw: 3.6 }) + groundLine(ctx, c.x, c.y, z, ringD, { color: `${DB}-top`, sw: 2 });
  out += cylinder(ctx, { cx: c.x, cy: c.y, z, r: 7, h: 3, material: "charcoal" }) + cylinder(ctx, { cx: c.x, cy: c.y, z: z + 3, r: 2, h: 8, material: "charcoal" });
  out += globe(ctx, { cx: c.x, cy: c.y, cz: z + 26, r: 14 });
  return out + db(335, "blue") + db(115, "orange") + db(45, DB);
}

function sqlProp(ctx, c) {
  // A server, a big database, a small one and a smaller one on the same tile: one SQL family for every need.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 27, z, w: 54, d: 54, h: 3, r: 4, material: DB });
  out += server(ctx, { x: c.x - 23, y: c.y - 23, z: z + 3, w: 21, d: 19, h: 36, bays: 4 });
  out += drum(ctx, { cx: c.x + 14, cy: c.y - 12, z: z + 3, r: 10, tiers: 3, th: 7 });
  out += drum(ctx, { cx: c.x - 12, cy: c.y + 14, z: z + 3, r: 9, tiers: 2, th: 7, material: "teal" });
  return out + drum(ctx, { cx: c.x + 14, cy: c.y + 14, z: z + 3, r: 8, tiers: 1, th: 8, material: "orange" });
}

function sqlManagedInstanceProp(ctx, c) {
  // A database on its own machine, a gear turning in front: a full SQL Server that runs itself.
  const z = c.z;
  let out = roundedBox(ctx, { x: c.x - 22, y: c.y - 20, z, w: 44, d: 38, h: 11, r: 2.5, material: "metal" });
  out += onFace(ctx, "left", c.x - 22, c.y + 18, z + 11, box2(ctx, 3, 2.5, 22, 6, "panel-left", { rx: 1, sw: 0.8 }) + line2(ctx, "M5.5 5.5h9", "metal-top", 0.9, 0.8) + dot(ctx, 18, 5.5, 1.2, "green-top") + dot(ctx, 22, 5.5, 1.2, "yellow-top"));
  out += drum(ctx, { cx: c.x - 1, cy: c.y - 2, z: z + 11, r: 16, tiers: 3, th: 8.5 });
  return out + gear(ctx, { ox: c.x + 13, y: c.y + 20, oz: z + 12, r: 11, t: 3.5, material: DB });
}

function sqlServerVirtualMachinesProp(ctx, c) {
  // A database in front of a server: SQL Server on a machine you control.
  const z = c.z;
  let out = server(ctx, { x: c.x - 6, y: c.y - 25, z, w: 30, d: 26, h: 46, bays: 4 });
  return out + drum(ctx, { cx: c.x - 8, cy: c.y + 11, z, r: 14, tiers: 3, th: 8 });
}

function postgreSqlProp(ctx, c) {
  // A database with puzzle pieces that plug into it: PostgreSQL grows with extensions.
  const z = c.z;
  let out = drum(ctx, { cx: c.x + 4, cy: c.y - 8, z, r: 18, tiers: 3, th: 9.6, material: "teal" });
  const s = 16, x = c.x - 26, y = c.y + 15;
  out += slab(ctx, { y, t: 5, smooth: true, material: DB, pts: puzzlePts(x, z, s, { right: 1, top: 1 }) });
  return out + slab(ctx, { y, t: 5, smooth: true, material: "yellow", pts: puzzlePts(x + s, z, s, { left: -1, top: 1 }) });
}

function horizonDbProp(ctx, c) {
  // The sun comes up behind a database: a horizon that keeps widening as data grows.
  const z = c.z, oz = z + 12, R = 16, y = c.y - 18, ox = c.x + 2;
  const rays = [];
  for (let k = 0; k <= 8; k++) { const a = (k * 22.5 * Math.PI) / 180; rays.push(tube(ctx, [[ox + (R + 3) * Math.cos(a), y + 1.5, oz + (R + 3) * Math.sin(a)], [ox + (R + 9) * Math.cos(a), y + 1.5, oz + (R + 9) * Math.sin(a)]], "yellow-top", 2)); }
  let out = roundedBox(ctx, { x: c.x - 27, y: c.y - 25, z, w: 54, d: 50, h: 3, r: 4, material: "blue" });
  out += groundLine(ctx, c.x, c.y, z + 3, "M-22 8h9M14 14h8M-20 19h12M8 21h10M15 -1h7", { color: "paperwhite-top", sw: 1.6, opacity: 0.85 });
  out += rays.join("") + slab(ctx, { y, t: 3, smooth: true, material: "orange", pts: ring(ox, z + 3, R + 4, 0, 180, 30) });
  return out + drum(ctx, { cx: c.x - 9, cy: c.y + 10, z: z + 3, r: 13, tiers: 3, th: 7, material: DB });
}

function mySqlProp(ctx, c) {
  // A database that feeds a web page: the store behind web applications.
  const z = c.z;
  const d = "M-12 14L-12 2L8 2L8 -8";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 3.8 }) + groundLine(ctx, c.x, c.y, z, d, { color: "orange-top", sw: 2 });
  out += browser(ctx, { x: c.x - 10, y: c.y - 14, z, w: 36, h: 33, fill: "orange-top", draw: (W) =>
    box2(ctx, 4, 8, 13, 10, "blue-top", { rx: 0.8, sw: 0.7 }) + lines(ctx, 20, 9.5, W - 24, 3, { gap: 3.6 }) + lines(ctx, 4, 22, W - 8, 3, { gap: 3.4 }) });
  return out + drum(ctx, { cx: c.x - 13, cy: c.y + 14, z, r: 12.5, tiers: 3, th: 7.5 });
}

/* ---------- services ---------- */

export const azureCosmosDb = draw("cosmos-db", "Azure Cosmos DB", "Globally distributed NoSQL database", "Cơ sở dữ liệu NoSQL phân tán toàn cầu", cosmosDbProp, 46, awsCloudFront);
export const azureDocumentDb = reuse(awsDocumentDb, "documentdb", "Azure DocumentDB", "MongoDB-compatible document database", "Cơ sở dữ liệu tài liệu tương thích MongoDB");
export const azureSql = draw("sql", "Azure SQL", "Family of SQL cloud databases", "Họ cơ sở dữ liệu SQL trên cloud", sqlProp, 40, awsRds);
export const azureSqlDatabase = reuse(awsRds, "sql-database", "Azure SQL Database", "Managed SQL database", "Cơ sở dữ liệu SQL có quản lý");
export const azureSqlManagedInstance = draw("sql-managed-instance", "Azure SQL Managed Instance", "Managed SQL Server instance", "SQL Server nguyên bản có quản lý", sqlManagedInstanceProp, 42, awsRdsCustom);
export const azureSqlServerVirtualMachines = draw("sql-server-virtual-machines", "SQL Server on Azure Virtual Machines", "SQL Server on your own VMs", "SQL Server trên máy ảo", sqlServerVirtualMachinesProp, 46, awsOracleDatabaseAtAws);
export const azurePostgreSql = draw("postgresql", "Azure Database for PostgreSQL", "Managed PostgreSQL", "PostgreSQL có quản lý", postgreSqlProp, 34, awsRds);
export const azureHorizonDb = draw("horizondb", "Azure HorizonDB", "Scale-out PostgreSQL cloud database", "PostgreSQL cloud co giãn lớn", horizonDbProp, 46, awsAurora);
export const azureMySql = draw("mysql", "Azure Database for MySQL", "Managed MySQL", "MySQL có quản lý", mySqlProp, 38, awsRds);
export const azureManagedRedis = reuse(awsElastiCache, "managed-redis", "Azure Managed Redis", "In-memory data store", "Dữ liệu trong bộ nhớ");
export const azureManagedCassandra = reuse(awsKeyspaces, "managed-cassandra", "Azure Managed Instance for Apache Cassandra", "Managed Cassandra clusters", "Cụm Cassandra có quản lý");
export const azureTableStorage = reuse(awsDynamoDb, "table-storage", "Azure Table Storage", "NoSQL key-value store", "Kho NoSQL dạng khóa – giá trị");

/** The Databases services, in catalog order. */
export const AZURE_DATABASES_SERVICES = Object.freeze([
  azureCosmosDb, azureDocumentDb, azureSql, azureSqlDatabase, azureSqlManagedInstance,
  azureSqlServerVirtualMachines, azurePostgreSql, azureHorizonDb, azureMySql, azureManagedRedis,
  azureManagedCassandra, azureTableStorage,
]);
