/**
 * Azure group 15 · Networking – Mạng.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, cylinder, sphere, onFace } from "../../core/shapes.js";
import { server, slab } from "../shared/props.js";
import { ring, groundLine, padlock, brickWall, drum, key, yard, pathArrow, cube, pole, arrowSign, waves, tube, box2, dot, line2, trafficLight } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsGreenlight } from "../aws/generative-ai.js";
import { awsIotWireless } from "../aws/iot.js";
import { awsCloudWatchNetworkSyntheticMonitor } from "../aws/monitoring.js";
import { awsAlb, awsCloudFront, awsCloudWan, awsDirectConnect, awsInterconnect, awsNatGateway, awsNetworkManager, awsNlb, awsPrivateLink, awsRoute53, awsSiteToSiteVpn, awsVpc } from "../aws/networking.js";

const { draw, reuse } = declare("networking");
const NW = "aws-networking";

function trafficManagerProp(ctx, c) {
  // A traffic light at a fork sends visitors down the open road to a healthy server.
  const z = c.z;
  const road = (d, color) => groundLine(ctx, c.x, c.y, z, d, { sw: 9 }) + groundLine(ctx, c.x, c.y, z, d, { color: "charcoal-top", sw: 7 }) + groundLine(ctx, c.x, c.y, z, d, { color, sw: 1.4, dash: "3 3" });
  let out = road("M18 18L2 2L-14 2L-14 14", "yellow-top") + road("M18 18L2 2L2 -14L14 -14", "green-top");
  out += server(ctx, { x: c.x + 9, y: c.y - 26, z, w: 16, d: 15, h: 26, bays: 3 });
  out += server(ctx, { x: c.x - 25, y: c.y + 10, z, w: 16, d: 15, h: 20, bays: 2, light: "red-top" });
  out += trafficLight(ctx, { px: c.x - 8, py: c.y - 8, z });
  return out + cube(ctx, c.x + 13, c.y + 13, z, 9, "blue");
}

function routeServerProp(ctx, c) {
  // A server with road signs on top swaps routes with a firewall box: both always know the way.
  const z = c.z, sx = c.x + 2, sy = c.y - 25;
  let out = swapArrows(ctx, c);
  out += server(ctx, { x: sx, y: sy, z, w: 23, d: 22, h: 24, bays: 2 });
  const px = sx + 11, py = sy + 11, Z = z + 24;
  out += pole(ctx, { x: px, y: py, z: Z, h: 24, w: 2.6 });
  out += arrowSign(ctx, { x: px - 1, y: py + 1.4, z: Z + 14, w: 17, h: 7, dir: 1, material: "green" });
  out += arrowSign(ctx, { x: px - 16, y: py + 1.4, z: Z + 5, w: 17, h: 7, dir: -1, material: "blue" });
  out += sphere(ctx, { cx: px, cy: py, cz: Z + 25.5, r: 2.2, fill: "orange-top" });
  // The network appliance: a small box with bricks on its front.
  const x = c.x - 26, y = c.y + 3;
  return out + brickWall(ctx, { x, y, z, w: 22, d: 16, h: 18 });
}

/** Two arrows side by side on the ground, one each way. */
function swapArrows(ctx, c) {
  return pathArrow(ctx, c.x, c.y, c.z, [[-6, 18], [13, 18], [13, 0]], { color: "green-left" }) + pathArrow(ctx, c.x, c.y, c.z, [[21, 0], [21, 25], [-4, 25]], { color: "blue-left" });
}

