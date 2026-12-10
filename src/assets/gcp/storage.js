/**
 * Google Cloud group 19 · Storage – Lưu trữ dữ liệu.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { server } from "../shared/props.js";
import { groundLine, bolt, shelf, pathArrow, box2, dot, line2, fill2, phone } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsTransferFamily } from "../aws/migration.js";
import { awsBackup, awsEbs, awsEfs, awsFsxLustre, awsFsxOntap, awsS3 } from "../aws/storage.js";
import { azureElasticSan } from "../azure/storage.js";

const { draw, reuse } = declare("storage");
const ST = "aws-storage";

function localSsdProp(ctx, c) {
  // A server with a slim SSD stick in front of it, a bolt beside it: the disk sits inside the machine, so it is fast.
  const z = c.z;
  let out = server(ctx, { x: c.x - 8, y: c.y - 26, z, w: 32, d: 26, h: 44, bays: 4 });
  out += groundLine(ctx, c.x, c.y, z, "M4 1V10", { sw: 4 }) + groundLine(ctx, c.x, c.y, z, "M4 1V10", { color: `${ST}-top`, sw: 2.2 });
  const x = c.x - 26, y = c.y + 8, w = 46, d = 16;
  out += roundedBox(ctx, { x, y, z, w, d, h: 3, r: 1, material: "green" });
  out += onFace(ctx, "left", x, y + d, z + 3, [0, 1, 2, 3, 4].map((k) => box2(ctx, 2 + k * 2.4, 0.6, 1.5, 2, "yellow-top", { rx: 0.2, sw: 0.4 })).join(""));
  const die = (u, dw, m) => roundedBox(ctx, { x: x + u, y: y + 2.5, z: z + 3, w: dw, d: 11, h: 3.4, r: 0.8, material: m });
  out += die(7, 9, "metal") + die(18, 11, "charcoal") + die(31, 11, "charcoal");
  return out + bolt(ctx, { x: c.x - 25, y: c.y - 2, z, s: 0.95 });
}

function firebaseStorageProp(ctx, c) {
  // A phone sends its photo to a storage shelf.
  const z = c.z;
  let out = shelf(ctx, { x: c.x - 4, y: c.y - 25, z, w: 30, d: 18, h: 38, cols: 3, rows: 3, material: ST });
  out += pathArrow(ctx, c.x, c.y, z, [[-8, 19], [10, 19], [10, 0]], { color: "orange-top", sw: 2.4 });
  return out + phone(ctx, { x: c.x - 25, y: c.y + 8, z, w: 20, h: 35, t: 3.6, screen: (W, H) =>
    box2(ctx, 1.6, 2, W - 3.2, 13, "blue-top", { rx: 1, sw: 0.8 }) + fill2(ctx, `M1.6 15l5 -6.4 3.6 4 2 -2 ${W - 13.8} 4.4Z`, "green-left", 0.7) + dot(ctx, W - 5, 5.4, 1.6, "yellow-top", 0.6) + line2(ctx, `M${W / 2} ${H - 2.4}v-7M${W / 2 - 3} ${H - 6.6}l3 -3.2 3 3.2`, "orange-left", 1.8) });
}

/* ---------- services ---------- */

export const gcpCloudStorage = reuse(awsS3, "cloud-storage", "Cloud Storage", "Object storage", "Lưu trữ đối tượng");
export const gcpPersistentDisk = reuse(awsEbs, "persistent-disk", "Persistent Disk", "Durable block storage for VMs", "Ổ đĩa bền cho máy ảo");
export const gcpHyperdisk = reuse(azureElasticSan, "hyperdisk", "Google Cloud Hyperdisk", "Block storage with tunable speed", "Ổ đĩa tùy chỉnh được hiệu năng");
export const gcpLocalSsd = draw("local-ssd", "Local SSD", "Fast disks inside the server", "Ổ SSD gắn trong máy chủ", localSsdProp, 44, awsEbs);
export const gcpFilestore = reuse(awsEfs, "filestore", "Filestore", "Managed file storage", "Lưu trữ file có quản lý");
export const gcpManagedLustre = reuse(awsFsxLustre, "managed-lustre", "Google Cloud Managed Lustre", "Parallel file system for AI and HPC", "Hệ thống file song song cho AI và HPC");
export const gcpNetAppVolumes = reuse(awsFsxOntap, "netapp-volumes", "Google Cloud NetApp Volumes", "Managed NetApp file storage", "Lưu trữ file NetApp có quản lý");
export const gcpFirebaseStorage = draw("cloud-storage-for-firebase", "Cloud Storage for Firebase", "Store files from mobile and web apps", "Lưu file của ứng dụng di động và web", firebaseStorageProp, 40, awsS3);
export const gcpBackupDr = reuse(awsBackup, "backup-and-dr-service", "Backup and DR Service", "Central backup and recovery", "Sao lưu và phục hồi tập trung");
export const gcpCloudFtp = reuse(awsTransferFamily, "cloud-ftp", "Cloud FTP", "Managed SFTP and FTP transfers", "Truyền file SFTP và FTP có quản lý");

/** The Storage services, in catalog order. */
export const GCP_STORAGE_SERVICES = Object.freeze([
  gcpCloudStorage, gcpPersistentDisk, gcpHyperdisk, gcpLocalSsd, gcpFilestore, gcpManagedLustre,
  gcpNetAppVolumes, gcpFirebaseStorage, gcpBackupDr, gcpCloudFtp,
]);
