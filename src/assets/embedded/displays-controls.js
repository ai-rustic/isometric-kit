/**
 * Embedded group 4 · Displays & Controls.
 *
 * Small parts are drawn as one enlarged object that stands on its leads, so
 * the scale between components is not realistic. Props draw around c = the
 * centre of the footprint on the ground and stay inside ±28.
 */

import { cylinder } from "../../core/shapes.js";
import { contacts, row } from "../shared/pins.js";
import { componentsOf } from "./kit.js";
import { dome, lead } from "./parts.js";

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
  const z = c.z, rim = z + 23, r = 12, base = rim + 3;
  let out = "";
  for (const p of LED.pins) out += lead(ctx, [[c.x + p.at[0], c.y, z + p.at[2]], [c.x + p.at[0], c.y, rim]], 2.4);
  out += LED.draw(ctx, c);
  out += cylinder(ctx, { cx: c.x, cy: c.y, z: rim, r: r + 2, h: 3, material: "red" });
  // The lens shows the two posts inside and the cup that holds the light-giving chip.
  return out + dome(ctx, {
    cx: c.x, cy: c.y, z: base, r, wall: 8, material: "red",
    inside: ({ x, y0, y1, R }) =>
      `<path d="M${f2(x - 4)} ${f2(y0)}V${f2(y1 + 3)}M${f2(x + 4)} ${f2(y0)}V${f2(y1 + 1)}M${f2(x)} ${f2(y1 - 1)}H${f2(x + 8)}L${f2(x + 6)} ${f2(y1 + 3)}H${f2(x + 2)}Z" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.35 })}/>` +
      `<path d="M${f2(x - R * 0.66)} ${f2(y1 + 2)}V${f2(y1 - 1)}A${f2(R * 0.7)} ${f2(R * 0.7)} 0 0 1 ${f2(x - R * 0.2)} ${f2(y1 - R * 0.66)}" ${ctx.paint({ stroke: "#ffffff", sw: 2, opacity: 0.7 })}/>`,
  });
}

/* ---------- components ---------- */

export const embeddedLed = component({
  id: "led", name: "LED", desc: "Light-emitting diode", part: "5 mm round LED (Kingbright WP7113)",
  keywords: ["led", "5mm", "diode", "light", "indicator"],
  pins: LED.pins, prop: ledProp, propH: 48,
});

/** The Displays & Controls components, in catalog order. */
export const EMBEDDED_DISPLAYS_CONTROLS_COMPONENTS = Object.freeze([embeddedLed]);
