# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Plain static HTML, CSS, and ES module JavaScript (zero runtime dependencies, no bundler), served directly by `scripts/serve.mjs` (`npm run preview`) at the repository root (`index.html`).

## Users

- **Developers and technical writers** authoring visual explainers, architecture diagrams, or documentation who need to search, preview (light/dark), inspect parameters, and copy JS imports or standalone SVG strings quickly.
- **First-time visitors and collaborators** evaluating `@ai-rustic/isometric-kit` who want to see the visual quality of its 30° isometric solids, pastel materials, AWS service illustrations, and animated step scenes at a glance.

## Product Purpose

Provide a combined showcase and fast lookup surface for `@ai-rustic/isometric-kit`: demonstrate the visual fidelity of the package's procedural isometric SVG system while letting users search, filter by collection/AWS group, switch light/dark themes, inspect individual assets, copy JS usage snippets, and copy or download standalone SVGs.

## Positioning

Unlike generic flat icon packs or static PNG clip-art libraries, `@ai-rustic/isometric-kit` is a zero-dependency ES module engine that generates crisp 30° isometric rounded solids, tactile pill annotations, pastel 3-shade materials, 30-group AWS service diagrams, and CSS-driven multi-step animated scenes directly as themeable SVGs (`--iso-*` tokens) in browser or Node.

## Operating Context

- Served locally via `npm run preview` (`http://127.0.0.1:5178/` for the showcase/catalog root).
- Language: **English default** across UI copy, descriptions, and the showcase step scene, while keeping Vietnamese keywords searchable in the background.
- Typography: `Geist` (UI & headings) paired with self-hosted `JetBrains Mono` (`preview/fonts/`) for code, IDs, tokens, and SVG labels.

## Capabilities and Constraints

- **Zero runtime dependencies & no build step**: all assets render live in the browser by importing directly from `./src/index.js`.
- **Extensible multi-pack architecture**: AWS is only the first domain pack; the user plans to add many more asset packs/collections over time. Navigation, search, filtering, and registry code must treat every asset family as a generic **Collection/Pack** (with optional sub-groups and metadata) rather than hardcoding AWS into the top-level chrome.
- **Current real catalog scope**:
  - **General (`CATALOG` / `GENERAL_CATALOG`)**: 38 vendor-neutral assets across Compute & Infra, Networking, Data & Ops, Clients, Characters, Messages & Security, and Zones & Annotations (including jumper wires)
  - **AWS (`AWS_CATALOG`)**: 425 services across all 30 color-coded `AWS_GROUPS`
  - **Azure (`AZURE_CATALOG`)**: 188 services across 19 `AZURE_GROUPS` (reusing equivalent AWS drawings where appropriate)
  - **Google Cloud (`GCP_CATALOG`)**: 225 services across 19 `GCP_GROUPS` (reusing equivalent AWS/Azure drawings where appropriate)
  - **Embedded (`EMBEDDED_CATALOG`)**: 66 electronic components in 8 groups (including Interfaces & Modules), each with a real reference part, key pins, routed jumper wires (`via`), and `breadboardHole()` support
  - **Line Icons (`ICONS`)**: 22 stroke/fill 16×16 glyphs for pill labels
  - **Materials & Tokens**: 15 core `MATERIALS` + 30 AWS `GROUP_MATERIALS` + extra Azure/GCP group materials (each deriving `top`, `left`, `right` shades in both light and dark themes)
  - **Step Scenes**: Interactive multi-step scene player (`mountStepScene` with configurable `labels`, `secureMessage`, and English `secureMessageEn`)
  - **Layout, Validation & Agent Tooling**: Semantic layout helpers (`@ai-rustic/isometric-kit/layout`), fast browser-free `validateScene()`, unified searchable `@ai-rustic/isometric-kit/catalog` (`dist/catalog.json`), declarative JSON renderer (`@ai-rustic/isometric-kit/declarative`), and `isometric-kit` CLI
- **Release status**: package is currently `0.1.0` with public npm metadata (`publishConfig.access: "public"`); do not fabricate npm download counts, star counts, or user testimonials.

## Brand Commitments

- Package name: `@ai-rustic/isometric-kit` (`isometric-kit`).
- Existing visual identity embedded in the SVG engine (`src/core/palette.js`, `src/scenes/stepper.js`): warm cream paper ground (`#f4ebe0` light / `#1b1916` dark), crisp `#1d1b18` thin ink outlines, pastel 3-shade isometric blocks, tactile pill labels with offset ink shadows, and `JetBrains Mono` technical typography. Both light and dark themes are first-class.

## Evidence on Hand

- Live procedural SVG engine and asset factories in `src/index.js`, `src/core/`, `src/assets/`, `src/assets/aws/`, `src/scenes/`.
- Automated browser verification harness in `scripts/check-browser.mjs` and static server in `scripts/serve.mjs`.
- Local `JetBrains Mono` woff2 fonts with Vietnamese subsets in `preview/fonts/`.
- No external benchmarks, customer logos, or published npm download metrics exist; do not invent any.

## Product Principles

1. **Live SVG truth over static mocks**: every asset, swatch, icon, and step scene on the page is rendered live by `src/index.js` so light/dark switching and exports reflect exact package output.
2. **Showcase and lookup in one breath**: let the isometric craft greet the visitor immediately without burying search, filtering, and copy actions below marketing filler.
3. **Honest catalog visibility**: compute pack and sub-group counts dynamically from live exports so populated groups and planned roadmap groups always reflect reality.
4. **Copy-ready developer ergonomics**: every asset exposes its exact JS import/factory snippet, standalone SVG copy, and `.svg` file download with theme choice.
