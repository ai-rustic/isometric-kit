# Isometric scene rendering

> Active · Updated 2026-12-11 · COMP-965

## Purpose
This flow transforms a list of items (servers, banks, characters, labels, arrows) into a complete SVG illustration. For example, the "user sends a message through a server to a bank" scene has 3 steps that the viewer navigates with Back/Next buttons.

## Diagram
```mermaid
flowchart TD
  A["User creates items and places them in world space"] --> B["Measure bounds: project all corners of every item to screen space"]
  B --> C["Fit frame: add padding and set origin offset"]
  C --> D["Depth sort: draw distant items before closer items"]
  D --> E["Draw layers: ground shadows and floor paths, then solids, then labels"]
  E --> F["Apply colors: CSS custom properties for live themes or static hex values"]
  F --> G["Emit SVG string"]
  G --> H{"Multi-step scene?"}
  H -- No --> I["Render directly in page or save as .svg file"]
  H -- Yes --> J["Step player reveals step items, glides tracked items, updates caption"]
```

## Steps
1. **Create items** — Each asset is a factory function taking position and options and returning an item with a 3D bounding box.
2. **Measure bounds** — The engine projects all 8 corners of every item's bounding box onto screen space at 30°. Items with step `track` displacements are measured across all positions.
3. **Fit frame** — Padding is added around the measured bounds and the origin offset is computed so nothing is clipped and every step of a scene shares the exact same dimensions.
4. **Depth sort** — When two items overlap on screen, the item strictly closer to the viewer (along `x`, `y`, or `z`) is drawn later. Non-overlapping items follow distance order.
5. **Draw layers** — The ground layer draws the faint grid, soft shadows, and floor arrows. The middle layer draws depth-sorted solids. The overlay layer draws pill labels and jumper wires so they are never occluded. A wire can also be placed on the ground layer, so it runs below a board.
6. **Apply colors** — In live web pages, colors reference `--iso-*` CSS variables so toggling light/dark requires no re-render. Static exports resolve tokens to fixed hex colors for the chosen theme.
7. **Emit SVG** — Outputs a valid SVG string with an accessible `<title>`. Static exports conform to strict XML so they load cleanly in `<img>` tags and vector editors.
8. **Step playback** — The step player renders the header, caption, and Back/Next controls. Changing steps fades items in/out and glides tracked items via CSS transitions. All motion turns off under `prefers-reduced-motion`.

## Limitations
- Depth sorting relies on axis-aligned bounding boxes. Intersecting boxes fall back to center ordering, which may misorder rare overlap cases.
- Static SVG exports do not embed fonts. Systems without JetBrains Mono fall back to another monospace font.

## Changelog
| Date | Issue | Change |
|---|---|---|
| 12/11 | COMP-965 | Added the jumper wire, a second kind of link: a wire says two points are connected, an arrow says something flows |
| 12/10 | COMP-959 | Fixed 56 assets producing invalid XML on static export; added tests checking XML validity for every export in both themes |
| 12/08 | COMP-898 | Initial flow: drawing core, base assets, 3-step scene, and preview page |
