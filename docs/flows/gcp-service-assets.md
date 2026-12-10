# Google Cloud service assets

> Active · Updated 2026-12-10 · COMP-964

## Purpose
This flow gives every Google Cloud service an isometric illustration matching the visual style of the AWS and Azure packs. Services with an equivalent role reuse an existing drawing—for example, Compute Engine reuses Amazon EC2's server drawing. The pack covers 225 services across 19 groups.

## Diagram
```mermaid
flowchart TD
  A["Collect catalog from official Google Cloud pages"] --> B["Exclude retired services or services with announced deprecation dates"]
  B --> C{"AWS or Azure drawing with the same role?"}
  C -- Yes, unused by Google Cloud --> D["Reuse drawing and bind Google Cloud metadata"]
  C -- Similar or already used --> E["Adapt from shared primitives with distinct key details"]
  C -- No --> F["Draw a new prop depicting the function"]
  D --> G["Record original drawing in service metadata"]
  E --> G
  F --> G
  G --> H["Showcase, preview sheet, and static SVG export"]
  H --> I["Run unit tests and browser checks in light and dark themes"]
```

## Steps
1. **Collect catalog** — Sourced from the official Google Cloud products page and Google Cloud documentation product list, using the latest official service names.
2. **Exclude retired services** — Checked product pages, documentation, and release notes; services with an announced shutdown/retirement date are excluded.
3. **Choose reuse level** — Inspect the actual rendered artwork before selecting. Reused drawings must accurately reflect the function and carry no vendor-specific visual cues.
4. **Reuse drawings** — Google Cloud services reference the source drawing via `reuse()` without copying geometry code. Name, description, group, and SVG `data-gcp-*` attributes belong to Google Cloud. Each source drawing is reused by at most one Google Cloud service.
5. **Adapt or draw new** — Composed from the library's shared primitives within the standard 56 × 56 footprint, with no pedestal, embedded label, or vendor logo.
6. **Record provenance** — Each service's `meta.source` records its level (`reuse`, `adapted`, or `new`) and the originating AWS or Azure drawing.
7. **Preview and export** — The Google Cloud pack has its own tab in the showcase with search and group filtering, and `npm run export:svg` writes Google Cloud SVGs into a dedicated subdirectory.
8. **Verification** — Automated tests confirm full catalog coverage, zero duplicate drawings within the pack, and unchanged AWS and Azure drawing fingerprints.

## Groups and service counts
| Group | Services | Reused | Adapted | New |
|---|---:|---:|---:|---:|
| 1. AI and Machine Learning | 23 | 15 | 6 | 2 |
| 2. Compute | 16 | 11 | 5 | 0 |
| 3. Containers | 5 | 2 | 3 | 0 |
| 4. Data Analytics | 18 | 13 | 4 | 1 |
| 5. Databases | 9 | 7 | 2 | 0 |
| 6. Developer Tools | 16 | 15 | 1 | 0 |
| 7. Distributed Cloud, Hybrid and Multicloud | 9 | 7 | 2 | 0 |
| 8. Industry Specific | 8 | 4 | 3 | 1 |
| 9. Integration Services | 7 | 6 | 1 | 0 |
| 10. Management Tools | 13 | 10 | 3 | 0 |
| 11. Maps and Geospatial | 2 | 2 | 0 | 0 |
| 12. Media Services | 3 | 3 | 0 | 0 |
| 13. Migration | 10 | 8 | 2 | 0 |
| 14. Networking | 24 | 18 | 5 | 1 |
| 15. Operations | 8 | 7 | 1 | 0 |
| 16. Productivity and Collaboration | 4 | 2 | 2 | 0 |
| 17. Security and Identity | 36 | 31 | 5 | 0 |
| 18. Serverless | 4 | 4 | 0 | 0 |
| 19. Storage | 10 | 8 | 2 | 0 |
| **Total** | **225** | **173** | **47** | **5** |

Each group shares the color material of its corresponding AWS group; this pack adds no new group colors.

## Adding a new service
1. Re-check the official catalog and current deprecation/retirement notices.
2. Select the reuse level per Step 3, then add the service to its group file and the catalog test list.
3. Run `npm test` and `npm run check:browser`.

## Limitations
- Catalog accuracy reflects the lookup date of 2026-12-10; Google may rename or retire services afterward.
- Operating modes, tiers, and sub-features do not get separate drawings (for example, all three Firestore modes share one service entry).
- Google's Web3 category is omitted because its two services were scheduled for shutdown on 2026-12-15.
- Business Intelligence is included under Data Analytics; Distributed Cloud and Hybrid & Multicloud are combined into a single group.
- Drawings do not contain service names; add labels explicitly when composing a scene.
- Modifying a reused AWS or Azure drawing automatically updates the Google Cloud service that references it.

## Changelog
| Date | Issue | Change |
|---|---|---|
| 12/10 | COMP-964 | Initial flow: 225 Google Cloud services (173 reused, 47 adapted, 5 new) |
