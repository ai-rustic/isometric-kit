// Key pins per component, copied from section 6 of docs/superpowers/specs/2026-12-11-embedded-asset-pack-design.md.
// rows:  pin ids in physical order, one list per header or edge
// kinds: only the pins that are not `signal`
// view:  "top"   two-sided part, left side first, both sides top to bottom as in a top view
//        "front" pins listed left to right as the viewer sees them
export const EMBEDDED_PINS = {
  esp32: {
    view: "top",
    rows: [
      ["3V3", "EN", "IO34", "IO32", "IO25", "GND", "5V"],
      ["GND2", "IO23", "IO22", "TX", "RX", "IO21", "IO19", "IO18", "IO5", "IO4", "IO2"],
    ],
    kinds: { "3V3": "power", "5V": "power", GND: "ground", GND2: "ground" },
  },
  "ultrasonic-sensor": { view: "front", rows: [["Vcc", "Trig", "Echo", "GND"]], kinds: { Vcc: "power", GND: "ground" } },
  led: { rows: [["Anode", "Cathode"]], kinds: { Anode: "passive", Cathode: "passive" } },
};
