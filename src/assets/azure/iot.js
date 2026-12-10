/**
 * Azure group 11 · Internet of Things – IoT.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, sphere, onFace } from "../../core/shapes.js";
import { container } from "../shared/props.js";
import { tick, waves, tube, box2, dot, line2 } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsFreeRtos, awsIotCore, awsIotGreengrass, awsIotSiteWise, awsIotTwinMaker } from "../aws/iot.js";

const { draw, reuse } = declare("iot");
const IOT = "aws-iot";

function iotEdgeProp(ctx, c) {
  // A device on site with cloud modules plugged into its top, an antenna for the link: work done where the data is made.
  const z = c.z, x = c.x - 24, y = c.y - 18, w = 48, d = 36, h = 15;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 3, material: "charcoal" });
  out += onFace(ctx, "left", x, y + d, z + h, box2(ctx, 5, 4, 20, 7, "panel-right", { rx: 1, sw: 0.8 }) + [0, 1, 2, 3].map((k) => line2(ctx, `M${8 + k * 4.6} 5.8v3.4`, "metal-top", 1.4, 0.8)).join("") + dot(ctx, 33, 7.5, 1.8, "green-top") + dot(ctx, 40, 7.5, 1.8, `${IOT}-top`));
  const ax = x + w - 6, ay = y + 6;
  out += tube(ctx, [[ax, ay, z + h], [ax, ay, z + h + 15]], "metal-top", 1.4) + sphere(ctx, { cx: ax, cy: ay, cz: z + h + 16, r: 2.2, fill: `${IOT}-top` }) + waves(ctx, [ax, ay, z + h + 18], { n: 3 });
  // The module bay: two modules in place, one slot still open.
  out += onFace(ctx, "top", x, y, z + h, box2(ctx, 4, 8, 36, 20, "panel-left", { rx: 1.5, sw: 0.9 }) + `<rect x="29" y="12" width="9" height="12" rx="1" ${ctx.paint({ stroke: "metal-top", sw: 1, dash: "2 1.6" })}/>`);
  return out + container(ctx, { x: x + 6, y: y + 11, z: z + h, w: 10, d: 14, h: 11, material: "blue" }) + container(ctx, { x: x + 17.5, y: y + 11, z: z + h, w: 10, d: 14, h: 11, material: "green" });
}

function windowsIotProp(ctx, c) {
  // A self-service terminal with a touch screen of tiles and an antenna: one device, one job, always on.
  const z = c.z, x = c.x - 15, y = c.y - 6, w = 32, h = 29;
  let out = roundedBox(ctx, { x: c.x - 12, y: c.y - 14, z, w: 26, d: 26, h: 3, r: 3, material: "charcoal" });
  out += roundedBox(ctx, { x: c.x - 4, y: c.y - 9, z: z + 3, w: 10, d: 8, h: 12, r: 1.5, material: "metal" });
  const ax = x + w - 4;
  out += tube(ctx, [[ax, y + 2, z + 14 + h], [ax, y + 2, z + 14 + h + 6]], "charcoal-top", 1.2);
  out += roundedBox(ctx, { x, y, z: z + 13, w, d: 5, h, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", x, y + 5, z + 13 + h, box2(ctx, 2.5, 2.5, w - 5, h - 5, "blue-top", { rx: 1, sw: 0.8 }) +
    box2(ctx, 5, 5, 13, 8, "paperwhite-top", { sw: 0.8 }) + box2(ctx, 20, 5, 7, 8, "yellow-top", { sw: 0.8 }) + box2(ctx, 5, 15, 7, 8, "green-top", { sw: 0.8 }) + box2(ctx, 14, 15, 13, 8, `${IOT}-top`, { sw: 0.8 }) +
    line2(ctx, "M7 8h9M7 10.5h6", "ink", 0.9, 0.5) + tick(ctx, 20.5, 19, 1, "paperwhite-top", 1.6));
  return out + sphere(ctx, { cx: ax, cy: y + 2, cz: z + 21 + h, r: 2, fill: `${IOT}-top` }) + waves(ctx, [ax, y + 2, z + 23 + h], { n: 2 });
}

/* ---------- services ---------- */

export const azureIotHub = reuse(awsIotCore, "iot-hub", "Azure IoT Hub", "Connect and manage IoT devices", "Kết nối và quản lý thiết bị IoT");
export const azureIotEdge = draw("iot-edge", "Azure IoT Edge", "Run cloud workloads on devices", "Xử lý tại thiết bị biên", iotEdgeProp, 43, awsIotGreengrass);
export const azureIotOperations = reuse(awsIotSiteWise, "iot-operations", "Azure IoT Operations", "Industrial data at the edge", "Dữ liệu công nghiệp tại biên");
export const azureDigitalTwins = reuse(awsIotTwinMaker, "digital-twins", "Azure Digital Twins", "Digital models of real places", "Bản sao số của môi trường thật");
export const azureWindowsIot = draw("windows-iot", "Windows for IoT", "Windows for smart devices", "Windows cho thiết bị thông minh", windowsIotProp, 45, awsFreeRtos);

/** The Internet of Things services, in catalog order. */
export const AZURE_IOT_SERVICES = Object.freeze([
  azureIotHub, azureIotEdge, azureIotOperations, azureDigitalTwins, azureWindowsIot,
]);
