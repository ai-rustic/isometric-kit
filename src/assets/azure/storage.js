/**
 * Azure group 17 · Storage – Lưu trữ dữ liệu.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, onFace } from "../../core/shapes.js";
import { server } from "../shared/props.js";
import { groundLine, magnifier, gear, bolt, shelf, folder, drive, tube, box2, line2, monitor } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsLakeFormation } from "../aws/analytics.js";
import { awsSqs } from "../aws/app-integration.js";
import { awsManagementConsole } from "../aws/management.js";
import { awsEbs, awsEfs, awsFsxLustre, awsFsxOntap, awsS3, awsS3Glacier } from "../aws/storage.js";

const { draw, reuse } = declare("storage");
const ST = "aws-storage";

function storageAccountsProp(ctx, c) {
  // One cabinet with four open bays, a different kind of data in each: objects, files, messages and tables.
  const z = c.z, x = c.x - 24, y = c.y - 13, w = 48, d = 26, h = 45;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: ST });
  const bw = 20, bh = 18.5, at = [[3, 3], [25, 3], [3, 23.5], [25, 23.5]];
  let f = at.map(([u, v]) => box2(ctx, u, v, bw, bh, "panel-left", { rx: 1, sw: 1 })).join("");
  const mark = ([u, v], g) => `<g transform="translate(${u} ${v})">${g}</g>`;
  // Objects.
  f += mark(at[0], box2(ctx, 3, 10, 6, 6, "orange-top", { sw: 0.9 }) + box2(ctx, 11, 10, 6, 6, "green-top", { sw: 0.9 }) + box2(ctx, 7, 3.5, 6, 6, "yellow-top", { sw: 0.9 }));
  // Files: a folder.
  f += mark(at[1], `<path d="M3 4h5l1.6 2.2h7.4v9.8h-14Z" ${ctx.paint({ fill: "yellow-top", stroke: "ink", sw: 1 })}/>` + line2(ctx, "M3 8.4h14", "ink", 0.8, 0.6));
  // Messages: envelopes in a row.
  f += mark(at[2], [5, 3, 1].map((k) => box2(ctx, 2 + k * 0.9, 2 + k * 1.1, 12, 8.5, "paperwhite-top", { sw: 0.9 })).join("") + line2(ctx, "M2.9 3.1l6 4.6l6 -4.6", "ink", 0.9));
  // Tables.
  f += mark(at[3], box2(ctx, 3, 3, 14, 13, "paperwhite-top", { sw: 1 }) + box2(ctx, 3, 3, 14, 3.6, "purple-top", { sw: 0.9 }) + line2(ctx, "M3 9.8h14M3 13h14M7.6 3v13M12.4 3v13", "ink", 0.7, 0.7));
  return out + onFace(ctx, "left", x, y + d, z + h, f);
}

function elasticSanProp(ctx, c) {
  // A block of drives on a spring, cabled to two servers: shared disks that stretch with the load.
  const z = c.z;
  const cableD = "M6 2H18V-12M-2 6V18H-14";
  let out = groundLine(ctx, c.x, c.y, z, cableD, { sw: 4 }) + groundLine(ctx, c.x, c.y, z, cableD, { color: "orange-top", sw: 2.2 });
  out += server(ctx, { x: c.x + 10, y: c.y - 27, z, w: 16, d: 15, h: 25, bays: 3 });
  out += server(ctx, { x: c.x - 27, y: c.y + 11, z, w: 16, d: 15, h: 25, bays: 3 });
  // The spring between its two plates.
  const cx = c.x - 1, cy = c.y - 1;
  out += roundedBox(ctx, { x: cx - 14, y: cy - 12, z, w: 28, d: 24, h: 3, r: 2, material: "charcoal" });
  const coil = Array.from({ length: 73 }, (_, k) => { const a = (k / 24) * 2 * Math.PI; return [cx + 8 * Math.cos(a), cy + 8 * Math.sin(a), z + 3 + (k / 72) * 19]; });
  out += tube(ctx, coil, `${ST}-top`, 2.2);
  return out + drive(ctx, { x: cx - 15, y: cy - 13, z: z + 22, w: 30, d: 26, h: 7 }) + drive(ctx, { x: cx - 15, y: cy - 13, z: z + 29.5, w: 30, d: 26, h: 7, material: ST });
}

function storageActionsProp(ctx, c) {
  // A shelf of objects, a gear and a flash in front of it: when a rule matches, the work runs by itself.
  const z = c.z;
  let out = shelf(ctx, { x: c.x - 11, y: c.y - 24, z, w: 38, d: 17, h: 38, cols: 3, rows: 3 });
  out += roundedBox(ctx, { x: c.x - 25, y: c.y + 5, z, w: 24, d: 10, h: 3, r: 1.5, material: "charcoal" });
  out += gear(ctx, { ox: c.x - 13, y: c.y + 8, oz: z + 16, r: 14, t: 4, teeth: 8, material: ST });
  return out + bolt(ctx, { x: c.x - 18, y: c.y + 14, z: z + 5, s: 0.85 });
}

function storageDiscoveryProp(ctx, c) {
  // A magnifying glass over a shelf of objects, a chart beside it: know what you store and how it grows.
  const z = c.z;
  let out = shelf(ctx, { x: c.x - 17, y: c.y - 24, z, w: 44, d: 17, h: 43, cols: 4, rows: 4, material: ST, cell: "paperwhite-left" });
  out += [8, 14, 11, 20].map((h, k) => roundedBox(ctx, { x: c.x + 1 + k * 6, y: c.y + 4, z, w: 5, d: 5, h, r: 0.8, material: ["orange", "yellow", "green", "purple"][k] })).join("");
  return out + magnifier(ctx, { ox: c.x - 12, y: c.y + 8, oz: z + 26, r: 13, L: 12, rim: "charcoal", draw: (r) =>
    box2(ctx, r - 5.5, r - 1, 5, 5, "orange-top", { sw: 0.9 }) + box2(ctx, r + 0.5, r - 1, 5, 5, "green-top", { sw: 0.9 }) + box2(ctx, r - 2.5, r - 6.8, 5, 5, "red-top", { sw: 0.9 }) });
}

function storageExplorerProp(ctx, c) {
  // A desktop window with a folder tree, a folder pulled out in front of it: browse what is stored from your own computer.
  const z = c.z;
  let out = monitor(ctx, { x: c.x - 18, y: c.y - 16, z, w: 45, h: 34, lift: 6, draw: (W, H) => {
    let f = box2(ctx, 0, 0, W, H, "paperwhite-top", { rx: 0.8 }) + box2(ctx, 0, 0, W, 4.4, `${ST}-top`, { rx: 0.6 }) + box2(ctx, 0, 4.4, 15, H - 4.4, "stone-top", { rx: 0 });
    f += line2(ctx, "M3.5 10V25.5M3.5 15h3M3.5 20h3M3.5 25.5h3", "ink", 0.8, 0.6);
    f += [[2, 7.5], [6.5, 13], [6.5, 18], [6.5, 23.5]].map(([u, v], k) => box2(ctx, u, v, 4.5, 3.6, ["yellow-top", "blue-top", "green-top", "purple-top"][k], { rx: 0.5, sw: 0.7 })).join("");
    for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) f += box2(ctx, 18.5 + q * 7.6, 8 + r * 10.5, 5.6, 5.6, ["yellow-top", "orange-top", "blue-top", "green-top", "purple-top", "yellow-top"][r * 3 + q], { rx: 0.8, sw: 0.8 }) + line2(ctx, `M${18.5 + q * 7.6} ${15.6 + r * 10.5}h5.6`, "ink", 0.8, 0.5);
    return f;
  } });
  return out + folder(ctx, { x: c.x - 25, y: c.y + 12, z, w: 24, h: 17 });
}

/* ---------- services ---------- */

