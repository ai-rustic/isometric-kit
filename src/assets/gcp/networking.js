/**
 * Google Cloud group 14 · Networking – Mạng.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder } from "../../core/shapes.js";
import { server, slab } from "../shared/props.js";
import { groundLine, tick, shield, threat, drum, bolt, shelf, globe, yard, cube, play, filmStrip, tube, box2, dot, line2, monitor, puzzlePts } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsCloudWatchInternetMonitor } from "../aws/monitoring.js";
import { awsClientVpn, awsCloudFront, awsDirectConnect, awsElb, awsGwlb, awsInterconnect, awsNatGateway, awsNetworkManager, awsPrivateLink, awsRoute53, awsSiteToSiteVpn, awsTransitGateway, awsVpc, awsVpcIpam } from "../aws/networking.js";
import { awsGuardDuty, awsNetworkFirewall, awsShield } from "../aws/security.js";
import { azureRouteServer } from "../azure/networking.js";

const { draw, reuse } = declare("networking");
const NW = "aws-networking";

function mediaCdnProp(ctx, c) {
  // A globe with a film strip in front of it and screens on two sides: video close to every viewer.
  const z = c.z;
  let out = monitor(ctx, { x: c.x + 5, y: c.y - 24, z, w: 22, h: 16, lift: 4, draw: (W, H) => box2(ctx, 0, 0, W, H, "orange-top", { rx: 0.8 }) + play(ctx, W / 2, H / 2, 7, "paperwhite-top") });
  out += cylinder(ctx, { cx: c.x - 4, cy: c.y - 4, z, r: 8, h: 3, material: "charcoal" }) + cylinder(ctx, { cx: c.x - 4, cy: c.y - 4, z: z + 3, r: 2, h: 5, material: "charcoal" });
  out += globe(ctx, { cx: c.x - 4, cy: c.y - 4, cz: z + 23, r: 15 });
  return out + filmStrip(ctx, { x: c.x - 24, y: c.y + 18, z, w: 44, h: 16, d: 2, frames: 3, tint: (k) => ["yellow-top", "green-top", "purple-top"][k] });
}

function cloudDomainsProp(ctx, c) {
  // A globe with a name tag tied to it: an address on the internet that is yours.
  const z = c.z, gx = c.x + 5, gy = c.y - 8;
  let out = cylinder(ctx, { cx: gx, cy: gy, z, r: 9, h: 3, material: "charcoal" }) + cylinder(ctx, { cx: gx, cy: gy, z: z + 3, r: 2, h: 5, material: "charcoal" });
  out += globe(ctx, { cx: gx, cy: gy, cz: z + 24, r: 16 });
  const x = c.x - 27, y = c.y + 14, zz = z + 2, w = 37, h = 17;
  out += tube(ctx, [[gx + 4, gy + 11, z + 25], [c.x + 10, c.y + 12, z + 20], [x + w - 5, y + 2, zz + h / 2]], "red-top", 1.3);
  out += roundedBox(ctx, { x: x + 5, y: y - 2, z, w: 20, d: 7, h: 2, r: 1, material: "charcoal" });
  out += slab(ctx, { y, t: 2.6, material: "yellow", pts: [[x, zz], [x + w - 8, zz], [x + w, zz + 6], [x + w, zz + h - 6], [x + w - 8, zz + h], [x, zz + h]] });
  return out + onFace(ctx, "left", x, y + 2.6, zz + h, dot(ctx, w - 5, h / 2, 1.9, "paperwhite-top", 1) + dot(ctx, 6, h / 2, 2.6, "blue-top", 0.9) + line2(ctx, `M11 ${h / 2}h4M19 ${h / 2}h7`, "ink", 2.4) + dot(ctx, 17, h / 2 + 0.6, 0.9, "ink", 0));
}

function networkServiceTiersProp(ctx, c) {
  // Two roads: a raised express lane with a bolt on it and a plain lane below that costs less.
  const z = c.z, x = c.x - 27, w = 54;
  let out = roundedBox(ctx, { x, y: c.y - 22, z, w, d: 20, h: 17, r: 2, material: "purple" });
  out += onFace(ctx, "top", x, c.y - 22, z + 17, line2(ctx, "M4 10h46", "paperwhite-top", 1.8, 0.9) + line2(ctx, "M3 3.5h48M3 16.5h48", "ink", 0.8, 0.4));
  out += bolt(ctx, { x: c.x - 22, y: c.y - 13, z: z + 18, s: 0.95 });
  for (const [u, m] of [[-4, "orange"], [8, "teal"], [20, "orange"]]) out += cube(ctx, c.x + u - 3, c.y - 16, z + 17, 8, m);
  out += roundedBox(ctx, { x, y: c.y + 2, z, w, d: 20, h: 5, r: 2, material: "stone" });
  out += onFace(ctx, "top", x, c.y + 2, z + 5, line2(ctx, "M4 10h7M16 10h7M28 10h7M40 10h7", "ink", 1.4, 0.5));
  out += cylinder(ctx, { cx: c.x - 17, cy: c.y + 12, z: z + 5, r: 6, h: 3, material: "yellow" }) + cylinder(ctx, { cx: c.x - 17, cy: c.y + 12, z: z + 8, r: 6, h: 3, material: "yellow" });
  return out + cube(ctx, c.x + 10, c.y + 8, z + 5, 8, "blue");
}

function serviceExtensionsProp(ctx, c) {
  // A puzzle piece clips onto a load balancer: your own step in the path of every request.
  const z = c.z;
  const d = "M-10 -8L21 -14M-10 -8L22 10M-10 -8L-2 20";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 1.6, dash: "3 2" });
  out += server(ctx, { x: c.x + 15, y: c.y - 22, z, w: 12, d: 12, h: 19, bays: 2 });
  out += cylinder(ctx, { cx: c.x - 8, cy: c.y - 10, z, r: 15, h: 16, material: "orange" });
  out += onFace(ctx, "top", c.x - 8, c.y - 10, z + 16, line2(ctx, "M-8 0H5M1 -5L8 0L1 5M-2 0L4 -8M-2 0L4 8", "ink", 1.8));
  out += server(ctx, { x: c.x + 15, y: c.y + 3, z, w: 12, d: 12, h: 19, bays: 2 });
  return out + slab(ctx, { y: c.y + 14, t: 5, smooth: true, material: "purple", pts: puzzlePts(c.x - 24, z, 21, { right: 1, top: 1 }) });
}

function secureWebProxyProp(ctx, c) {
  // Traffic from a server stops at a shield before it reaches the web.
  const z = c.z;
  let out = groundLine(ctx, c.x, c.y, z, "M-16 16L18 -18", { sw: 1.8, dash: "3 2.5" });
  out += cylinder(ctx, { cx: c.x + 15, cy: c.y - 16, z, r: 6, h: 3, material: "charcoal" }) + globe(ctx, { cx: c.x + 15, cy: c.y - 16, cz: z + 14.5, r: 11 });
  out += roundedBox(ctx, { x: c.x - 11, y: c.y - 5, z, w: 22, d: 11, h: 3.5, r: 1.5, material: "charcoal" });
  out += shield(ctx, { ox: c.x, y: c.y - 2, oz: z + 3.5, s: 1.4, t: 4, material: NW, draw: (W, H) => line2(ctx, `M6 ${H * 0.36}h12M14 ${H * 0.36 - 4}l5 4 -5 4`, "ink", 2) });
  return out + server(ctx, { x: c.x - 25, y: c.y + 10, z, w: 15, d: 15, h: 21, bays: 2 });
}

function vpcServiceControlsProp(ctx, c) {
  // A walled yard with a database and a storage shelf inside, a shield on its wall; the red cube stays out.
  const z = c.z, x = c.x - 23, y = c.y - 27, w = 50, d = 44;
  const Y = yard(ctx, { x, y, z, w, d, rim: 10, material: NW });
  const inner = shelf(ctx, { x: x + 25, y: y + 7, z: z + 2, w: 21, d: 12, h: 27, cols: 2, rows: 3 }) + drum(ctx, { cx: x + 15, cy: y + 20, z: z + 2, r: 9.5, tiers: 3, th: 7 });
  let out = Y.back + Y.front(inner);
  out += shield(ctx, { ox: c.x + 6, y: y + d, oz: z + 0.5, s: 0.95, t: 2.5, material: "teal", draw: (W, H) => tick(ctx, W / 2, H * 0.42, 1.2, "paperwhite-top", 2) });
  return out + threat(ctx, c.x - 22, c.y + 20, z, 7);
}

/* ---------- services ---------- */

