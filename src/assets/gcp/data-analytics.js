/**
 * Google Cloud group 4 · Data Analytics – Phân tích dữ liệu.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder } from "../../core/shapes.js";
import { building } from "../shared/props.js";
import { groundLine, panel, foot, drum, cube, tube, box2, dot, line2, fill2, browser, column } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsDataPipeline, awsEmr, awsGlueDataCatalog, awsManagedFlink, awsMsk, awsQuickSight, awsRedshift } from "../aws/analytics.js";
import { awsMwaa, awsSns } from "../aws/app-integration.js";
import { awsManagedBlockchainQuery } from "../aws/blockchain.js";
import { awsCodePipeline } from "../aws/devtools.js";
import { awsAgentToolkit } from "../aws/generative-ai.js";
import { awsIotSiteWise } from "../aws/iot.js";
import { awsDatabaseMigrationService } from "../aws/migration.js";
import { awsS3Tables } from "../aws/storage.js";
import { azureDatabricks } from "../azure/analytics.js";

const { draw, reuse } = declare("data-analytics");
const AN = "aws-analytics";

function dataStudioProp(ctx, c) {
  // A report on a screen, a pie and bars, and the pencil that edits it.
  const z = c.z, x = c.x - 23, y = c.y - 9;
  let out = browser(ctx, { x, y, z, w: 48, h: 38, fill: `${AN}-top`, draw: (W, H) => {
    const u = 14, v = 20, r = 8.5;
    let f = dot(ctx, u, v, r, "blue-top", 1) + fill2(ctx, `M${u} ${v}V${v - r}A${r} ${r} 0 0 1 ${u + r} ${v}Z`, "orange-top", 1) + fill2(ctx, `M${u} ${v}H${u + r}A${r} ${r} 0 0 1 ${u} ${v + r}Z`, "yellow-top", 1);
    f += [7, 12, 9, 16].map((h, k) => box2(ctx, 27.5 + k * 4.7, H - 8 - h, 3.5, h, `${["teal", "green", "purple", "red"][k]}-top`, { sw: 0.8 })).join("");
    return f + line2(ctx, `M26 ${H - 8}H${W - 3}M5 ${H - 4}h16M28 9h14`, "ink", 1, 0.6);
  } });
  // The pencil leans on the screen.
  const a = [c.x - 20, c.y + 15, z + 3], b = [c.x - 8, c.y + 8, z + 24];
  const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
  return out + tube(ctx, [a, at(0.16)], "charcoal-top", 1.6) + tube(ctx, [at(0.14), at(0.9)], "orange-top", 5) + tube(ctx, [at(0.88), b], "red-top", 5);
}

function lakehouseProp(ctx, c) {
  // A house on piles in the middle of a lake, data floats around it: warehouse order, lake freedom.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 27, h: 4, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y, z + 4, dot(ctx, 0, 0, 23.5, "blue-top", 1) + line2(ctx, "M-18 6h8M6 18h8M-6 -18h8M12 -6h6", "paperwhite-top", 1.5, 0.9));
  const pile = (u, v) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z: z + 4, r: 1.5, h: 5, material: "hair" });
  out += cube(ctx, c.x + 10, c.y - 17, z + 4, 6, "orange");
  out += pile(-11, -10) + pile(9, -10) + pile(-11, 6) + pile(9, 6);
  out += roundedBox(ctx, { x: c.x - 14, y: c.y - 13, z: z + 9, w: 27, d: 23, h: 2, r: 1, material: "yellow" });
  out += building(ctx, { x: c.x - 11, y: c.y - 10, z: z + 11, w: 21, d: 17, h: 14, wall: "paperwhite", roof: AN });
  return out + cube(ctx, c.x - 16, c.y + 12, z + 4, 6.5, "green") + cube(ctx, c.x + 5, c.y + 13, z + 4, 6, "purple");
}

/** An upright table: a header row and cells. */
const tableCard = (ctx, x, y, z, w, h, fill) => foot(ctx, { x: x + 3, y: y + 0.8, w: w - 6, z }) + panel(ctx, { x, y, z: z + 3, w, h, t: 2, draw: (W, H) =>
  box2(ctx, 0, 0, W, 5, fill, { rx: 0, sw: 0.9 }) + line2(ctx, `M0 ${5 + (H - 5) / 3}H${W}M0 ${5 + ((H - 5) * 2) / 3}H${W}M${W / 3} 5V${H}M${(W * 2) / 3} 5V${H}`, "ink", 0.8, 0.6) });

function dataformProp(ctx, c) {
  // Two source tables flow into one clean table: each step is a query under version control.
  const z = c.z;
  const d = "M16 -22V-6H-11M-9 -21V-6H-11V6";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 4 }) + groundLine(ctx, c.x, c.y, z, d, { color: `${AN}-top`, sw: 2.2 });
  out += tableCard(ctx, c.x - 21, c.y - 23, z, 23, 19, "teal-top") + tableCard(ctx, c.x + 5, c.y - 23, z, 22, 19, "orange-top");
  out += tableCard(ctx, c.x - 27, c.y + 9, z, 33, 24, `${AN}-top`);
  return out;
}

function datastreamProp(ctx, c) {
  // Each change leaves one database on a belt and lands in the other one.
  const z = c.z;
  const d = "M-12 10L12 -10";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 12 }) + groundLine(ctx, c.x, c.y, z, d, { color: "charcoal-top", sw: 10 });
  out += drum(ctx, { cx: c.x + 16, cy: c.y - 15, z, r: 11, tiers: 3, th: 7, material: AN });
  out += cube(ctx, c.x + 3.5, c.y - 10, z + 0.5, 6.5, "green") + cube(ctx, c.x - 3, c.y - 4, z + 0.5, 6.5, "orange") + cube(ctx, c.x - 9.5, c.y + 2, z + 0.5, 6.5, "green");
  return out + drum(ctx, { cx: c.x - 16, cy: c.y + 15, z, r: 11, tiers: 3, th: 7 });
}