function bastionProp(ctx, c) {
  // A stone keep with one door, a key in front: the only way in to the machines behind it.
  const z = c.z, r = 18, cx = c.x + 3, cy = c.y - 3, h = 32;
  let out = cylinder(ctx, { cx, cy, z, r: r + 3, h: 4, material: "stone" });
  out += cylinder(ctx, { cx, cy, z: z + 4, r, h, material: NW });
  // Courses of stone on the wall.
  const P = (a, Z) => ctx.P(cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180), Z);
  const run = (Z, a0, a1) => "M" + Array.from({ length: 13 }, (_, k) => P(a0 + ((a1 - a0) * k) / 12, Z).map((n) => n.toFixed(2)).join(" ")).join("L");
  for (let k = 1; k < 5; k++) out += line2(ctx, run(z + 4 + k * 6.4, -45, 135), "ink", 0.8, 0.35);
  for (let k = 0; k < 5; k++) for (let a = -30 + (k % 2) * 15; a < 135; a += 30) out += line2(ctx, `M${P(a, z + 4 + k * 6.4).map((n) => n.toFixed(2)).join(" ")}L${P(a, z + 4 + (k + 1) * 6.4).map((n) => n.toFixed(2)).join(" ")}`, "ink", 0.8, 0.35);
  // The crown: a wider ring, then merlons from back to front.
  out += cylinder(ctx, { cx, cy, z: z + 4 + h, r: r + 2.5, h: 4, material: NW });
  out += onFace(ctx, "top", cx, cy, z + 8 + h, dot(ctx, 0, 0, r - 2.5, `${NW}-right`, 0.9));
  const teeth = Array.from({ length: 8 }, (_, k) => { const a = ((k * 45 + 22.5) * Math.PI) / 180; return [cx + (r - 0.3) * Math.cos(a), cy + (r - 0.3) * Math.sin(a)]; }).sort((p, q) => p[0] + p[1] - q[0] - q[1]);
  for (const [u, v] of teeth) out += roundedBox(ctx, { x: u - 3, y: v - 3, z: z + 8 + h, w: 6, d: 6, h: 6, r: 0.8, material: NW, sw: 1.1 });
  // The door, on the side that faces the viewer's left.
  const dx = cx - 7, dy = cy + r - 1;
  out += slab(ctx, { y: dy, t: 2.5, material: "stone", smooth: true, pts: [[dx - 2, z + 4], [dx + 14, z + 4], [dx + 14, z + 15]].concat(ring(dx + 6, z + 15, 8, 0, 180, 12)) });
  out += slab(ctx, { y: dy + 2.5, t: 0.8, material: "charcoal", smooth: true, pts: [[dx + 0.5, z + 4], [dx + 11.5, z + 4], [dx + 11.5, z + 15]].concat(ring(dx + 6, z + 15, 5.5, 0, 180, 12)) });
  return out + key(ctx, { x: c.x - 27, y: c.y + 23, z: z + 2, len: 26, r: 6 });
}

function networkFunctionManagerProp(ctx, c) {
  // An edge box with network functions as blocks on top, joined to a radio mast: 5G and SD-WAN run on the spot.
  const z = c.z, mx = c.x + 13, my = c.y - 15;
  let out = "";
  const top = z + 40, legs = [[-8, -4], [-4, 8], [8, 4]];
  for (const [u, v] of legs) out += tube(ctx, [[mx + u, my + v, z], [mx, my, top - 4]], "metal-top", 1.6);
  for (const k of [0.3, 0.6]) out += tube(ctx, legs.concat([legs[0]]).map(([u, v]) => [mx + u * (1 - k), my + v * (1 - k), z + (top - 4 - z) * k]), "metal-top", 0.8);
  out += roundedBox(ctx, { x: mx - 3, y: my - 3, z: top - 6, w: 6, d: 6, h: 7, r: 1, material: "red" }) + sphere(ctx, { cx: mx, cy: my, cz: top + 3, r: 2, fill: "red-top" }) + waves(ctx, [mx, my, top + 5], { n: 3 });
  out += tube(ctx, [[mx, my + 6, z], [mx, c.y + 6, z], [c.x + 4, c.y + 6, z]], "orange-top", 1.6);
  const x = c.x - 27, y = c.y - 1, w = 34, d = 26, h = 11;
  out += roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", x, y + d, z + h, [0, 1, 2, 3].map((k) => box2(ctx, 4 + k * 5, 3.5, 3.8, 4, "panel-right", { rx: 0.6, sw: 0.7 })).join("") + dot(ctx, 27, 5.5, 1.2, "green-top") + dot(ctx, 30.5, 5.5, 1.2, "yellow-top"));
  return out + cube(ctx, x + 4, y + 3, z + h, 9, "blue") + cube(ctx, x + 18, y + 3, z + h, 9, "green") + cube(ctx, x + 4, y + 14, z + h, 9, NW);
}

function enclaveProp(ctx, c) {
  // High walls all round, a lock on the gate, servers and data inside: a closed space for sensitive work.
  const z = c.z, rim = 16;
  const Y = yard(ctx, { x: c.x - 27, y: c.y - 27, z, w: 54, d: 54, rim, material: NW });
  let out = Y.back;
  out += server(ctx, { x: c.x - 19, y: c.y - 19, z: z + 2, w: 19, d: 18, h: 36, bays: 4 });
  out += drum(ctx, { cx: c.x + 12, cy: c.y - 9, z: z + 2, r: 8.5, tiers: 3, th: 7 });
  out += drum(ctx, { cx: c.x - 9, cy: c.y + 12, z: z + 2, r: 8.5, tiers: 3, th: 5.5, material: "teal" });
  out += Y.front();
  // The gate in the front left wall, its padlock hanging on it.
  out += onFace(ctx, "left", c.x - 27, c.y + 27, z + 2 + rim, box2(ctx, 14, 2, 26, rim - 2, "charcoal-left", { rx: 0.8, sw: 0.9 }) + line2(ctx, `M27 2V${rim}M18 4V${rim - 1}M22.5 4V${rim - 1}M31.5 4V${rim - 1}M36 4V${rim - 1}`, "metal-top", 0.9, 0.6));
  return out + padlock(ctx, { x: c.x - 6, y: c.y + 27, z: z + 2, s: 0.8 });
}

