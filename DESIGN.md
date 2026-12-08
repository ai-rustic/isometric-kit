---
name: isometric-kit
description: Modern minimal studio catalog for 30° procedural isometric SVG assets, pairing calm neutral pedestals with live --iso-* light and dark tokens.
colors:
  bg-light: "#f8f7f4"
  bg-subtle-light: "#f2f0eb"
  surface-light: "#ffffff"
  fg-light: "#141413"
  fg-muted-light: "#66635b"
  bg-dark: "#0f0f0e"
  bg-subtle-dark: "#161614"
  surface-dark: "#181816"
  fg-dark: "#f3f1ec"
  fg-muted-dark: "#9e998f"
  iso-paper-light: "#f4ebe0"
  iso-paper-dark: "#1b1916"
  iso-accent-teal: "#58b9ab"
  iso-accent-yellow: "#f6cd82"
  iso-accent-green: "#c4e2a5"
typography:
  display:
    fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "clamp(2.15rem, 3.6vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "clamp(1.3rem, 2vw, 1.65rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "0.90625rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "28px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.fg-light}"
    textColor: "{colors.bg-light}"
    rounded: "{rounded.sm}"
    padding: "10px 18px"
  button-ghost:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.fg-light}"
    rounded: "{rounded.sm}"
    padding: "10px 18px"
  asset-tile:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.fg-light}"
    rounded: "{rounded.md}"
    padding: "14px 16px 16px"
  search-input:
    backgroundColor: "{colors.surface-light}"
    textColor: "{colors.fg-light}"
    rounded: "{rounded.sm}"
    padding: "7px 34px 7px 33px"
---

# Design System: isometric-kit

## Overview

**Creative North Star: "The Quiet Gallery Pedestal"**

The showcase chrome steps back into a calm, modern studio canvas (`#f8f7f4` light / `#0f0f0e` dark) with crisp `1px` hairlines and soft elevation so the bold `#1d1b18`-outlined pastel isometric SVG illustrations take center stage. Instead of competing with the artwork through heavy UI borders or stacked boxes, every tile, toolbar, and slide-over drawer prioritizes breathability, instant scanning, and English-first technical clarity.

The page is architected for an extensible multi-pack ecosystem: `Core`, `AWS`, `Icons`, and any future packs register cleanly into one shared toolbar, search index, and slide-over Inspector without hardcoding domain chrome.

**Key Characteristics:**
- Calm, modern studio chrome with `1px` hairlines and zero nested card frames.
- Optical scaling on compact SVG specimens so small objects (envelopes, packets, padlocks, icons) carry balanced visual weight beside large buildings and racks.
- Live dual-theme Light ↔ Dark split-curtain hero diorama proving `--iso-*` CSS token reactivity at first glance.
- English-first copy across UI, asset descriptions, and the showcase step scene while preserving multilingual search keywords.

## Colors

Warm-neutral studio surfaces that frame—never fight—the pastel 3-shade isometric solids.

### Primary
- **Studio Ink** (`fg-light` / `fg-dark`): Primary CTA fills, active filter chips, headings, and focus rings.

### Secondary
- **Kit Material Accents** (`iso-accent-teal`, `iso-accent-yellow`, `iso-accent-green`): Carried inside live SVG illustrations, text selection highlights, and tiny `8px` pack/group indicator dots.

### Neutral
- **Studio Canvas** (`bg-light` / `bg-dark`): Primary page background.
- **Subtle Band** (`bg-subtle-light` / `bg-subtle-dark`): Segmented control tracks, code blocks, metadata strips, and alternating section bands.
- **Pedestal Surface** (`surface-light` / `surface-dark`): Asset tiles, material swatches, inputs, and the slide-over Inspector drawer.
- **Muted Ink** (`fg-muted-light` / `fg-muted-dark`): Secondary descriptions, inactive tabs, and helper text.

### Named Rules
**The Pedestal Rule.** Heavy black outlines belong exclusively to the isometric SVG artwork; surrounding UI chrome uses soft `1px` hairlines so illustrations read like physical objects on a clean pedestal.

**The Single-Surface Tile Rule.** Asset cards never nest a bordered inner box inside an outer card frame; one clean surface holds the SVG, title, and concise 1-line description.

## Typography

**Display & UI Font:** `Geist` (fallback: system sans)
**Code & Token Font:** `JetBrains Mono` (self-hosted in `preview/fonts/`)

