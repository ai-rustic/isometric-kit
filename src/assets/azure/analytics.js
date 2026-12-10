/**
 * Azure group 2 · Analytics – Phân tích dữ liệu.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, onFace } from "../../core/shapes.js";
import { building } from "../shared/props.js";
import { panel, foot, burst, globe, box2, dot, line2, satellite, lines, browser } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsDataPipeline, awsEmr, awsGlueDataCatalog, awsKinesisDataStreams, awsManagedFlink, awsOpenSearch, awsQuickSight, awsRedshift } from "../aws/analytics.js";
import { awsAppFlow } from "../aws/app-integration.js";
import { awsSageMaker } from "../aws/generative-ai.js";
import { awsGroundStation } from "../aws/satellite.js";

const { draw, reuse } = declare("analytics");
const AN = "aws-analytics";

function databricksProp(ctx, c) {
  // A house in the middle of a lake, a spark above its roof: the lakehouse that runs on Apache Spark.
  const z = c.z;
  let out = cylinder(ctx, { cx: c.x, cy: c.y, z, r: 27, h: 4, material: "stone" });
  out += onFace(ctx, "top", c.x, c.y, z + 4, dot(ctx, 0, 0, 23.5, "blue-top", 1) +
    line2(ctx, "M-17 8q3 -3 6 0t6 0M4 16q3 -3 6 0t5 0M9 -15q3 -3 6 0", "blue-right", 1.4));
  out += building(ctx, { x: c.x - 12, y: c.y - 11, z: z + 4, w: 24, d: 20, h: 15, roof: "purple" });
  return out + burst(ctx, { ox: c.x, y: c.y - 2, oz: z + 37, r: 10 });
}

function analysisServicesProp(ctx, c) {
  // A cube cut into cells, one slice pulled out: look at the same numbers by product, by region, by month.
  const s = 11, z = c.z, x0 = c.x - 25, y0 = c.y - 17;
  const tone = (i, j, k) => ["blue", "paperwhite", AN][(i + j * 2 + k) % 3];
  let out = "";
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
    if (i < 2 && j < 2 && k < 2) continue; // hidden inside
    const gap = i === 2 ? 11 : 0;
    out += roundedBox(ctx, { x: x0 + i * s + gap, y: y0 + j * s, z: z + k * s, w: s, d: s, h: s, r: 0.8, sw: 1.1, material: i === 2 ? ["orange", "yellow"][(j + k) % 2] : tone(i, j, k) });
  }
  return out;
}

function powerBiEmbeddedProp(ctx, c) {
  // A chart slides into the empty slot of an app window: your reports, inside your own product.
  const z = c.z, x = c.x - 22, y = c.y - 16;
  let out = browser(ctx, { x, y, z, w: 46, h: 40, fill: `${AN}-top`, draw: (W, H) =>
    lines(ctx, 4, 10, 11, 6, { gap: 4.6 }) + `<rect x="18" y="9" width="${W - 22}" height="${H - 14}" rx="1" ${ctx.paint({ stroke: "ink", sw: 1, dash: "2.6 2" })}/>` });
  const w = 27, h = 25, px = c.x - 12, py = c.y + 10;
  out += foot(ctx, { x: px + 6, y: py + 1, w: w - 12, z });
  return out + panel(ctx, { x: px, y: py, z: z + 3, w, h, t: 2, material: "yellow", draw: (W, H) =>
    box2(ctx, 2, 2, W - 4, H - 4, "paperwhite-top") + [6, 11, 8, 15].map((b, k) => box2(ctx, 4 + k * 5, H - 4 - b, 3.8, b, [`${AN}-top`, "orange-top", "teal-top", `${AN}-top`][k])).join("") });
}

function planetaryComputerProProp(ctx, c) {
  // The globe over a stack of map layers, a satellite looking down: data about the whole planet.
  const z = c.z;
  let out = "";
  ["blue", "yellow", "green"].forEach((m, k) => {
    out += roundedBox(ctx, { x: c.x - 24, y: c.y - 24, z: z + k * 5, w: 48, d: 48, h: 2, r: 2, sw: 1.1, material: m });
  });
  out += onFace(ctx, "top", c.x - 24, c.y - 24, z + 12, line2(ctx, "M0 31q12 -7 22 0t26 2M33 0q-5 12 2 22t-3 26", "paperwhite-top", 2) + line2(ctx, "M12 0V48M24 0V48M36 0V48M0 12H48M0 24H48M0 36H48", "ink", 0.6, 0.3));
  out += globe(ctx, { cx: c.x, cy: c.y, cz: z + 30, r: 14 });
  return out + satellite(ctx, { x: c.x + 15, y: c.y - 15, z: z + 56, s: 8, wing: 10, depth: 9 });
}

/* ---------- services ---------- */

