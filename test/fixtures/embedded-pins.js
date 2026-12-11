// Key pins per component, copied from section 6 of docs/superpowers/specs/2026-12-11-embedded-asset-pack-design.md.
// rows:  pin ids in physical order, one list per header or edge
// kinds: only the pins that are not `signal`
// view:  "top"   two-sided part, left side first, both sides top to bottom as in a top view
//        "front" pins listed left to right as the viewer sees them
export const EMBEDDED_PINS = {
  "arduino-uno": {
    view: "top",
    rows: [
      ["RESET", "3V3", "5V", "GND", "VIN", "A0"],
      ["SCL", "SDA", "GND2", "D13", "D12", "D11", "D10", "D9", "D2", "D1", "D0"],
    ],
    kinds: { "3V3": "power", "5V": "power", VIN: "power", GND: "ground", GND2: "ground" },
  },
  "arduino-nano": {
    view: "top",
    rows: [["D13", "3V3", "A0", "A4", "A5", "5V", "RESET", "GND", "VIN"], ["D12", "D11", "D10", "D9", "D2", "GND2", "D0", "D1"]],
    kinds: { "3V3": "power", "5V": "power", VIN: "power", GND: "ground", GND2: "ground" },
  },
  esp8266: {
    view: "top",
    rows: [["A0", "GND", "3V3", "EN", "RESET", "VIN"], ["D0", "D1", "D2", "D4", "GND2", "D5", "D6", "D7", "D8", "D9", "D10"]],
    kinds: { "3V3": "power", VIN: "power", GND: "ground", GND2: "ground" },
  },
  "raspberry-pi-pico": {
    view: "top",
    rows: [
      ["GP0", "GP1", "GND", "GP4", "GP5", "GP15"],
      ["VBUS", "VSYS", "GND2", "3V3_EN", "3V3", "GP26", "RUN", "GP19", "GP18", "GP17", "GP16"],
    ],
    kinds: { VBUS: "power", VSYS: "power", "3V3": "power", GND: "ground", GND2: "ground" },
  },
  "raspberry-pi-5": {
    view: "top",
    rows: [["3V3", "GP2", "GP3", "GP17", "GP10", "GP9", "GP11", "GND"], ["5V", "GND2", "GP14", "GP15", "GP18", "GP8", "GP21"]],
    kinds: { "3V3": "power", "5V": "power", GND: "ground", GND2: "ground" },
  },
  "stm32-blue-pill": {
    view: "top",
    rows: [["C13", "A0", "A4", "A5", "A6", "A7", "RESET", "3V3", "GND"], ["GND2", "5V", "B7", "B6", "A10", "A9"]],
    kinds: { "3V3": "power", "5V": "power", GND: "ground", GND2: "ground" },
  },
  "microcontroller-chip": {
    view: "top",
    rows: [["RESET", "PD0", "PD1", "PD2", "VCC", "GND", "PB6", "PB7"], ["PC5", "PC4", "PC0", "GND2", "AREF", "AVCC", "PB5", "PB4", "PB3", "PB2"]],
    kinds: { VCC: "power", AVCC: "power", GND: "ground", GND2: "ground" },
  },
  esp32: {
    view: "top",
    rows: [
      ["3V3", "EN", "IO34", "IO32", "IO25", "GND", "5V"],
      ["GND2", "IO23", "IO22", "TX", "RX", "IO21", "IO19", "IO18", "IO5", "IO4", "IO2"],
    ],
    kinds: { "3V3": "power", "5V": "power", GND: "ground", GND2: "ground" },
  },
  "ultrasonic-sensor": { view: "front", rows: [["Vcc", "Trig", "Echo", "GND"]], kinds: { Vcc: "power", GND: "ground" } },
  "temperature-humidity-sensor": { view: "front", rows: [["VDD", "DATA", "GND"]], kinds: { VDD: "power", GND: "ground" } },
  "motion-sensor": { view: "front", rows: [["GND", "OUT", "VCC"]], kinds: { VCC: "power", GND: "ground" } },
  "light-sensor": { rows: [["1", "2"]], kinds: { 1: "passive", 2: "passive" } },
  "gas-sensor": { rows: [["VCC", "GND", "DOUT", "AOUT"]], kinds: { VCC: "power", GND: "ground" } },
  "soil-moisture-sensor": { rows: [["GND", "VCC", "AOUT"]], kinds: { VCC: "power", GND: "ground" } },
  "accelerometer-imu": { rows: [["VCC", "GND", "SCL", "SDA", "XDA", "XCL", "AD0", "INT"]], kinds: { VCC: "power", GND: "ground" } },
  "camera-module": { rows: [["CSI"]], kinds: {} },
  led: { rows: [["Anode", "Cathode"]], kinds: { Anode: "passive", Cathode: "passive" } },
};
