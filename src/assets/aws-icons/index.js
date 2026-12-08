/**
 * AWS services drawn after their official icons (COMP-939). A second set
 * next to `src/assets/aws/` (drawn after what each service does); both sets
 * share the 30 groups, their colours and the item frame.
 *
 * Only services that have their own icon in the AWS Architecture Icons
 * package get an asset. One file per group (`<group>.js`); this file collects
 * them. To add a group: write `src/assets/aws-icons/<group>.js` after the
 * Compute file, export it below and add its list to `GROUP_LISTS`.
 *
 * AWS service names and icons are trademarks of Amazon. These drawings only
 * redraw the shapes for illustration; no icon file is part of this kit.
 */

import { toSVG } from "../../core/scene.js";
import { AWS_GROUPS, awsGroup } from "../aws/groups.js";
import { ICON_COMPUTE_SERVICES } from "./compute.js";
import { ICON_CONTAINERS_SERVICES } from "./containers.js";

export { AWS_ICON_PACKAGE, iconService as awsDefineIconService } from "./define.js";
export * as awsIconParts from "./parts.js";
export * from "./compute.js";
export * from "./containers.js";

/** Service lists by group key. Groups without icon assets yet are absent. */
const GROUP_LISTS = { compute: ICON_COMPUTE_SERVICES, containers: ICON_CONTAINERS_SERVICES };

/** Every icon-based AWS service factory, in catalog order (group, then item). */
export const AWS_ICON_SERVICES = Object.freeze(AWS_GROUPS.flatMap((g) => GROUP_LISTS[g.key] ?? []));

/** Icon-based services of one group (empty when the group has none yet). */
export const awsIconServicesOf = (key) => (awsGroup(key), GROUP_LISTS[key] ?? []);

/** Catalog name of an icon-based service: `aws-icon-<group>-<id>`. */
export const awsIconAssetName = (make) => `aws-icon-${make.meta.group}-${make.meta.id}`;

/** Asset sheet entries for the preview page and the SVG export. */
export const AWS_ICON_CATALOG = Object.freeze(Object.fromEntries(AWS_ICON_SERVICES.map((make) => [awsIconAssetName(make), make])));

/** Standalone SVG of an icon-based AWS catalog entry. */
export function awsIconAssetSVG(name, opts = {}) {
  const make = AWS_ICON_CATALOG[name];
  if (!make) throw new Error(`Unknown AWS icon asset: ${name}`);
  return toSVG(make(), { padding: 16, title: `${make.meta.name} — ${make.meta.desc}`, idPrefix: `iso-${name}`, ...opts });
}