export const azureFabric = reuse(awsSageMaker, "fabric", "Microsoft Fabric", "Unified data and AI platform", "Nền tảng dữ liệu và AI hợp nhất");
export const azureSynapseAnalytics = reuse(awsRedshift, "synapse-analytics", "Azure Synapse Analytics", "Enterprise data warehouse", "Kho dữ liệu doanh nghiệp");
export const azureDatabricks = draw("databricks", "Azure Databricks", "Apache Spark lakehouse", "Lakehouse chạy Apache Spark", databricksProp, 48, awsEmr);
export const azureHdInsight = reuse(awsEmr, "hdinsight", "Azure HDInsight", "Managed Hadoop and Spark clusters", "Cụm Hadoop và Spark có quản lý");
export const azureStreamAnalytics = reuse(awsManagedFlink, "stream-analytics", "Azure Stream Analytics", "Real-time stream processing", "Xử lý luồng dữ liệu thời gian thực");
export const azureDataExplorer = reuse(awsOpenSearch, "data-explorer", "Azure Data Explorer", "Explore logs and telemetry fast", "Truy vấn nhanh log và telemetry");
export const azureDataFactory = reuse(awsDataPipeline, "data-factory", "Azure Data Factory", "Data integration pipelines", "Pipeline tích hợp dữ liệu");
export const azureEventHubs = reuse(awsKinesisDataStreams, "event-hubs", "Azure Event Hubs", "Big data event streaming", "Thu nhận luồng sự kiện lớn");
export const azureAnalysisServices = draw("analysis-services", "Azure Analysis Services", "Semantic data models (OLAP)", "Mô hình dữ liệu phân tích (OLAP)", analysisServicesProp, 42);
export const azurePowerBiEmbedded = draw("power-bi-embedded", "Power BI Embedded", "Analytics inside your own app", "Nhúng báo cáo vào ứng dụng", powerBiEmbeddedProp, 45, awsQuickSight);
export const azurePowerBi = reuse(awsQuickSight, "power-bi", "Power BI", "Dashboards and reports", "Báo cáo và dashboard");
export const azurePurview = reuse(awsGlueDataCatalog, "purview", "Microsoft Purview", "Data catalog and governance", "Danh mục và quản trị dữ liệu");
export const azureGraphDataConnect = reuse(awsAppFlow, "graph-data-connect", "Microsoft Graph Data Connect", "Copy Microsoft 365 data to Azure", "Chuyển dữ liệu Microsoft 365 sang Azure");
export const azurePlanetaryComputerPro = draw("planetary-computer-pro", "Microsoft Planetary Computer Pro", "Geospatial data for the enterprise", "Dữ liệu không gian địa lý cho doanh nghiệp", planetaryComputerProProp, 62, awsGroundStation);

/** The Analytics services, in catalog order. */
export const AZURE_ANALYTICS_SERVICES = Object.freeze([
  azureFabric, azureSynapseAnalytics, azureDatabricks, azureHdInsight, azureStreamAnalytics,
  azureDataExplorer, azureDataFactory, azureEventHubs, azureAnalysisServices, azurePowerBiEmbedded,
  azurePowerBi, azurePurview, azureGraphDataConnect, azurePlanetaryComputerPro,
]);