**Character:** Precision contemporary grotesque paired with crisp tabular monospace strictly for code snippets, asset IDs, pixel dimensions, and CSS custom property names.

### Hierarchy
- **Display** (700, `clamp(2.15rem, 3.6vw, 3.25rem)`, line-height `1.06`, tracking `-0.035em`): Hero headline.
- **Headline** (700, `clamp(1.3rem, 2vw, 1.65rem)`, line-height `1.2`, tracking `-0.025em`): Section titles.
- **Title** (600, `14px`, line-height `1.3`): Asset tile names and drawer subheadings.
- **Body** (400–500, `14.5px`, line-height `1.55`): Descriptions and guidance copy.
- **Label / Code** (500, `11px–12px`, `tabular-nums`): Counts, tokens, IDs, and code blocks.

### Named Rules
**The Direct Heading Rule.** Headings stand cleanly without eyebrow/kicker labels above them.

## Layout

Centered container (`max-width: 1280px`, `28px` padding; `16px` under `680px`). One slim `56px` frosted top bar anchors above a single-row sticky catalog toolbar (`56px`). Secondary sub-group pills appear only when a pack with sub-groups is active.

- **Hero:** `0.85fr / 1.35fr` split placing copy beside a 16:9.8 unobstructed Light ↔ Dark split-curtain diorama; collapses to single column below `1020px`.
- **Asset Grid:** `repeat(auto-fill, minmax(242px, 1fr))` with `16px` gap (`minmax(168px, 1fr)` on mobile).
- **Material Lab:** `repeat(auto-fill, minmax(238px, 1fr))` with full non-truncated token readouts.
- **Step Scenes:** `1.4fr / 0.9fr` stage and code panel with `min-width: 0` grid guards to prevent mobile overflow.

## Elevation & Depth

Refined, whisper-quiet elevation: cards rest with a `1px` hairline and `shadow-xs` (`0 1px 2px rgba(20, 20, 19, 0.04)`), lifting softly on hover with `shadow-md` (`0 10px 28px -8px rgba(20, 20, 19, 0.1)`). The slide-over Inspector drawer separates from the page with `shadow-drawer` and a `3px` blurred backdrop.

## Shapes

Consistent modern radii: `8px–10px` for buttons, inputs, and segmented tracks; `14px` for asset tiles; `16px` for framed stages; `999px` for status tags, theme toggle, and sub-group filter pills.

## Components

### Buttons
- **Primary:** Solid ink fill (`fg-light` / `fg-dark`), inverted text, `10px 18px` padding, `10px` radius, subtle `-1px` hover lift.
- **Ghost:** Surface fill, `1px` hairline border, `shadow-xs`.

### Asset Tile
- Single clean pedestal card (`14px` radius) with subtle group swatch dot at top-left, hover-revealed `JS` / `SVG` quick-copy chips at top-right, optically scaled SVG stage (`152px`), crisp asset title, and 1-line English description.

### Dual-Theme Split-Curtain Diorama
- Unobstructed multi-pack live SVG scene duplicated across Light and Dark `--iso-*` layers, clipped by `clip-path: inset(0 0 0 var(--split))` with a clean circular slider handle and `Light / Split / Dark` presets.

### Slide-Over Inspector Drawer
- Native `<dialog>` drawer (`min(540px, 100vw)` desktop; `92dvh` mobile sheet) with Light/Dark/Dual stage toggle, 30° grid toggle, 1×/1.5×/2× zoom, live parameter controls, JS snippet, and `CSS Vars` / `Light Hex` / `Dark Hex` SVG copy & download.

## Do's and Don'ts

### Do:
- **Do** keep `[hidden] { display: none !important; }` intact so flex/grid utilities never expose hidden controls.
- **Do** register new asset packs in `showcase/registry.js` with concise English descriptions and optical scaling for small footprints.
- **Do** guard CSS Grid children (`min-width: 0; max-width: 100%`) so code blocks and SVG stages never overflow narrow viewports.
- **Do** keep `preview/index.html` and `src/scenes/` untouched so `npm run check:browser` stays green.

### Don't:
- **Don't** wrap every UI control in heavy black borders or hard cartoon offset shadows—reserve crisp dark outlines for the SVG artwork itself.
- **Don't** nest bordered inner boxes inside asset cards or cram redundant slugs and multi-tier headers onto grid tiles.
- **Don't** add eyebrow kickers above headings, gradient text, or emoji icon substitutes.
