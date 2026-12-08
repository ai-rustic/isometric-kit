/**
 * AWS service assets. One file per catalog group (`<group>.js`); this file
 * collects them into one registry.
 *
 * To add a group: write `src/assets/aws/<group>.js` after the Compute
 * template, export it below and add its list to `GROUP_LISTS`.
 */

import { toSVG } from "../../core/scene.js";
import { AWS_GROUPS, awsGroup } from "./groups.js";
import { COMPUTE_SERVICES } from "./compute.js";

export { AWS_GROUPS, awsGroup } from "./groups.js";
export { BASE as AWS_BASE, PROP_SPAN as AWS_PROP_SPAN, AWS_STATUS, awsFrame, awsBase, awsBadge, awsStatusTag } from "./frame.js";
export { service as awsDefineService, variant as awsDefineVariant, reference as awsDefineReference } from "./service.js";
export * as awsProps from "./props.js";
export * from "./compute.js";

/** Service lists by group key. Groups without assets yet are absent. */
const GROUP_LISTS = { compute: COMPUTE_SERVICES };

/** Every AWS service factory, in catalog order (group, then item). */
export const AWS_SERVICES = Object.freeze(AWS_GROUPS.flatMap((g) => GROUP_LISTS[g.key] ?? []));

/** Services of one group (empty when the group has no assets yet). */
export const awsServicesOf = (key) => (awsGroup(key), GROUP_LISTS[key] ?? []);

/** Catalog name of a service: `aws-<group>-<id>`. */
export const awsAssetName = (make) => `aws-${make.meta.group}-${make.meta.id}`;

/** Asset sheet entries for the preview page and the SVG export. */
export const AWS_CATALOG = Object.freeze(Object.fromEntries(AWS_SERVICES.map((make) => [awsAssetName(make), make])));

/**
 * Standalone SVG of an AWS catalog entry.
 * `opts.base: true` draws the group-coloured base; other options go to `toSVG`.
 */
export function awsAssetSVG(name, { base = false, ...opts } = {}) {
  const make = AWS_CATALOG[name];
  if (!make) throw new Error(`Unknown AWS asset: ${name}`);
  return toSVG(make({ base }), { padding: 16, title: `${make.meta.name} — ${make.meta.desc}`, idPrefix: `iso-${name}`, ...opts });
}
