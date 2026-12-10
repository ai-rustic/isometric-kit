/**
 * Azure group 19 · Web – Ứng dụng web.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { sphere } from "../../core/shapes.js";
import { server } from "../shared/props.js";
import { groundLine, waves, tube, box2, dot, line2, lines, browser, phone } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsSns } from "../aws/app-integration.js";
import { awsAmplify, awsAmplifyHosting } from "../aws/frontend-mobile.js";
import { awsIotWireless } from "../aws/iot.js";

const { draw, reuse } = declare("web");
const WEB = "aws-frontend-mobile";

function signalRServiceProp(ctx, c) {
  // A server on air: the same update reaches a web page and a phone at the same moment.
  const z = c.z, sx = c.x - 25, sy = c.y - 25;
  const d = "M-14 -14H14M-14 -14V14";
  let out = groundLine(ctx, c.x, c.y, z, d, { color: `${WEB}-left`, sw: 1.8, dash: "3 2.5" });
  out += server(ctx, { x: sx, y: sy, z, w: 20, d: 19, h: 26, bays: 3 });
  const ax = sx + 10, ay = sy + 9;
  out += tube(ctx, [[ax, ay, z + 26], [ax, ay, z + 35]], "metal-top", 1.4) + sphere(ctx, { cx: ax, cy: ay, cz: z + 36, r: 2.4, fill: `${WEB}-top` }) + waves(ctx, [ax, ay, z + 38], { n: 3, color: `${WEB}-top` });
  const bubbleMark = (u, v) => dot(ctx, u, v, 3.4, "red-top", 0.9) + line2(ctx, `M${u} ${v - 1.6}v1.8M${u} ${v + 1.6}v0.1`, "paperwhite-top", 1.2);
  out += browser(ctx, { x: c.x - 1, y: c.y - 8, z, w: 28, h: 23, draw: (W) => lines(ctx, 4, 9.5, 12, 3, { gap: 4 }) + bubbleMark(W - 6, 10) });
  return out + phone(ctx, { x: c.x - 20, y: c.y + 17, z, w: 16, h: 28, screen: (W, H) => box2(ctx, 0, 0, W, 4, `${WEB}-top`, { rx: 0.6 }) + lines(ctx, 2, 14, W - 4, 2, { gap: 3 }) + bubbleMark(W / 2, 9) });
}

/* ---------- services ---------- */

export const azureAppService = reuse(awsAmplify, "app-service", "Azure App Service", "Managed hosting for web apps", "Chạy ứng dụng web có quản lý");
export const azureStaticWebApps = reuse(awsAmplifyHosting, "static-web-apps", "Static Web Apps", "Hosting for static sites", "Hosting cho web tĩnh");
export const azureSignalRService = draw("signalr-service", "Azure SignalR Service", "Real-time updates to web apps", "Cập nhật web theo thời gian thực", signalRServiceProp, 45, awsIotWireless);
export const azureWebPubSub = reuse(awsSns, "web-pubsub", "Azure Web PubSub", "Publish and subscribe over WebSocket", "Phát và nhận tin qua WebSocket");

/** The Web services, in catalog order. */
export const AZURE_WEB_SERVICES = Object.freeze([
  azureAppService, azureStaticWebApps, azureSignalRService, azureWebPubSub,
]);
