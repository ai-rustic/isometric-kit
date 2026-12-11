# Embedded asset pack — design

> Issue: COMP-965 · Date: 2026-12-11 · Status: approved and built

## 1. Goal

Add an **Embedded** pack of 48 isometric components (boards, sensors, actuators, displays, radios, power, basic parts) to `@ai-rustic/isometric-kit`. The pack is for system illustrations such as *sensor → microcontroller → Wi-Fi → cloud*, in one scene with the existing AWS, Azure and Google Cloud drawings. It is the first pack outside the cloud domain.

Success means:

- 48 components, each recognisable without a label, in the existing visual style.
- Every component lists its key pins. A user can end an existing `arrow()` exactly on a pin.
- Pin data and drawn pins cannot drift apart without a failing test.
- All existing drawings and public exports stay as they are.

### Decisions already made by the project owner

1. System illustration comes first. Components carry pin positions. After seeing the samples, the owner added a jumper wire that links two pins (2026-12-11, §4.6).
2. Boards follow real models. Other components are named by function and carry common part numbers as search keywords.
3. Everything in the repository for this work is in English.

### Out of scope

Automatic wire routing, circuit simulation, checks for correct wiring, npm publishing, and translation of the Vietnamese fields in the existing cloud packs (they are public data).

## 2. What exists today

| Fact | Consequence |
|---|---|
| `serviceKit()` and `servicePack()` in `src/assets/shared/service-kit.js` declare all three cloud packs. | Embedded extends them. There is no second mechanism. |
| A kit with `sources: true` requires `descEn` beside `desc`. AWS uses `desc` in Vietnamese. | Embedded does not use `sources`. Its `desc` is English and is its only description. |
| Attribute and item kind contain the word `service` (`data-gcp-service`, `gcp-service`). | The noun must become configurable. |
| Each prop fits a 56 × 56 footprint. Existing heights run from 4 to 62, median 35. | Embedded keeps the footprint and limits height to 50. |
| `arrow()` accepts any two world points. Its default layer is `ground`, drawn **below** solids, and its default `gap` is 14 px. | Pin arrows use `layer: "overlay"` and a small `gap`. `arrow()` itself does not change. |
| The fingerprint test covers the General, AWS and Azure drawings, not Google Cloud. | Google Cloud fingerprints are recorded before any shared code changes. |
| The showcase adds the keyword `cloud` and the text "service illustrations" to every kit-based pack. | Both become parameters. |

## 3. Approaches considered for pin data

| Approach | Good | Bad |
|---|---|---|
| A. A hand-written coordinate table beside each drawing | Simple to start | Two sources of truth; they drift when a drawing is adjusted |
| B. Draw first, then read pin positions back from the SVG | Always matches the picture | Positions are screen values, need a render, and are not usable while a scene is being composed |
| **C. One layout per component, used by both the drawing and the data** | One source of truth, plain data, testable | Each drawing must use the shared contact helper |

**Choice: C.**

## 4. Pin data

### 4.1 Shape

```js
/** @typedef {"power" | "ground" | "signal" | "passive"} PinKind */
/** @typedef {Readonly<{ id: string, kind: PinKind, at: readonly [number, number, number], under?: true }>} Pin */
```

- `id` is the label printed on the part or used in its source document, and is unique inside the component. A second contact with the same label gets a number: `GND`, `GND2`. Spelling is normalised only for `3V3`, `5V`, `GND` and `RESET`.
- `at` is the contact point in world units, relative to the centre of the footprint at ground level. It is plain data, available as `embeddedEsp32.meta.pins`.
- `kind` has four values:

| Kind | Meaning | Examples |
|---|---|---|
| `power` | A supply rail, input or output | `3V3`, `VIN`, battery `+` |
| `ground` | The return of a supply | `GND`, battery `-` |
| `signal` | Carries data, a clock, control or a measured value | `GP0`, `SDA`, `RESET`, `ANT` |
| `passive` | A terminal with no fixed supply or data role | resistor leads, motor leads, relay contacts |

Splitting `signal` into digital, analog, PWM or I²C is rejected: most controller pins can do several of these, so one value would be wrong.

### 4.2 Reading a pin in a scene

Positioned items carry their pins, and one new function returns the world position:

```js
import { toSVG, wire, cloud, embeddedUltrasonicSensor, embeddedEsp32, pinAt } from "@ai-rustic/isometric-kit";

const sensor = embeddedUltrasonicSensor({ x: 0, y: 0 });
const board = embeddedEsp32({ x: 130, y: 0 });

toSVG([
  sensor,
  board,
  cloud({ x: 260, y: 0 }),
  wire({ from: pinAt(sensor, "Echo"), to: pinAt(board, "IO18") }),
]);
```

`pinAt(item, id)` returns `[x, y, z]`: the footprint centre from `item.box`, plus `at`. An unknown id throws an error that lists the valid ids. An item without pins throws a clear error. The function lives in `src/assets/shared/pins.js`, because it does not depend on electronics, and is exported from the Embedded entry point and the package root.

The result is the position at rest. If a step scene moves an item with `track`, the caller adds that displacement.

### 4.3 Which pins are key pins

1. **Up to 16 contacts:** every contact that has a function. "Not connected" contacts are left out. One exception: the camera ribbon is a single connector, so it counts as one pin.
2. **More than 16 contacts** (eight controllers, the radio module with 38 pads, and the 4G board): each supply rail once, one ground per header, reset or enable, the default serial, I²C and SPI signals where the source names them, and a few general or analog pins.

