// Key pins per component, copied from section 6 of docs/superpowers/specs/2026-12-11-embedded-asset-pack-design.md.
// rows:  pin ids in physical order, one list per header or edge
// kinds: only the pins that are not `signal`
// view:  "top"   two-sided part, left side first, both sides top to bottom as in a top view
//        "front" pins listed left to right as the viewer sees them
// facing: one pin of each side that lie across from each other, read in a photo or drawing of the part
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
    facing: ["C13", "GND2"],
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
  "servo-motor": { rows: [["PWM", "VCC", "GND"]], kinds: { VCC: "power", GND: "ground" } },
  "dc-motor": { rows: [["M+", "M-"]], kinds: { "M+": "passive", "M-": "passive" } },
  "stepper-motor": { rows: [["A+", "A-", "B+", "B-"]], kinds: { "A+": "passive", "A-": "passive", "B+": "passive", "B-": "passive" } },
  "motor-driver": {
    rows: [["OUT1", "OUT2"], ["12V", "GND", "5V"], ["ENA", "IN1", "IN2", "IN3", "IN4", "ENB"], ["OUT3", "OUT4"]],
    kinds: { "12V": "power", "5V": "power", GND: "ground", OUT1: "passive", OUT2: "passive", OUT3: "passive", OUT4: "passive" },
  },
  "relay-module": { facing: ["VCC", "NO"], rows: [["VCC", "GND", "IN"], ["NO", "COM", "NC"]], kinds: { VCC: "power", GND: "ground", NO: "passive", COM: "passive", NC: "passive" } },
  "water-pump": { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  led: { rows: [["Anode", "Cathode"]], kinds: { Anode: "passive", Cathode: "passive" } },
  "led-strip": { rows: [["5V", "DIN", "GND"]], kinds: { "5V": "power", GND: "ground" } },
  "oled-display": { view: "front", rows: [["GND", "VCC", "SCL", "SDA"]], kinds: { VCC: "power", GND: "ground" } },
  "lcd-display": {
    view: "front",
    rows: [["VSS", "VDD", "V0", "RS", "R/W", "E", "DB0", "DB1", "DB2", "DB3", "DB4", "DB5", "DB6", "DB7", "LED+", "LED-"]],
    kinds: { VSS: "ground", VDD: "power", "LED+": "power", "LED-": "ground" },
  },
  "push-button": { rows: [["1", "2"], ["3", "4"]], kinds: { 1: "passive", 2: "passive", 3: "passive", 4: "passive" } },
  potentiometer: { view: "front", rows: [["1", "2", "3"]], kinds: { 1: "passive", 2: "passive", 3: "passive" } },
  keypad: { view: "front", rows: [["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"]], kinds: {} },
  buzzer: { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  "wifi-bluetooth-module": {
    view: "top",
    rows: [["GND", "3V3", "EN"], ["GND2", "IO22", "TXD0", "RXD0", "IO21", "IO0"]],
    kinds: { "3V3": "power", GND: "ground", GND2: "ground" },
  },
  "lora-module": {
    view: "top",
    rows: [["GND", "MISO", "MOSI", "SCK", "NSS", "RESET", "DIO5", "GND2"], ["DIO2", "DIO1", "DIO0", "3V3", "DIO4", "DIO3", "GND3", "ANT"]],
    kinds: { "3V3": "power", GND: "ground", GND2: "ground", GND3: "ground" },
  },
  // Raspberry Pi header positions 7 and 31, then 2, 6, 8 and 10.
  "cellular-4g-module": { view: "top", rows: [["FLIGHTMODE", "PWR"], ["5V", "GND", "RXD", "TXD"]], kinds: { "5V": "power", GND: "ground" } },
  "gps-module": { rows: [["VCC", "RX", "TX", "GND"]], kinds: { VCC: "power", GND: "ground" } },
  "rfid-reader": { rows: [["SDA", "SCK", "MOSI", "MISO", "IRQ", "GND", "RST", "3V3"]], kinds: { "3V3": "power", GND: "ground" } },
  "rs485-can-transceiver": { view: "top", rows: [["R", "RE", "DE", "D"], ["VCC", "B", "A", "GND"]], kinds: { VCC: "power", GND: "ground" } },
  "li-ion-battery": { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  "aa-battery-holder": { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  "charger-module": {
    facing: ["IN+", "OUT+"],
    rows: [["IN+", "IN-"], ["OUT+", "B+", "B-", "OUT-"]],
    kinds: { "IN+": "power", "IN-": "ground", "OUT+": "power", "B+": "power", "B-": "ground", "OUT-": "ground" },
  },
  "buck-converter": { facing: ["IN+", "OUT+"], rows: [["IN+", "IN-"], ["OUT+", "OUT-"]], kinds: { "IN+": "power", "IN-": "ground", "OUT+": "power", "OUT-": "ground" } },
  "power-adapter": { rows: [["+"], ["-"]], kinds: { "+": "power", "-": "ground" } },
  "solar-panel": { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  breadboard: { rows: [], kinds: {} },
  resistor: { rows: [["1", "2"]], kinds: { 1: "passive", 2: "passive" } },
  capacitor: { rows: [["+", "-"]], kinds: { "+": "passive", "-": "passive" } },
  diode: { rows: [["Anode", "Cathode"]], kinds: { Anode: "passive", Cathode: "passive" } },
  transistor: { view: "front", rows: [["C", "B", "E"]], kinds: { C: "passive", B: "passive", E: "passive" } },
  "crystal-oscillator": { rows: [["1", "2"]], kinds: { 1: "passive", 2: "passive" } },
  mosfet: { view: "front", rows: [["G", "D", "S"]], kinds: { G: "passive", D: "passive", S: "passive" } },
  "esp32-cam": {
    view: "top",
    facing: ["5V", "3V3"],
    rows: [
      ["5V", "GND", "IO12", "IO13", "IO15", "IO14", "IO2", "IO4"],
      ["3V3", "IO16", "IO0", "GND2", "VCC", "U0R", "U0T", "GND3"],
    ],
    kinds: { "5V": "power", "3V3": "power", VCC: "power", GND: "ground", GND2: "ground", GND3: "ground" },
  },
  "bme280-sensor": { view: "front", rows: [["VCC", "GND", "SCL", "SDA"]], kinds: { VCC: "power", GND: "ground" } },
  "current-sensor": {
    rows: [["VCC", "GND", "SCL", "SDA"], ["VIN+", "VIN-"]],
    kinds: { VCC: "power", GND: "ground", "VIN+": "passive", "VIN-": "passive" },
  },
  "microphone-module": { view: "front", rows: [["VDD", "GND", "SD", "WS", "SCK", "L/R"]], kinds: { VDD: "power", GND: "ground" } },
  "stepper-driver": {
    view: "top",
    facing: ["EN", "VMOT"],
    rows: [
      ["EN", "MS1", "RESET", "SLEEP", "STEP", "DIR"],
      ["VMOT", "GND", "2B", "2A", "1A", "1B", "VDD", "GND2"],
    ],
    kinds: { VMOT: "power", VDD: "power", GND: "ground", GND2: "ground", "2B": "passive", "2A": "passive", "1A": "passive", "1B": "passive" },
  },
  "solenoid-lock": { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  "cooling-fan": { rows: [["+", "-"]], kinds: { "+": "power", "-": "ground" } },
  "tft-display": { view: "front", rows: [["VCC", "GND", "CS", "RESET", "DC", "MOSI", "SCK", "LED"]], kinds: { VCC: "power", GND: "ground" } },
  "rotary-encoder": { view: "front", rows: [["CLK", "DT", "SW", "+", "GND"]], kinds: { "+": "power", GND: "ground" } },
  "ethernet-module": { view: "front", rows: [["3V3", "GND", "MOSI", "MISO", "SCK", "SCS", "RST", "INT"]], kinds: { "3V3": "power", GND: "ground" } },
  "can-bus-module": {
    rows: [["INT", "SCK", "SI", "SO", "CS", "GND", "VCC"], ["CANH", "CANL"]],
    kinds: { VCC: "power", GND: "ground" },
  },
  "boost-converter": {
    facing: ["IN+", "OUT+"],
    rows: [["IN+", "IN-"], ["OUT+", "OUT-"]],
    kinds: { "IN+": "power", "IN-": "ground", "OUT+": "power", "OUT-": "ground" },
  },
  "lipo-battery": { rows: [["+"], ["-"]], kinds: { "+": "power", "-": "ground" } },
  "microsd-module": { view: "front", rows: [["CS", "SCK", "MOSI", "MISO", "VCC", "GND"]], kinds: { VCC: "power", GND: "ground" } },
  "rtc-module": { view: "front", rows: [["32K", "SQW", "SCL", "SDA", "VCC", "GND"]], kinds: { VCC: "power", GND: "ground" } },
  "level-shifter": {
    view: "top",
    facing: ["HV1", "LV1"],
    rows: [
      ["HV1", "HV2", "HV", "GND", "HV3", "HV4"],
      ["LV1", "LV2", "LV", "GND2", "LV3", "LV4"],
    ],
    kinds: { HV: "power", LV: "power", GND: "ground", GND2: "ground" },
  },
  "usb-ttl-adapter": { view: "front", rows: [["DTR", "RX", "TX", "VCC", "CTS", "GND"]], kinds: { VCC: "power", GND: "ground" } },
};