function cortexProp(ctx, c) {
  // Four columns on a solid base carry a chart: the groundwork that company reports stand on.
  const z = c.z, x = c.x - 26, y = c.y - 18, w = 52, d = 36;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 5, r: 2, material: "stone" }) + roundedBox(ctx, { x: x + 3, y: y + 3, z: z + 5, w: w - 6, d: d - 6, h: 3, r: 1.5, material: "stone" });
  for (const [u, v] of [[-16, -8], [16, -8], [-16, 8], [0, 8], [16, 8]]) out += column(ctx, { cx: c.x + u, cy: c.y + v, z: z + 8, h: 16, r: 3.4 });
  out += roundedBox(ctx, { x: x + 2, y: y + 2, z: z + 24, w: w - 4, d: d - 4, h: 4, r: 1.5, material: AN });
  [7, 11, 9, 16].forEach((h, k) => { out += roundedBox(ctx, { x: c.x - 19 + k * 10, y: c.y - 4, z: z + 28, w: 7, d: 8, h, r: 1, material: ["orange", "yellow", "teal", "green"][k] }); });
  return out;
}

/* ---------- services ---------- */

export const gcpBigQuery = reuse(awsRedshift, "bigquery", "BigQuery", "Serverless data warehouse", "Kho dữ liệu serverless");
export const gcpLooker = reuse(awsQuickSight, "looker", "Looker", "Business intelligence platform", "Nền tảng phân tích kinh doanh");
export const gcpDataStudio = draw("data-studio", "Data Studio", "Interactive dashboards and reports", "Dashboard và báo cáo tương tác", dataStudioProp, 41, awsQuickSight);
export const gcpDataflow = reuse(awsManagedFlink, "dataflow", "Dataflow", "Stream and batch data processing", "Xử lý dữ liệu luồng và theo lô");
export const gcpPubSub = reuse(awsSns, "pubsub", "Pub/Sub", "Global real-time messaging", "Truyền tin thời gian thực toàn cầu");
export const gcpManagedSpark = reuse(awsEmr, "managed-service-for-apache-spark", "Managed Service for Apache Spark", "Managed Spark clusters and jobs", "Apache Spark có quản lý");
export const gcpManagedAirflow = reuse(awsMwaa, "managed-service-for-apache-airflow", "Managed Service for Apache Airflow", "Managed workflow orchestration", "Apache Airflow có quản lý");
export const gcpManagedKafka = reuse(awsMsk, "managed-service-for-apache-kafka", "Managed Service for Apache Kafka", "Managed Kafka clusters", "Apache Kafka có quản lý");
export const gcpLakehouse = draw("lakehouse", "Lakehouse", "Open data lakehouse", "Lakehouse dữ liệu mở", lakehouseProp, 38, azureDatabricks);
export const gcpKnowledgeCatalog = reuse(awsGlueDataCatalog, "knowledge-catalog", "Knowledge Catalog", "Catalog for data and AI metadata", "Danh mục metadata cho dữ liệu và AI");
export const gcpDataFusion = reuse(awsDataPipeline, "cloud-data-fusion", "Cloud Data Fusion", "Build data pipelines visually", "Dựng pipeline dữ liệu trực quan");
export const gcpDataform = draw("dataform", "Dataform", "SQL workflows inside the warehouse", "Luồng biến đổi dữ liệu bằng SQL", dataformProp, 27, awsS3Tables);
export const gcpDatastream = draw("datastream", "Datastream", "Replicate database changes live", "Sao chép thay đổi của cơ sở dữ liệu", datastreamProp, 25, awsDatabaseMigrationService);
export const gcpCortexFramework = draw("cortex-framework", "Cortex Framework", "Data foundation for enterprise analytics", "Nền dữ liệu cho phân tích doanh nghiệp", cortexProp, 44);
export const gcpDataAgentKit = reuse(awsAgentToolkit, "data-agent-kit", "Data Agent Kit", "Agent tools for data work in the IDE", "Bộ công cụ agent cho việc dữ liệu");
export const gcpOrchestrationPipelines = reuse(awsCodePipeline, "orchestration-pipelines", "Orchestration Pipelines", "Declare and deploy data pipelines", "Khai báo và triển khai pipeline dữ liệu");
export const gcpBlockchainAnalytics = reuse(awsManagedBlockchainQuery, "blockchain-analytics", "Blockchain Analytics", "Query indexed blockchain data", "Truy vấn dữ liệu blockchain");
export const gcpManufacturingDataEngine = reuse(awsIotSiteWise, "manufacturing-data-engine", "Manufacturing Data Engine", "Collect and analyze factory data", "Thu thập và phân tích dữ liệu nhà máy");

/** The Data Analytics services, in catalog order. */
export const GCP_DATA_ANALYTICS_SERVICES = Object.freeze([
  gcpBigQuery, gcpLooker, gcpDataStudio, gcpDataflow, gcpPubSub, gcpManagedSpark, gcpManagedAirflow,
  gcpManagedKafka, gcpLakehouse, gcpKnowledgeCatalog, gcpDataFusion, gcpDataform, gcpDatastream,
  gcpCortexFramework, gcpDataAgentKit, gcpOrchestrationPipelines, gcpBlockchainAnalytics,
  gcpManufacturingDataEngine,
]);
