/**
 * Embedded group 2 · Sensors.
 *
 * Sensors are named by what they measure; `part` is the common module their
 * pins follow. Props draw around c = the centre of the footprint on the ground
 * and stay inside ±28.
 */

import { roundedBox, onFace } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { circle, dot, line2, panel } from "../shared/parts.js";
import { slab } from "../shared/props.js";
import { componentsOf } from "./kit.js";
import { lead } from "./parts.js";

const component = componentsOf("sensors");

/* ---------- pin layouts ---------- */

// HC-SR04, seen from the side of its two transducers.
const ULTRASONIC = contacts([
  row({ ids: ["Vcc", "Trig", "Echo", "GND"], from: [-7.5, 15, 3], step: [5, 0, 0], kinds: { Vcc: "power", GND: "ground" }, look: "left", size: 1.1 }),
]);

/* ---------- props ---------- */

function ultrasonicProp(ctx, c) {
  // An upright board with two round transducers, like a pair of eyes: one sends a sound, the other hears it come back.
  const z = c.z, y = c.y - 8, f = y + 2.4, R = 9, ez = z + 18;
  let out = panel(ctx, {
    x: c.x - 27, y, z: z + 1, w: 54, h: 28, t: 2.4, material: "blue",
    draw: (w, h) => [[3, 3], [w - 3, 3], [3, h - 3], [w - 3, h - 3]].map(([u, v]) => dot(ctx, u, v, 1.3, "paperwhite-top", 0.6)).join(""),
  });
  // The timing crystal between the eyes.
  out += roundedBox(ctx, { x: c.x - 3.2, y: f, z: z + 22, w: 6.4, d: 2, h: 3.4, r: 1, material: "metal" });
  // The right-angle pin header at the bottom edge.
  out += roundedBox(ctx, { x: c.x - 10, y: f, z: z + 1.4, w: 20, d: 3, h: 3.4, r: 0.4, material: "charcoal" });
  for (const p of ULTRASONIC.pins) out += lead(ctx, [[c.x + p.at[0], f + 3, z + 3], [c.x + p.at[0], c.y + p.at[1], z + 3]], 1.4);
  out += ULTRASONIC.draw(ctx, c);
  for (const ox of [c.x - 14.5, c.x + 14.5]) {
    out += slab(ctx, { y: f, t: 11, material: "metal", pts: circle(ox, ez, R, 36), smooth: true });
    const mesh = [-4, 0, 4].map((k) => { const l = Math.sqrt(R * R * 0.5 - k * k); return `M${R + k} ${(R - l).toFixed(2)}v${(2 * l).toFixed(2)}M${(R - l).toFixed(2)} ${R + k}h${(2 * l).toFixed(2)}`; }).join("");
    out += onFace(ctx, "left", ox - R, f + 11, ez + R, dot(ctx, R, R, R * 0.76, "charcoal-top", 0.9) + line2(ctx, mesh, "metal-top", 0.7, 0.6));
  }
  return out;
}

/* ---------- components ---------- */

export const embeddedUltrasonicSensor = component({
  id: "ultrasonic-sensor", name: "Ultrasonic Sensor", desc: "Measures distance with sound", part: "HC-SR04",
  keywords: ["hc-sr04", "distance", "sonar", "range"],
  pins: ULTRASONIC.pins, prop: ultrasonicProp, propH: 30,
});

/** The Sensors components, in catalog order. */
export const EMBEDDED_SENSORS_COMPONENTS = Object.freeze([embeddedUltrasonicSensor]);