export const gcpVpc = reuse(awsVpc, "virtual-private-cloud", "Virtual Private Cloud (VPC)", "Private network in the cloud", "Mạng riêng ảo");
export const gcpCloudLoadBalancing = reuse(awsElb, "cloud-load-balancing", "Cloud Load Balancing", "Spread traffic across regions", "Cân bằng tải đa region");
export const gcpCloudArmor = reuse(awsShield, "cloud-armor", "Google Cloud Armor", "DDoS protection and web firewall", "Chống DDoS và tường lửa web");
export const gcpCloudCdn = reuse(awsCloudFront, "cloud-cdn", "Cloud CDN", "Cache content near users", "Lưu nội dung gần người dùng");
export const gcpMediaCdn = draw("media-cdn", "Media CDN", "Deliver streaming video worldwide", "Phân phối video toàn cầu", mediaCdnProp, 42, awsCloudFront);
export const gcpCloudDns = reuse(awsRoute53, "cloud-dns", "Cloud DNS", "Managed DNS serving", "Dịch vụ DNS có quản lý");
export const gcpCloudDomains = draw("cloud-domains", "Cloud Domains", "Register and manage domain names", "Đăng ký và quản lý tên miền", cloudDomainsProp, 40, awsCloudWatchInternetMonitor);
export const gcpCloudNat = reuse(awsNatGateway, "cloud-nat", "Cloud NAT", "Outbound internet for private VMs", "NAT cho máy ảo trong mạng riêng");
export const gcpCloudInterconnect = reuse(awsDirectConnect, "cloud-interconnect", "Cloud Interconnect", "Dedicated link to Google Cloud", "Đường kết nối riêng tới Google Cloud");
export const gcpCloudVpn = reuse(awsSiteToSiteVpn, "cloud-vpn", "Cloud VPN", "Encrypted tunnel between networks", "Đường hầm mã hóa giữa các mạng");
export const gcpCloudRouter = reuse(azureRouteServer, "cloud-router", "Cloud Router", "Exchange network routes (BGP)", "Trao đổi tuyến mạng (BGP)");
export const gcpNetworkConnectivityCenter = reuse(awsTransitGateway, "network-connectivity-center", "Network Connectivity Center", "Hub that connects all networks", "Hub kết nối mọi mạng");
export const gcpNetworkIntelligenceCenter = reuse(awsNetworkManager, "network-intelligence-center", "Network Intelligence Center", "Monitor and map your network", "Giám sát và vẽ sơ đồ mạng");
export const gcpNetworkServiceTiers = draw("network-service-tiers", "Network Service Tiers", "Choose performance or price", "Chọn mạng theo tốc độ hoặc chi phí", networkServiceTiersProp, 42);
export const gcpPrivateServiceConnect = reuse(awsPrivateLink, "private-service-connect", "Private Service Connect", "Reach services over a private link", "Truy cập dịch vụ qua kết nối riêng");
export const gcpCloudNumberRegistry = reuse(awsVpcIpam, "cloud-number-registry", "Cloud Number Registry", "Plan and manage IP addresses", "Quản lý địa chỉ IP");
export const gcpDataTransferEssentials = reuse(awsInterconnect, "data-transfer-essentials", "Data Transfer Essentials", "Transfer data between clouds", "Truyền dữ liệu giữa các cloud");
export const gcpServiceExtensions = draw("service-extensions", "Service Extensions", "Custom logic in the traffic path", "Thêm xử lý riêng vào đường truyền", serviceExtensionsProp, 36, awsElb);
export const gcpCloudNgfw = reuse(awsNetworkFirewall, "cloud-ngfw", "Cloud NGFW", "Distributed network firewall", "Tường lửa mạng phân tán");
export const gcpCloudIds = reuse(awsGuardDuty, "cloud-ids", "Cloud IDS", "Detect network intrusions", "Phát hiện xâm nhập mạng");
export const gcpNetworkSecurityIntegration = reuse(awsGwlb, "network-security-integration", "Network Security Integration", "Add third-party security appliances", "Thêm thiết bị bảo mật của bên thứ ba");
export const gcpSecureAccessConnect = reuse(awsClientVpn, "secure-access-connect", "Secure Access Connect", "Secure access from sites and users", "Truy cập an toàn từ bên ngoài");
export const gcpSecureWebProxy = draw("secure-web-proxy", "Secure Web Proxy", "Control outbound web traffic", "Kiểm soát lưu lượng web đi ra", secureWebProxyProp, 38, awsShield);
export const gcpVpcServiceControls = draw("vpc-service-controls", "VPC Service Controls", "Security perimeter around services", "Vành đai bảo vệ quanh dịch vụ", vpcServiceControlsProp, 34, awsVpc);

/** The Networking services, in catalog order. */
export const GCP_NETWORKING_SERVICES = Object.freeze([
  gcpVpc, gcpCloudLoadBalancing, gcpCloudArmor, gcpCloudCdn, gcpMediaCdn, gcpCloudDns, gcpCloudDomains,
  gcpCloudNat, gcpCloudInterconnect, gcpCloudVpn, gcpCloudRouter, gcpNetworkConnectivityCenter,
  gcpNetworkIntelligenceCenter, gcpNetworkServiceTiers, gcpPrivateServiceConnect, gcpCloudNumberRegistry,
  gcpDataTransferEssentials, gcpServiceExtensions, gcpCloudNgfw, gcpCloudIds,
  gcpNetworkSecurityIntegration, gcpSecureAccessConnect, gcpSecureWebProxy, gcpVpcServiceControls,
]);