/* ---------- services ---------- */

export const azureVirtualNetwork = reuse(awsVpc, "virtual-network", "Azure Virtual Network", "Private network in the cloud", "Mạng riêng trên cloud");
export const azureVirtualNetworkManager = reuse(awsNetworkManager, "virtual-network-manager", "Azure Virtual Network Manager", "Manage virtual networks centrally", "Quản lý tập trung các mạng ảo");
export const azureLoadBalancer = reuse(awsNlb, "load-balancer", "Azure Load Balancer", "Layer 4 load balancing", "Cân bằng tải tầng 4");
export const azureApplicationGateway = reuse(awsAlb, "application-gateway", "Azure Application Gateway", "Layer 7 web load balancing", "Cân bằng tải web tầng 7");
export const azureFrontDoor = reuse(awsCloudFront, "front-door", "Azure Front Door", "Global CDN and web entry point", "CDN và cổng vào web toàn cầu");
export const azureTrafficManager = draw("traffic-manager", "Azure Traffic Manager", "DNS-based traffic routing", "Điều phối truy cập bằng DNS", trafficManagerProp, 47, awsGreenlight);
export const azureDns = reuse(awsRoute53, "dns", "Azure DNS", "Domain name hosting", "Phân giải tên miền");
export const azureExpressRoute = reuse(awsDirectConnect, "expressroute", "Azure ExpressRoute", "Private line to Azure", "Đường truyền riêng tới Azure");
export const azureVpnGateway = reuse(awsSiteToSiteVpn, "vpn-gateway", "Azure VPN Gateway", "Encrypted site-to-site tunnels", "Kết nối VPN giữa các địa điểm");
export const azureVirtualWan = reuse(awsCloudWan, "virtual-wan", "Azure Virtual WAN", "Global branch connectivity", "Mạng diện rộng nối các chi nhánh");
export const azureRouteServer = draw("route-server", "Azure Route Server", "Exchange routes with appliances", "Trao đổi tuyến mạng tự động", routeServerProp, 45, awsRoute53);
export const azureNatGateway = reuse(awsNatGateway, "nat-gateway", "Azure NAT Gateway", "Outbound internet access", "Cho mạng riêng truy cập internet");
export const azurePrivateLink = reuse(awsPrivateLink, "private-link", "Azure Private Link", "Private access to services", "Kết nối riêng tới dịch vụ");
export const azureBastion = draw("bastion", "Azure Bastion", "Secure remote access to VMs", "Truy cập máy ảo từ xa an toàn", bastionProp, 50);
export const azureNetworkWatcher = reuse(awsCloudWatchNetworkSyntheticMonitor, "network-watcher", "Azure Network Watcher", "Network monitoring and diagnostics", "Giám sát và chẩn đoán mạng");
export const azureNetworkFunctionManager = draw("network-function-manager", "Azure Network Function Manager", "5G and SD-WAN functions on edge devices", "Chức năng mạng 5G và SD-WAN tại biên", networkFunctionManagerProp, 46, awsIotWireless);
export const azureMulticloudInterconnect = reuse(awsInterconnect, "multicloud-interconnect", "Azure Multicloud Interconnect", "Private links between clouds", "Kết nối riêng giữa các cloud");
export const azureEnclave = draw("enclave", "Azure Enclave", "Isolated environments for sensitive work", "Môi trường cách ly cho dữ liệu nhạy cảm", enclaveProp, 40, awsVpc);

/** The Networking services, in catalog order. */
export const AZURE_NETWORKING_SERVICES = Object.freeze([
  azureVirtualNetwork, azureVirtualNetworkManager, azureLoadBalancer, azureApplicationGateway, azureFrontDoor,
  azureTrafficManager, azureDns, azureExpressRoute, azureVpnGateway, azureVirtualWan, azureRouteServer,
  azureNatGateway, azurePrivateLink, azureBastion, azureNetworkWatcher, azureNetworkFunctionManager,
  azureMulticloudInterconnect, azureEnclave,
]);