export const azureStorageAccounts = draw("storage-accounts", "Azure Storage Accounts", "One home for blobs, files, queues and tables", "Nơi chứa blob, file, hàng đợi và bảng", storageAccountsProp, 46, awsS3);
export const azureBlobStorage = reuse(awsS3, "blob-storage", "Azure Blob Storage", "Object storage", "Lưu trữ object");
export const azureFiles = reuse(awsEfs, "files", "Azure Files", "Managed file shares", "Chia sẻ file có quản lý");
export const azureDiskStorage = reuse(awsEbs, "disk-storage", "Azure Disk Storage", "Block storage for VMs", "Ổ đĩa cho máy ảo");
export const azureQueueStorage = reuse(awsSqs, "queue-storage", "Azure Queue Storage", "Simple message queues", "Hàng đợi tin nhắn");
export const azureDataLakeStorage = reuse(awsLakeFormation, "data-lake-storage", "Azure Data Lake Storage", "Data lake for analytics", "Hồ dữ liệu cho phân tích");
export const azureArchiveStorage = reuse(awsS3Glacier, "archive-storage", "Azure Archive Storage", "Low-cost long-term storage", "Lưu trữ lâu dài chi phí thấp");
export const azureManagedLustre = reuse(awsFsxLustre, "managed-lustre", "Azure Managed Lustre", "Parallel file system for HPC", "Hệ thống file song song cho HPC");
export const azureNetAppFiles = reuse(awsFsxOntap, "netapp-files", "Azure NetApp Files", "Enterprise NetApp file shares", "File doanh nghiệp trên NetApp");
export const azureElasticSan = draw("elastic-san", "Azure Elastic SAN", "Cloud storage area network", "Mạng lưu trữ SAN trên cloud", elasticSanProp, 41, awsEbs);
export const azureStorageActions = draw("storage-actions", "Azure Storage Actions", "Automate data operations", "Tự động xử lý dữ liệu lưu trữ", storageActionsProp, 46, awsS3);
export const azureStorageDiscovery = draw("storage-discovery", "Azure Storage Discovery", "Insights into your storage estate", "Nắm tình trạng kho lưu trữ", storageDiscoveryProp, 45, awsS3);
export const azureStorageExplorer = draw("storage-explorer", "Azure Storage Explorer", "Desktop app to browse storage", "Ứng dụng duyệt dữ liệu lưu trữ", storageExplorerProp, 44, awsManagementConsole);

/** The Storage services, in catalog order. */
export const AZURE_STORAGE_SERVICES = Object.freeze([
  azureStorageAccounts, azureBlobStorage, azureFiles, azureDiskStorage, azureQueueStorage,
  azureDataLakeStorage, azureArchiveStorage, azureManagedLustre, azureNetAppFiles, azureElasticSan,
  azureStorageActions, azureStorageDiscovery, azureStorageExplorer,
]);
