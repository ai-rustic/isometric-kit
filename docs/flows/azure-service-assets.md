# Azure service assets

> Active · Updated 2026-12-10 · COMP-964

## Purpose
This flow gives every Azure service an isometric illustration matching the visual style of the AWS pack. Services with an equivalent role reuse the existing drawing—for example, Azure Virtual Machines reuses Amazon EC2's server drawing. The pack covers 188 services across 19 groups.

## Diagram
```mermaid
flowchart TD
  A["Collect catalog from official Microsoft pages"] --> B["Exclude retired services or services with announced retirement dates"]
  B --> C{"Existing drawing with the same role?"}
  C -- Yes, unused by Azure --> D["Reuse drawing and bind Azure metadata"]
  C -- Similar or already used --> E["Adapt from shared primitives with distinct key details"]
  C -- No --> F["Draw a new prop depicting the function"]
  D --> G["Record original drawing in service metadata"]
  E --> G
  F --> G
  G --> H["Showcase, preview sheet, and static SVG export"]
  H --> I["Run unit tests and browser checks in light and dark themes"]
```

## Steps
1. **Collect catalog** — Sourced from the official Azure products page and Microsoft Learn's "Browse Azure products" directory, preserving official service names.
2. **Exclude retired services** — Cross-checked each service against Azure Updates retirement notices; services with announced retirement dates are excluded.
3. **Choose reuse level** — Inspect the actual rendered artwork before selecting. A reused drawing must accurately convey the function and contain no vendor-specific visual cues; puns tied to AWS naming (such as a beanstalk or lawn) are never reused.
4. **Reuse drawings** — Azure services reference the source drawing via `reuse()` without copying geometry code. Name, description, group, and SVG `data-azure-*` attributes belong to Azure. Each source drawing is reused by at most one Azure service.
5. **Adapt or draw new** — Composed from the library's shared primitives within the standard 56 × 56 footprint, with no pedestal, embedded label, or vendor logo.
6. **Record provenance** — Each service's `meta.source` records its level (`reuse`, `adapted`, or `new`) and the originating service drawing.
7. **Preview and export** — The Azure pack has its own tab in the showcase with search and group filtering, and `npm run export:svg` writes Azure SVGs into a dedicated subdirectory.
8. **Verification** — Automated tests confirm full catalog coverage, zero duplicate drawings within the pack, and unchanged AWS drawing fingerprints.

## Groups and service counts
| Group | Services | Reused | Adapted | New |
|---|---:|---:|---:|---:|
| 1. AI + Machine Learning | 22 | 13 | 8 | 1 |
| 2. Analytics | 14 | 10 | 3 | 1 |
| 3. Compute | 16 | 10 | 6 | 0 |
| 4. Containers | 7 | 5 | 2 | 0 |
| 5. Databases | 12 | 5 | 7 | 0 |
| 6. Developer Tools | 7 | 3 | 3 | 1 |
| 7. DevOps | 10 | 6 | 3 | 1 |
| 8. Hybrid + Multicloud | 7 | 4 | 3 | 0 |
| 9. Identity | 4 | 3 | 1 | 0 |
| 10. Integration | 6 | 4 | 1 | 1 |
| 11. Internet of Things | 5 | 3 | 2 | 0 |
| 12. Management and Governance | 20 | 15 | 5 | 0 |
| 13. Migration | 5 | 5 | 0 | 0 |
| 14. Mobile | 3 | 3 | 0 | 0 |
| 15. Networking | 18 | 13 | 4 | 1 |
| 16. Security | 14 | 9 | 4 | 1 |
| 17. Storage | 13 | 8 | 5 | 0 |
| 18. Virtual Desktop Infrastructure | 1 | 1 | 0 | 0 |
| 19. Web | 4 | 3 | 1 | 0 |
| **Total** | **188** | **123** | **58** | **7** |

Groups with an AWS equivalent share that AWS group's color material. `DevOps` and `Identity` have dedicated provider-neutral group colors.

## Adding a service or a new cloud provider
1. Re-check the official catalog and current retirement notices.
2. Select the reuse level per Step 3, then add the service to its group file and the catalog test list.
3. Place primitives needed across multiple packs in `src/assets/shared/` rather than inside a single group file.
4. New providers reuse the shared `serviceKit` and `servicePack` helpers—only a group registry and per-group modules are required.
5. Run `npm test` and `npm run check:browser`.

## Limitations
- Catalog accuracy reflects the lookup date of 2026-12-10; Microsoft may rename or retire services afterward.
- Microsoft's Media and Mixed Reality categories are omitted because their services were retired or folded into other groups.
- Drawings do not contain service names; add labels explicitly when composing a scene.
- Modifying a reused AWS drawing automatically updates the Azure service that references it.
- Several original Azure drawings are also reused by the Google Cloud pack; if you intentionally modify them, update the recorded drawing fingerprints via `node scripts/snapshot-drawings.mjs`.

## Changelog
| Date | Issue | Change |
|---|---|---|
| 12/10 | COMP-963 | Initial flow: 188 Azure services (123 reused, 58 adapted, 7 new) |
| 12/10 | COMP-964 | Added Azure drawings to the regression fingerprint suite since Google Cloud reuses several of them |
