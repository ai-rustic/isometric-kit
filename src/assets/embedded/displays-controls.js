/**
 * Embedded group 4 · Displays & Controls.
 *
 * Small parts are drawn as one enlarged object that stands on its leads, so
 * the scale between components is not realistic. Props draw around c = the
 * centre of the footprint on the ground and stay inside ±28.
 */

import { cylinder, sphereRadius } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { componentsOf } from "./kit.js";
import { lead } from "./parts.js";

const component = componentsOf("displays-controls");
const f2 = (n) => n.toFixed(2);

/* ---------- pin layouts ---------- */

// 5 mm LED: the short leg is the cathode.
const LED = contacts([
  row({ ids: ["Anode", "Cathode"], from: [6, 0, 0], step: [-12, 0, 4], kind: "passive", look: "round", size: 1.45 }),
]);

/* ---------- props ---------- */

function ledProp(ctx, c) {
  // A big red LED on its two legs, the long one touching the ground: light from a small current.
  const z = c.z, rim = z + 23, r = 12, base = rim + 3, mid = base + 8, R = sphereRadius(r);
  let out = "";
  for (const p of LED.pins) out += lead(ctx, [[c.x + p.at[0], c.y, z + p.at[2]], [c.x + p.at[0], c.y, rim]], 2.4);
  out += LED.draw(ctx, c);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: rim, r: r + 2, h: 3, material: "red" });
  // The lens: a round wall that closes in a dome, so one outline runs over both.
  const [bx, by] = ctx.P(c.x, c.y, base), [, my] = ctx.P(c.x, c.y, mid);
  const lens = `M${f2(bx - R)} ${f2(by)}A${f2(R)} ${f2(R * 0.5774)} 0 0 0 ${f2(bx + R)} ${f2(by)}V${f2(my)}A${f2(R)} ${f2(R)} 0 0 0 ${f2(bx - R)} ${f2(my)}Z`;
  const shade = `M${f2(bx + R * 0.35)} ${f2(by + R * 0.54)}A${f2(R)} ${f2(R * 0.5774)} 0 0 0 ${f2(bx + R)} ${f2(by)}V${f2(my)}A${f2(R)} ${f2(R)} 0 0 0 ${f2(bx + R * 0.35)} ${f2(my - R * 0.94)}Q${f2(bx + R * 0.72)} ${f2(my)} ${f2(bx + R * 0.35)} ${f2(by + R * 0.54)}Z`;
  out += `<path d="${lens}" ${ctx.paint({ fill: "red-top" })}/><path d="${shade}" ${ctx.paint({ fill: "red-right" })}/>`;
  // Inside: the two posts and the cup that holds the light-giving chip.
  out += `<path d="M${f2(bx - 4)} ${f2(by)}V${f2(my + 3)}M${f2(bx + 4)} ${f2(by)}V${f2(my + 1)}M${f2(bx)} ${f2(my - 1)}H${f2(bx + 8)}L${f2(bx + 6)} ${f2(my + 3)}H${f2(bx + 2)}Z" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.35 })}/>`;
  out += `<path d="${lens}" ${ctx.paint({ stroke: "ink" })}/>`;
  return out + `<path d="M${f2(bx - R * 0.66)} ${f2(my + 2)}V${f2(my - 1)}A${f2(R * 0.7)} ${f2(R * 0.7)} 0 0 1 ${f2(bx - R * 0.2)} ${f2(my - R * 0.66)}" ${ctx.paint({ stroke: "#ffffff", sw: 2, opacity: 0.7 })}/>`;
}

/* ---------- components ---------- */

export const embeddedLed = component({
  id: "led", name: "LED", desc: "Light-emitting diode", part: "5 mm round LED (Kingbright WP7113)",
  keywords: ["led", "5mm", "diode", "light", "indicator"],
  pins: LED.pins, prop: ledProp, propH: 48,
});

/** The Displays & Controls components, in catalog order. */
export const EMBEDDED_DISPLAYS_CONTROLS_COMPONENTS = Object.freeze([embeddedLed]);
