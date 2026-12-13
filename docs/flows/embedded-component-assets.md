# Embedded component assets

> Active · Updated 2026-12-11 · COMP-965

## Purpose
This flow gives every common electronic part an isometric illustration whose pins can be connected. It serves system illustrations such as *sensor → microcontroller → cloud*. For example, a wire can run from the `Echo` pin of the Ultrasonic Sensor to the `IO18` pin of the ESP32. The pack covers 66 components in 8 groups and shares one scene with the AWS, Azure and Google Cloud packs.

## Diagram
```mermaid
flowchart TD
  A["Choose the reference part and open its official document"] --> B["Read the pin names, order and orientation"]
  B --> C["Declare the contacts once"]
  C --> D["Draw the part around its contacts"]
  C --> E["Publish the same contacts as pin data"]
  D --> F["Check that every pin is drawn where the data says, and can be seen"]
  E --> F
  F --> G["Show in the showcase and export as SVG"]
  G --> H["User places two parts and links two pins with a wire"]
```

## Steps
1. **Choose the reference part** — Boards follow a real model. Other parts are named by function and follow one common part, such as HC-SR04. The part name is stored with the component, and common part numbers are search words.
2. **Read the pins** — Names, order and orientation come from the document listed in the [design](../superpowers/specs/2026-12-11-embedded-asset-pack-design.md), section 6. The same section says how well each entry is documented.
3. **Declare the contacts** — One declaration holds the contacts of a part. Contacts without a name are drawn but have no data.
4. **Draw** — The part stays within the 56 × 56 footprint and has one dominant shape. It carries no letters, logo or name label.
5. **Publish the pin data** — Each pin has a name, a kind (power, ground, signal or passive) and a position.
6. **Check** — Automated tests compare the drawn contact with the data. The browser check confirms that each pin can be seen, or is marked as hidden below its own part.
7. **Show and export** — The Embedded tab has 7 filters, finds parts by name, part number or pin, and lists the pins of each part. Show pins marks them in the preview only. `npm run export:svg` writes the files into the `embedded` folder.
8. **Connect** — The user places two parts, asks each for a pin by name and links them with a wire. A wrong pin name gives an error that lists the valid names.

## Groups and component counts
| Group | Components |
|---|---:|
| 1. Boards & Microcontrollers | 9 |
| 2. Sensors | 11 |
| 3. Actuators | 9 |
| 4. Displays & Controls | 10 |
| 5. Connectivity | 8 |
| 6. Power | 8 |
| 7. Basic Components | 7 |
| 8. Interfaces & Modules | 4 |
| **Total** | **66** |

Groups reuse existing group colors; this pack adds no new color.

## Pin rules
- A part with up to 16 contacts lists every contact that has a function. A larger part lists its supplies, one ground per header, reset, the usual bus signals and a few general pins. The drawing always shows the true number of contacts.
- A part with a pin row or legs stands on them. A wire connects at the lower end of the pin.
- A board hides the pins of its far row. These pins are marked `under`. A wire to them uses the ground layer, so it runs below the board.
- The breadboard is the only part without pins. It joins the pins of other parts.

## Links
| Link | Look | Meaning |
|---|---|---|
| Arrow | Dashed line with a head | Data or control flows this way |
| Jumper wire | Solid colored cable with a plug on each end | These two pins are connected |

A jumper wire has male or female ends: male–female, male–male or female–female. A male end shows a golden pin, a female end shows a socket.

## Adding a new component
1. Find an official document for the part. Add it and the pin list to the design, section 6.
2. Add the name and the expected pins to the tests, and see them fail.
3. Declare the contacts, then draw the part in its group file.
4. Render a sheet with `node scripts/contact-sheet.mjs <out.png> --pins <catalog name>` and look at it in both themes.
5. Run `npm test` and `npm run check:browser`.

## Adding another domain
1. Add a group list and choose existing group colors.
2. Create the declaring kit of the pack. Set its noun. Turn on the hardware option only if its items have connection points.
3. Write one file per group and one registry file.
4. Add the import paths, the showcase entry, the SVG export entry and the tests.
5. Add a flow document, and a trademark notice if real products are named.

## Limitations
- Pin data supports illustration. It is not a wiring reference. Modules from other sellers can have another pin order.
- Scale between components is not realistic. An LED appears about as large as a board.
- A wire does not choose its own route and does not check whether a connection is electrically correct.
- The LCD and OLED stand on their pins, with the picture the right way up. On the real modules the pin row is on the top edge. The pin order is the one seen from the front of the real module.
- One drawing stands for RS-485 and CAN. Its pin names follow the RS-485 part.
- The P2N2222A transistor runs collector, base, emitter. Other parts sold as 2N2222 can run the other way round.
- In a step scene, add `steps` or `track` to the returned item. The shared kit does not pass these options on.

## Changelog
| Date | Issue | Change |
|---|---|---|
| 12/11 | COMP-965 | Initial flow: 48 components in 7 groups, pin data, and the three jumper wires |