The drawing still shows every contact of the header in real count and order. Only the data is reduced. Section 6 lists the exact set.

### 4.4 One source of truth

A component declares its contacts once:

```js
const ECHO = contacts([
  row({ ids: ["Vcc", "Trig", "Echo", "GND"], from: [-9, 0, 0], step: [6, 0, 0], kinds: { Vcc: "power", GND: "ground" } }),
]);
```

(The numbers are illustrative.) `row()` places contacts at equal steps and gives `signal` to ids that `kinds` does not name. In a long header, `null` stands for a contact that is drawn but has no data. `contacts()` returns `{ pins, draw(ctx, c) }`:

- `pins` goes into the component's definition.
- `draw` paints a metal contact at every position. A key pin is wrapped in `<g data-pin="Echo">`.

The contact is drawn symmetrically around its point. Its centre on screen is therefore the pin position, so a test can compare the two. A prop never paints a key contact by hand. It draws contacts right after the surface that carries them, before taller parts, so that a hidden pin is really hidden and the check can find it.

### 4.5 Visibility and orientation rules

- Boards with two pin rows stand on those rows: the pins run straight down to the ground (owner's choice, 2026-12-11). A link connects at the lower end of a pin, as on every other part with legs. The soldered pads on top are drawn but carry no data.
- The board hides the lower ends of part of its far row. Those pins carry `under: true`. A wire to them uses `layer: "ground"`, so it runs below the board and not across it.
- Every other key pin lies on a surface the viewer can see (top, left or right), and no part of the same component covers it. Parts with a pin header or legs on their lower edge stand on them: the legs run straight down and their ends stay visible on the ground (owner's choice, 2026-12-11).
- A top-view pinout maps directly to the top face: source right = `+x`, source down = `+y`. No mirroring. A front view maps to the `+y` face with source right = `+x`.
- Header pitch is at least 1.9 world units, which keeps neighbouring contacts separate. This is the pitch of an Arduino Uno scaled to the footprint.

### 4.6 Two kinds of link

| Link | Look | Meaning |
|---|---|---|
| `arrow()` | Dashed line with a head | Data or control flows this way |
| `wire()` | Solid coloured cable with a dark plug on each end | These two pins are connected |

`wire({ from, to, ends = "female-female", lift = 12, tone = "red", layer = "overlay", steps, id, attrs })` is a General asset beside `arrow()`, because it links any two world points. Both ends sit exactly on their point. `ends` follows the three jumper wires sold for prototyping (owner's choice, 2026-12-11), in the order `from`, `to`:

| `ends` | Look | Typical use |
|---|---|---|
| `male-female` (or `female-male`) | Golden pin on one end, socket on the other | Board pin to breadboard |
| `male-male` | Golden pin on both ends | Breadboard to breadboard, or to a header socket |
| `female-female` | Socket on both ends | Pin of one part to pin of another |

`tone` is a colour family, as in `pill()`. A negative `lift` lets the wire hang, which helps it to reach a low pin without crossing the part. The wire does not choose its own route and does not check whether a connection is electrically correct.

## 5. Components

Files follow the cloud packs: `src/assets/embedded/<group>.js`. Factory names start with `embedded` and catalog names are `embedded-<group>-<id>`.

Groups reuse existing group colours, so no CSS token is added or changed.

| No | Key | Name | Material | Count |
|---|---|---|---|---|
| 1 | `boards` | Boards & Microcontrollers | `aws-healthcare` | 8 |
| 2 | `sensors` | Sensors | `aws-storage` | 8 |
| 3 | `actuators` | Actuators | `aws-compute` | 6 |
| 4 | `displays-controls` | Displays & Controls | `aws-databases` | 8 |
| 5 | `connectivity` | Connectivity | `aws-iot` | 6 |
| 6 | `power` | Power | `aws-quantum` | 6 |
| 7 | `basic-components` | Basic Components | `aws-management` | 6 |

**Reuse.** No existing drawing has the same role as any of the 48 components, so none is reused whole. "Adapt" means an existing building block supplies a main shape. "New" means the main shape is new; it still uses the core solids. Light bulbs, cameras and solar panels inside cloud drawings are small details of larger scenes, so they serve only as references unless listed here.

| Group | Component (`id`) | Recognised by | Drawing |
|---|---|---|---|
| boards | Arduino Uno (`arduino-uno`) | Teal board, notched edge, metal USB box, black power jack, long DIP chip, two side headers | New |
| boards | Arduino Nano (`arduino-nano`) | Narrow teal board, small USB, diamond-turned square chip, two full-length rows | New |
| boards | ESP32 (`esp32`) | Dark narrow board, metal radio can with antenna trace, two 19-pin rows, micro-USB, two buttons | New |
| boards | ESP8266 (`esp8266`) | Wider blue board with chamfered corners, small radio board on top, two 15-pin rows | New |
| boards | Raspberry Pi Pico (`raspberry-pi-pico`) | Green board with castellated edges, centred black chip, white button, three debug pads | New |
| boards | Raspberry Pi 5 (`raspberry-pi-5`) | Green board, 40-pin header, stacked USB and Ethernet boxes, large metal processor | New |
| boards | STM32 Blue Pill (`stm32-blue-pill`) | Blue narrow board, diamond-turned chip, two yellow boot jumpers, 4-pin debug header at one end | New |
| boards | Microcontroller Chip (`microcontroller-chip`) | A single large 28-leg DIP package with a notch | New |
| sensors | Temperature & Humidity Sensor (`temperature-humidity-sensor`) | White upright case with a grid of slots, four legs | Adapt: `panel` |
| sensors | Ultrasonic Sensor (`ultrasonic-sensor`) | Upright blue board with two silver "eyes" | Adapt: `panel` |
| sensors | Motion Sensor (PIR) (`motion-sensor`) | White faceted dome on a green board | New |
| sensors | Light Sensor (`light-sensor`) | Round disc with a zigzag track, two leads | New |
| sensors | Gas Sensor (`gas-sensor`) | Metal mesh drum on a board | New |
| sensors | Soil Moisture Sensor (`soil-moisture-sensor`) | Long dark probe pushed into a block of soil with a sprout | New |
| sensors | Accelerometer / IMU (`accelerometer-imu`) | Small blue board, chip, three axis arrows | New |
| sensors | Camera Module (`camera-module`) | Square board with a lens in its middle, on a flat cable that leaves its lower edge | New |
| actuators | Servo Motor (`servo-motor`) | Blue box with mounting ears, white horn, three-colour cable | New |
| actuators | DC Motor (`dc-motor`) | Yellow gearbox with a small metal motor can and an output shaft | New |
| actuators | Stepper Motor (`stepper-motor`) | Square dark body with light end plates, centred shaft, four wires | New |
| actuators | Motor Driver (`motor-driver`) | Red board, tall finned black heat sink, blue screw terminals | New |
| actuators | Relay Module (`relay-module`) | Board with one large blue cube and a 3-way screw terminal | New |
| actuators | Water Pump (`water-pump`) | Black square body with four screws, a ribbed inlet in front, a water jet on top, a USB plug | New |
| displays-controls | LED (`led`) | Large red dome with a rim, one long and one short leg | New |
| displays-controls | LED Strip (`led-strip`) | Curved ribbon with lit square LEDs in several colours | New |
| displays-controls | OLED Display (`oled-display`) | Small upright board, black glass, bright pixel graph | Adapt: `panel` |
| displays-controls | LCD Display (`lcd-display`) | Wide green board, bezel, two rows of character cells, 16-pin header | Adapt: `panel` |
| displays-controls | Push Button (`push-button`) | Square metal-top switch with a round cap and four bent legs | New |
| displays-controls | Potentiometer (`potentiometer`) | Round body, shaft with a flat and a pointer, three legs | New |
| displays-controls | Keypad (`keypad`) | 4 × 4 grid of blue and red keys, flat ribbon | New |
| displays-controls | Buzzer (`buzzer`) | Black drum with a centre hole and sound arcs | Adapt: `waves` |
| connectivity | Wi-Fi & Bluetooth Module (`wifi-bluetooth-module`) | Bare radio module: metal can, antenna trace, edge pads, arcs | Adapt: `waves` |
| connectivity | LoRa Module (`lora-module`) | Small square module with a tall whip antenna and wide arcs | Adapt: `waves` |
| connectivity | 4G Cellular Module (`cellular-4g-module`) | Board with signal bars, SIM card slot, two antenna sockets, 40-pin header | New |
| connectivity | GPS Module (`gps-module`) | Blue board with a thick ceramic square antenna and a map pin | New |
| connectivity | RFID Reader (`rfid-reader`) | Board with a rectangular antenna loop, a card held above it | New |
| connectivity | RS-485 / CAN Transceiver (`rs485-can-transceiver`) | Small board, 8-leg chip, 2-way terminal with a twisted pair | New |
| power | Li-ion Battery (`li-ion-battery`) | One large lying cell with a raised positive end | New |
| power | AA Battery Holder (`aa-battery-holder`) | Black tray with four alternating cells and two wires | New |
| power | Charger Module (`charger-module`) | Small blue board, USB-C socket, two status lights, corner pads | New |
| power | Buck Converter (`buck-converter`) | Blue board, dark coil block, two capacitor cans, blue trimmer | New |
| power | Power Adapter (`power-adapter`) | Wall plug block with a cable and a barrel plug | New |
| power | Solar Panel (`solar-panel`) | Tilted dark blue cell grid on a stand, sun-lit edge | Adapt: the cell-grid pattern of `satellite` |
| basic-components | Breadboard (`breadboard`) | White block with a hole grid, centre groove, red and blue rails | New |
| basic-components | Resistor (`resistor`) | Smooth dog-bone body with four painted rings, two bent leads | New |
| basic-components | Capacitor (`capacitor`) | Upright can with a light side stripe, two leads | New |
| basic-components | Diode (`diode`) | Black cylinder with one silver band, two bent leads | New |
| basic-components | Transistor (`transistor`) | Black half-round body, three legs | New |
| basic-components | Crystal Oscillator (`crystal-oscillator`) | Low oval metal can, two leads | New |

Shapes used by two or more new drawings (circuit board, pin header, screw terminal, USB socket, bent lead) go into `src/assets/embedded/parts.js`, not into the shared folder. They move only when another pack needs them.

## 6. Reference parts and key pins

Sources were read on 2026-12-11. The evidence column says what was confirmed:

- **M** — names and order (or polarity) read in a manufacturer's document.
- **V** — read in a module vendor's or maker's documentation.
- **N** — names confirmed, but the order on the part is not documented or varies between sellers. The order shown is this pack's choice.
- **P** — a two-terminal part whose source does not label the terminals. The ids are this pack's choice.

Contacts are listed in physical order. `/` separates two headers or edges. Kinds are `signal` unless marked: **p** power, **g** ground, **x** passive.

### 6.1 Boards & Microcontrollers

| Component | Exact reference | Key pins | Evidence |
|---|---|---|---|
| Arduino Uno | UNO R3, A000066 | `RESET`, `3V3` p, `5V` p, `GND` g, `VIN` p, `A0` / `SCL`, `SDA`, `GND2` g, `D13`, `D12`, `D11`, `D10`, `D9`, `D2`, `D1`, `D0` | M [1] |
| Arduino Nano | Classic Nano, A000005 (ATmega328P, not Nano Every or Nano ESP32) | `D13`, `3V3` p, `A0`, `A4`, `A5`, `5V` p, `RESET`, `GND` g, `VIN` p / `D12`, `D11`, `D10`, `D9`, `D2`, `GND2` g, `D0`, `D1` | M [2] |
| ESP32 | Espressif ESP32-DevKitC V4 with ESP32-WROOM-32E, 2 × 19 pins (not the 30-pin board) | `3V3` p, `EN`, `IO34`, `IO32`, `IO25`, `GND` g, `5V` p / `GND2` g, `IO23`, `IO22`, `TX`, `RX`, `IO21`, `IO19`, `IO18`, `IO5`, `IO4`, `IO2` | M [3] |
| ESP8266 | NodeMCU DevKit V1.0 (ESP-12E), 2 × 15 pins | `A0`, `GND` g, `3V3` p, `EN`, `RESET`, `VIN` p / `D0`, `D1`, `D2`, `D4`, `GND2` g, `D5`, `D6`, `D7`, `D8`, `D9`, `D10` | M [4] |
| Raspberry Pi Pico | Pico (RP2040, without W), 40 pins | `GP0`, `GP1`, `GND` g, `GP4`, `GP5`, `GP15` / `VBUS` p, `VSYS` p, `GND2` g, `3V3_EN`, `3V3` p, `GP26`, `RUN`, `GP19`, `GP18`, `GP17`, `GP16` | M [5] |
| Raspberry Pi 5 | Pi 5, 40-pin GPIO header | Odd row: `3V3` p, `GP2`, `GP3`, `GP17`, `GP10`, `GP9`, `GP11`, `GND` g (39) / even row: `5V` p, `GND2` g (6), `GP14`, `GP15`, `GP18`, `GP8`, `GP21` | M [6] |
| STM32 Blue Pill | STM32F103C8T6 "Blue Pill", 2 × 20 pins | `C13`, `A0`, `A4`, `A5`, `A6`, `A7`, `RESET`, `3V3` p, `GND` g / `GND2` g, `5V` p, `B7`, `B6`, `A10`, `A9` | V [7]; no official maker document exists |
| Microcontroller Chip | ATmega328P in 28-pin SPDIP | `RESET`, `PD0`, `PD1`, `PD2`, `VCC` p, `GND` g, `PB6`, `PB7` / `PC5`, `PC4`, `PC0`, `GND2` g, `AREF`, `AVCC` p, `PB5`, `PB4`, `PB3`, `PB2` | M [8] |

The Pi 5 header follows pin numbers 1–39 and 2–40. In every table of this section, the second side of a two-sided part is listed in the same direction as the first, from the top of the source's top view. The Blue Pill source lists its two headers separately; the board photos on the same page confirm that `VB` faces `3.3`. `AREF` is a reference input and is therefore `signal`.

### 6.2 Sensors

| Component | Reference; other keywords | Key pins | Evidence |
|---|---|---|---|
| Temperature & Humidity Sensor | AM2302 / DHT22; DHT11 | `VDD` p, `DATA`, `GND` g | M [9]. Four legs are drawn. The source labels legs 3 and 4 GND; the key pin is leg 4 |
| Ultrasonic Sensor | HC-SR04 | `Vcc` p, `Trig`, `Echo`, `GND` g | M [10] |
| Motion Sensor (PIR) | HC-SR501 | `GND` g, `OUT`, `VCC` p | V [11], bottom view with pins at the top |
| Light Sensor | GL5528 photoresistor; LDR, CdS, photocell | `1` x, `2` x | M [12]; non-polarised [13] |
| Gas Sensor | MQ-2 module; MQ-135 | `VCC` p, `GND` g, `DOUT`, `AOUT` | N [14] |
| Soil Moisture Sensor | Capacitive probe; DFRobot SEN0193 | `GND` g, `VCC` p, `AOUT` | N [15] |
| Accelerometer / IMU | GY-521 with MPU-6050 | `VCC` p, `GND` g, `SCL`, `SDA`, `XDA`, `XCL`, `AD0`, `INT` | V [16] |
| Camera Module | Raspberry Pi Camera Module 3 | `CSI` — one point for the whole 15-way ribbon connector | M [17] |

### 6.3 Actuators

| Component | Reference; other keywords | Key pins | Evidence |
|---|---|---|---|
| Servo Motor | SG90; MG90S | `PWM`, `VCC` p, `GND` g (orange, red, brown) | V [18] |
| DC Motor | TT gear motor, 3–6 V | `M+` x, `M-` x | P [19] |
| Stepper Motor | NEMA 17 bipolar, Pololu 2267; 17HS4401 | `A+` x, `A-` x, `B+` x, `B-` x (black, green, red, blue) | N [20]: the source gives the coil pairs, not the signs |
| Motor Driver | L298N module | `OUT1` x, `OUT2` x / `12V` p, `GND` g, `5V` p, `ENA`, `IN1`, `IN2`, `IN3`, `IN4`, `ENB` / `OUT3` x, `OUT4` x | V [21] |
| Relay Module | 1-channel, 5 V, SRD-05VDC-SL-C | `VCC` p, `GND` g, `IN` / `NO` x, `COM` x, `NC` x | V [22]; the photo shows `VCC` and `NO` on the same long edge |
| Water Pump | USB submersible pump, 5 V, after the owner's picture (2026-12-11) | `+` p, `-` g, on the USB plug | P [23] |

### 6.4 Displays & Controls

| Component | Reference; other keywords | Key pins | Evidence |
|---|---|---|---|
| LED | 5 mm round; Kingbright WP7113 | `Anode` x, `Cathode` x (short leg) | M [24] |
| LED Strip | WS2812B; NeoPixel | `5V` p, `DIN`, `GND` g | N [25]; `5V` is the source's VDD |
| OLED Display | 0.96" SSD1306, I²C | `GND` g, `VCC` p, `SCL`, `SDA` | V [26] |
| LCD Display | 16 × 2, TC1602A; HD44780, LCD1602 | `VSS` g, `VDD` p, `V0`, `RS`, `R/W`, `E`, `DB0` … `DB7` (eight pins), `LED+` p, `LED-` g | M [27] |
| Push Button | Omron B3F tactile switch | `1` x, `2` x, `3` x, `4` x | M [28]; pairs 1–2 and 3–4 are joined inside |
| Potentiometer | Bourns PTV09; 10k, B10K | `1` x, `2` x (wiper), `3` x | M [29] |
| Keypad | 4 × 4 membrane, Parallax 27899 | `R1`, `R2`, `R3`, `R4`, `C1`, `C2`, `C3`, `C4` (source pins 8 to 1) | M [30] |
| Buzzer | Active 5 V buzzer; KY-012 | `+` p, `-` g | P [31] |

### 6.5 Connectivity

| Component | Reference; other keywords | Key pins | Evidence |
|---|---|---|---|
| Wi-Fi & Bluetooth Module | ESP32-WROOM-32E | `GND` g, `3V3` p, `EN` / `GND2` g, `IO22`, `TXD0`, `RXD0`, `IO21`, `IO0` | M [32] |
| LoRa Module | HopeRF RFM95W; SX1276, RA-02 | `GND` g, `MISO`, `MOSI`, `SCK`, `NSS`, `RESET`, `DIO5`, `GND2` g / `DIO2`, `DIO1`, `DIO0`, `3V3` p, `DIO4`, `DIO3`, `GND3` g, `ANT` | M [33] |
| 4G Cellular Module | Waveshare SIM7600E-H 4G HAT; LTE | Header: `5V` p (2), `GND` g (6), `FLIGHTMODE` (7), `RXD` (8), `TXD` (10), `PWR` (31) | V [34], at Raspberry Pi header positions |
| GPS Module | GY-NEO6MV2 with u-blox NEO-6M | `VCC` p, `RX`, `TX`, `GND` g | N [35] |
| RFID Reader | RFID-RC522 with NXP MFRC522 | `SDA`, `SCK`, `MOSI`, `MISO`, `IRQ`, `GND` g, `RST`, `3V3` p | V [36] |
| RS-485 / CAN Transceiver | SN75176B / MAX485; SN65HVD230, TJA1050 | `R`, `RE`, `DE`, `D` / `VCC` p, `B`, `A`, `GND` g | M [37] |

One drawing stands for both RS-485 and CAN, as listed by the owner. Its pin data describes the RS-485 part only. A CAN scene should target the component or the bus pair without using the RS-485 names in labels.

### 6.6 Power

| Component | Reference; other keywords | Key pins | Evidence |
|---|---|---|---|
| Li-ion Battery | 18650 cell, Panasonic NCR18650B | `+` p, `-` g | M [38] |
| AA Battery Holder | 4 × AA in series, 6 V | `+` p, `-` g | P [39] |
| Charger Module | TP4056 with protection, USB-C | `IN+` p, `IN-` g / `OUT+` p, `B+` p, `B-` g, `OUT-` g | V [40] |
| Buck Converter | LM2596S module | `IN+` p, `IN-` g / `OUT+` p, `OUT-` g | V [41] |
| Power Adapter | Mean Well GST25A with 5.5 × 2.1 mm plug | `+` p (inside), `-` g (outside) | M [42] |
| Solar Panel | 6 V, 1 W panel | `+` p, `-` g | P [43] |

### 6.7 Basic Components

| Component | Reference; other keywords | Key pins | Evidence |
|---|---|---|---|
| Breadboard | 400-point solderless board | **None.** It joins the pins of other parts and has no terminal of its own | — [44] |
| Resistor | Axial through-hole, 220 Ω, 10k | `1` x, `2` x | P, non-polarised |
| Capacitor | Aluminium electrolytic, radial | `+` x, `-` x (striped side) | N [45]: the source marks the negative terminal |
| Diode | 1N4007 | `Anode` x, `Cathode` x (banded end) | M [46] |
| Transistor | P2N2222A, TO-92; 2N2222, BC547 | `C` x, `B` x, `E` x | M [47] |
| Crystal Oscillator | HC-49/US crystal, 16 MHz | `1` x, `2` x | P [48], non-polarised |

Two notes for implementers:

- **Transistor order is part-specific.** The P2N2222A runs collector, base, emitter. Other parts sold as "2N2222" in the same case can run in reverse. The keyword finds the drawing; it does not promise the same pin order.
- **N and P rows are safe for illustration** but are not a wiring reference. The flow document repeats this for users.

### 6.8 Sources

| Ref | Document |
|---|---|
| 1 | [UNO R3 datasheet](https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf), [pinout](https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf) |
| 2 | [Nano pinout](https://docs.arduino.cc/resources/pinouts/A000005-full-pinout.pdf). The connector table in the Nano datasheet lists the order differently; the pinout drawing is used |
| 3 | [ESP32-DevKitC V4 user guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html), header block J2 and J3 |
| 4 | [NodeMCU DevKit V1.0 repository](https://github.com/nodemcu/nodemcu-devkit-v1.0), pin map |
| 5 | [Pico datasheet](https://datasheets.raspberrypi.com/pico/pico-datasheet.pdf), [pinout](https://datasheets.raspberrypi.com/pico/Pico-R3-A4-Pinout.pdf) |
| 6 | [Raspberry Pi GPIO documentation](https://github.com/raspberrypi/documentation/blob/master/documentation/asciidoc/computers/raspberry-pi/gpio-on-raspberry-pi.adoc), [Pi 5 product brief](https://datasheets.raspberrypi.com/rpi5/raspberry-pi-5-product-brief.pdf) |
| 7 | [stm32-base: Blue Pill](https://stm32-base.org/boards/STM32F103C8T6-Blue-Pill.html), [STM32F103C8 datasheet](https://www.st.com/resource/en/datasheet/stm32f103c8.pdf) for the pin functions |
| 8 | [ATmega328P datasheet DS40002061B](https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf), pin configurations |
| 9 | [AM2302 datasheet](https://cdn-shop.adafruit.com/datasheets/Digital+humidity+and+temperature+sensor+AM2302.pdf), section 4 |
| 10 | [HC-SR04 datasheet](https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf) |
| 11 | [Pimoroni PIR motion sensor](https://shop.pimoroni.com/products/pir-motion-sensor) |
| 12 | [GL5528 datasheet](https://cdn.sparkfun.com/datasheets/Sensors/LightImaging/SEN-09088.pdf) |
| 13 | [Adafruit: connecting a photocell](https://learn.adafruit.com/photocells/connecting-a-photocell) |
| 14 | [Waveshare MQ-2 gas sensor](https://www.waveshare.com/wiki/MQ-2_Gas_Sensor) |
| 15 | [DFRobot SEN0193](https://wiki.dfrobot.com/Capacitive_Soil_Moisture_Sensor_SKU_SEN0193) (3-pin connector), [SunFounder soil sensor](https://docs.sunfounder.com/projects/umsk/en/latest/01_components_basic/02-component_soil.html) (labels; it prints "AUOT") |
| 16 | [components101: MPU6050 module](https://components101.com/sensors/mpu6050-module), [MPU-6050 datasheet](https://cdn.sparkfun.com/datasheets/Components/General%20IC/PS-MPU-6000A.pdf) for the functions |
| 17 | [Camera Module 3 product brief](https://datasheets.raspberrypi.com/camera/camera-module-3-product-brief.pdf) |
| 18 | [SG90 datasheet](https://components101.com/sites/default/files/component_datasheet/SG90%20Servo%20Motor%20Datasheet.pdf) |
| 19 | [Adafruit 3777 TT motor](https://www.adafruit.com/product/3777) |
| 20 | [Pololu 2267 stepper motor](https://www.pololu.com/product/2267) |
| 21 | [Handson Technology L298N guide](https://ece4873y202008.ece.gatech.edu/sd20f27/L298N-Datasheet.pdf) (schematic), [components101: L298N module](https://components101.com/modules/l293n-motor-driver-module) (labels), [L298 datasheet](https://www.st.com/resource/en/datasheet/l298.pdf) |
| 22 | [components101: 1-channel relay module](https://components101.com/switches/5v-single-channel-relay-module-pinout-features-applications-working-datasheet) |
| 23 | Picture supplied by the owner on COMP-965. It shows no terminal labels; the two windows of the USB plug stand for 5 V and ground |
| 24 | [Kingbright WP7113SRD/D datasheet](https://cdn-shop.adafruit.com/datasheets/WP7113SRD-D.pdf) |
| 25 | [WS2812B datasheet](https://cdn-shop.adafruit.com/datasheets/WS2812B.pdf) |
| 26 | [components101: SSD1306 OLED](https://components101.com/displays/oled-display-ssd1306), first four pins of the 7-pin table |
| 27 | [TC1602A-01T datasheet](https://cdn-shop.adafruit.com/datasheets/TC1602A-01T.pdf) |
| 28 | [Omron B3F datasheet](https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf) |
| 29 | [Bourns PTV09 datasheet](https://www.bourns.com/docs/product-datasheets/ptv09.pdf) |
| 30 | [Parallax 27899 keypad](https://cdn.sparkfun.com/assets/f/f/a/5/0/DS-16038.pdf), figure 1 |
| 31 | [Adafruit 1536 buzzer](https://www.adafruit.com/product/1536) |
| 32 | [ESP32-WROOM-32E datasheet](https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf) |
| 33 | [RFM95W datasheet](https://cdn.sparkfun.com/assets/learn_tutorials/8/0/4/RFM95_96_97_98W.pdf) |
| 34 | [Waveshare SIM7600E-H 4G HAT](https://www.waveshare.com/wiki/SIM7600E-H_4G_HAT) |
| 35 | [Core Electronics NEO-6M module](https://core-electronics.com.au/u-blox-neo-6m-gps-module.html) |
| 36 | [Playful Technology MFRC522 wiring](https://github.com/playfultechnology/arduino-rfid-MFRC522) |
| 37 | [SN75176B datasheet](https://www.ti.com/lit/ds/symlink/sn75176b.pdf) |
| 38 | [NCR18650B datasheet](https://www.batteryspace.com/prod-specs/NCR18650B.pdf) |
| 39 | [Adafruit 830 battery holder](https://www.adafruit.com/product/830) |
| 40 | [AZ-Delivery TP4056 USB-C datasheet](https://cdn.shopify.com/s/files/1/1509/1638/files/TP4056-TypeC_datasheet.pdf), [module description](https://mischianti.org/tp4056-lipo-battery-charger-high-resolution-pinout-datasheet-and-specs/) |
| 41 | [AZ-Delivery LM2596S datasheet](https://cdn.shopify.com/s/files/1/1509/1638/files/AZ-LM2596S_datasheet.pdf) |
| 42 | [Mean Well GST25A datasheet](https://www.meanwellusa.com/upload/pdf/GST25A/GST25A-spec.pdf), page 4 |
| 43 | [Adafruit 3809 solar panel](https://www.adafruit.com/product/3809) |
| 44 | [Adafruit: breadboards](https://learn.adafruit.com/breadboards-for-beginners/breadboards) |
| 45 | [Vishay 021 ASM datasheet](https://www.vishay.com/docs/28325/021asm.pdf), marking section (an axial part of the same technology) |
| 46 | [1N4007 datasheet](https://www.onsemi.com/pdf/datasheet/1n4001-d.pdf) |
| 47 | [P2N2222A datasheet](https://www.onsemi.com/download/data-sheet/pdf/p2n2222a-d.pdf) |
| 48 | [Abracon ABL datasheet](https://abracon.com/Resonators/ABL.pdf) |

## 7. Pack mechanism

### 7.1 Smallest change to the shared kit

`serviceKit()` gains two optional settings. Their defaults reproduce today's output exactly.

| Setting | Default | Embedded value | Effect |
|---|---|---|---|
| `noun` | `"service"` | `"component"` | Used in `data-embedded-component`, the item kind `embedded-component`, and error messages |
| `hardware` | `false` | `true` | Requires `part`, `keywords` and `pins`; copies them to `meta`; puts `pins` on the positioned item |

With `hardware: true`, a definition without `pins` is an error. A component without electrical pins must say so with `pins: []`. Duplicate pin ids and unknown kinds are also errors.

`servicePack()`, `reuse()`, `reference()` and `item()` keep their signatures. Cloud items and cloud `meta` objects get no new keys.

A component's catalog data:

```js
embeddedEsp32.meta;
// {
//   id: "esp32", group: "boards", name: "ESP32", refersTo: null,
//   desc: "Wi-Fi and Bluetooth development board",
//   part: "Espressif ESP32-DevKitC V4",
//   keywords: ["esp32", "devkitc", "wroom-32e", "wifi", "bluetooth"],
//   pins: [{ id: "3V3", kind: "power", at: [x, y, z] }, ...],
// }
```

The JSDoc types gain `Pin`, `PinKind` and `ComponentFactory` (a `ServiceFactory` whose `meta` always has `part`, `keywords` and `pins`). `npm run build:types` turns them into declarations.

### 7.2 Public API

| Export | Purpose |
|---|---|
| `embedded<Name>` × 48 | Component factories, for example `embeddedArduinoUno` |
| `pinAt(item, id)` | World position of a pin |
| `EMBEDDED_GROUPS`, `embeddedGroup(key)` | Groups: `no`, `key`, `code`, `name`, `material`, `color`. There is no `nameVi` |
| `EMBEDDED_COMPONENTS`, `embeddedComponentsOf(key)` | All components, and those of one group |
| `EMBEDDED_CATALOG`, `embeddedAssetName(factory)`, `embeddedAssetSVG(name, opts)` | Catalog and standalone SVG; the title is `name — desc` |

Import paths are `./embedded`, `./embedded/groups` and one `./embedded/<group>` per group, each with `types` before `default`. The package root and `./assets` also export the pack. `./general`, `./aws`, `./azure` and `./gcp` do not load it.

Every name has the `embedded` or `EMBEDDED_` prefix except `pinAt`. None of them exists in the package today, and a test checks for collisions.

### 7.3 Files

| File | Responsibility |
|---|---|
| `src/assets/shared/service-kit.js` | The two settings above |
| `src/assets/shared/pins.js` | `row()`, `contacts()`, `pinAt()` and the pin types |
| `src/assets/embedded/groups.js` | Groups and lookup |
| `src/assets/embedded/kit.js` | The kit instance and a short `draw` helper per group |
| `src/assets/embedded/parts.js` | Shapes shared inside the pack |
| `src/assets/embedded/<group>.js` × 7 | Layouts, drawings and factories |
| `src/assets/embedded/index.js` | Registry, exports and trademark notice |

### 7.4 Recipe for the next domain

1. Add `groups.js` and choose existing group colours.
2. Create a kit instance. Set `noun`, and set `hardware` only if items have connection points.
3. Write one file per group, then the registry in `index.js`.
4. Add the import paths, the showcase entry, the export entry and the test list.
5. Add a flow document and a trademark notice if real products are named.

The recipe goes into the Embedded flow document. No generator, template folder or plug-in system is built.

## 8. Drawing style

- 30° projection, rounded solids, thin outline, pastel materials, light and dark themes, as today.
- No base plate, name label, badge, brand logo or printed text on the drawing. LCD cells, OLED graphics and keypad keys use abstract marks without letters.
- Boards use the palette's pastel version of their usual colour. No new colour token is added.
- Every component fills a similar part of the 56 × 56 footprint. **Scale between components is not realistic:** an LED appears about as large as a board.
- Small parts (LED, resistor, diode, transistor, crystal) are drawn as one enlarged object. They stand on bent leads, so the body is raised and each lead end is visible on the ground. One identifying feature is exaggerated: colour bands, the silver stripe, the flat side, or the long leg.
- Each module must have one dominant shape that no other component has. "Green board with a chip" is not enough.

## 9. Showcase, export and documents

- **Showcase.** A new **Embedded** tab with 7 group filters. Search covers name, description, part, keywords and pin ids. The keyword `cloud` and the description text become parameters so Embedded items do not match `cloud`.
- **Inspector.** For items with pins: a **Pins** table (id, kind, position) and a **Show pins** switch that places a small coloured dot on each key pin. The dots are a showcase overlay and are never part of the exported drawing. The breadboard shows "No electrical pins".
- **Material section.** An "Embedded Palette (7)" tab.
- **SVG export.** `npm run export:svg` writes `embedded/<group>/<id>.svg` in both themes.
- **README.** Pack description, the sensor-to-cloud example, import paths and counts.
- **Flow documents.** New `docs/flows/embedded-component-assets.md` and an index row. They cover the steps, the pin rules, the recipe and the limitations.
- **Package metadata.** Description and keywords mention embedded and electronics.
- **Trademark notice** in the README, the showcase popover and the pack's `index.js`. It names Arduino, Raspberry Pi, Espressif (ESP32, ESP8266) and STMicroelectronics (STM32), keeps the general clause for all other names, and states that the drawings are original and not endorsed. The owners of Arduino and Raspberry Pi were confirmed on their trademark pages on 2026-12-11. No such page could be read for Espressif and STMicroelectronics, so their notice says "names or trademarks of".

## 10. Verification

Automated, with `npm test`:

| Check | How |
|---|---|
| All 48 components, in order | A fixed name list per group; counts 8, 8, 6, 8, 6, 6, 6 |
| No two identical drawings | Compare SVG output without ids, inside the pack and against the other packs |
| Existing drawings unchanged | Record Google Cloud fingerprints first, in a separate commit, then compare all 873 existing catalog entries. Embedded fingerprints are added once the drawings are approved |
| Existing API unchanged | Compare existing export names and cloud `meta` and item keys with a list recorded before the change |
| Pin ids, kinds and order | A fixed list per component, copied from section 6; two-row boards are also checked for mirroring |
| Pin data matches the drawing | For every key pin, the SVG has exactly one `data-pin` contact, and its screen centre equals the projected `pinAt()` value within 0.05 px, at two scene positions |
| Pins are on the component | Each `at` lies inside the item's footprint and height |
| Components without pins | Exactly one: the breadboard |
| `pinAt` errors | Unknown id, item without pins |
| English only | No Vietnamese letters in the pack's source, catalog data, tests or documents; no letters drawn in the artwork |
| SVG validity | Existing XML check, both themes |
| Declarations and import paths | Existing checks extended to the new paths |

In the browser, with `npm run check:browser`, in both themes:

- no drawing is clipped and no label is embedded;
- at each key pin, the topmost shape is that pin's contact, which proves that nothing covers it. Pins marked `under` are the only exception, and the check confirms that each of them is really hidden;
- the Embedded tab, search (`HC-SR04` finds the Ultrasonic Sensor), group filter, pin table and pin switch work;
- the sensor → ESP32 → cloud scene is captured, and its arrows end on the chosen pins.

Each drawing is also inspected by eye in both themes at catalog size. The question is whether the part can be named without reading its title.

## 11. Delivery

One branch and one pull request into `main`. The order of work:

1. Record the Google Cloud fingerprints and the current API list.
2. Extend the shared kit and add pin support, with tests.
3. **Sample milestone:** draw three components — **ESP32**, **Ultrasonic Sensor** and **LED**. Post images in both themes, with and without pin dots, and one small scene that connects the sensor to the board. Stop and wait for the owner's approval.
4. Draw the other 45 components, group by group.
5. Finish the showcase, export, documents, notices and the full verification.

The three samples cover the hardest cases: a dense two-row board, an upright module and an enlarged small part. Together they also test the main use of the pack.

## 12. Risks and limitations

| Risk or limitation | Handling |
|---|---|
| Clone modules from other sellers can have another pin order | The reference part is stored in `meta.part`; evidence levels are documented |
| Relative size is not realistic | Documented; same rule as the cloud packs |
| Several modules are small boards with a chip | One dominant shape per component, plus the visual check |
| Arrows and wires can cross other items in a dense scene | They always draw on top. The caller places the parts and sets `lift`. Routing is out of scope |
| `steps`, `track` and `bob` are documented options of service items, but the shared kit currently ignores them | Existing behaviour, not changed here. In a step scene, add them to the returned item: `{ ...embeddedLed(), steps: [2] }`. `pinAt` still works |
| Data supports illustration, not circuit design | Stated in the README and the flow document |
