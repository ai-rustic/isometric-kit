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
import { ICON_STORAGE_SERVICES } from "./storage.js";
import { ICON_DATABASES_SERVICES } from "./databases.js";
import { ICON_NETWORKING_SERVICES } from "./networking.js";
import { ICON_GENERATIVE_AI_SERVICES } from "./generative-ai.js";
import { ICON_MACHINE_LEARNING_SERVICES } from "./machine-learning.js";
import { ICON_ANALYTICS_SERVICES } from "./analytics.js";
import { ICON_INTEGRATION_SERVICES } from "./integration.js";
import { ICON_SECURITY_SERVICES } from "./security.js";
import { ICON_CRYPTOGRAPHY_SERVICES } from "./cryptography.js";
import { ICON_MANAGEMENT_SERVICES } from "./management.js";
import { ICON_MONITORING_SERVICES } from "./monitoring.js";
import { ICON_DEVELOPER_TOOLS_SERVICES } from "./developer-tools.js";
import { ICON_CLOUD_FINANCIAL_SERVICES } from "./cloud-financial.js";
import { ICON_MIGRATION_SERVICES } from "./migration.js";
import { ICON_FRONTEND_MOBILE_SERVICES } from "./frontend-mobile.js";
import { ICON_IOT_SERVICES } from "./iot.js";
import { ICON_MEDIA_SERVICES } from "./media.js";
import { ICON_BUSINESS_APPS_SERVICES } from "./business-apps.js";
import { ICON_CUSTOMER_EXPERIENCE_SERVICES } from "./customer-experience.js";
import { ICON_END_USER_COMPUTING_SERVICES } from "./end-user-computing.js";
import { ICON_HYBRID_EDGE_SERVICES } from "./hybrid-edge.js";
import { ICON_HEALTHCARE_SERVICES } from "./healthcare.js";
import { ICON_GAME_DEV_SERVICES } from "./game-dev.js";
import { ICON_BLOCKCHAIN_SERVICES } from "./blockchain.js";
import { ICON_QUANTUM_SERVICES } from "./quantum.js";
import { ICON_SPACE_SERVICES } from "./space.js";
import { ICON_CUSTOMER_ENABLEMENT_SERVICES } from "./customer-enablement.js";

export { AWS_ICON_PACKAGE, AWS_ICON_MAX_PROP_H, iconService as awsDefineIconService } from "./define.js";
export * as awsIconParts from "./parts.js";
export * from "./compute.js";
export * from "./containers.js";
export * from "./storage.js";
export * from "./databases.js";
export * from "./networking.js";
export * from "./generative-ai.js";
export * from "./machine-learning.js";
export * from "./analytics.js";
export * from "./integration.js";
export * from "./security.js";
export * from "./cryptography.js";
export * from "./management.js";
export * from "./monitoring.js";
export * from "./developer-tools.js";
export * from "./cloud-financial.js";
export * from "./migration.js";
export * from "./frontend-mobile.js";
export * from "./iot.js";
export * from "./media.js";
export * from "./business-apps.js";
export * from "./customer-experience.js";
export * from "./end-user-computing.js";
export * from "./hybrid-edge.js";
export * from "./healthcare.js";
export * from "./game-dev.js";
export * from "./blockchain.js";
export * from "./quantum.js";
export * from "./space.js";
export * from "./customer-enablement.js";

/** Service lists by group key. Groups without icon assets yet are absent. */
const GROUP_LISTS = {
  "compute": ICON_COMPUTE_SERVICES,
  "containers": ICON_CONTAINERS_SERVICES,
  "storage": ICON_STORAGE_SERVICES,
  "databases": ICON_DATABASES_SERVICES,
  "networking": ICON_NETWORKING_SERVICES,
  "generative-ai": ICON_GENERATIVE_AI_SERVICES,
  "machine-learning": ICON_MACHINE_LEARNING_SERVICES,
  "analytics": ICON_ANALYTICS_SERVICES,
  "integration": ICON_INTEGRATION_SERVICES,
  "security": ICON_SECURITY_SERVICES,
  "cryptography": ICON_CRYPTOGRAPHY_SERVICES,
  "management": ICON_MANAGEMENT_SERVICES,
  "monitoring": ICON_MONITORING_SERVICES,
  "developer-tools": ICON_DEVELOPER_TOOLS_SERVICES,
  "cloud-financial": ICON_CLOUD_FINANCIAL_SERVICES,
  "migration": ICON_MIGRATION_SERVICES,
  "frontend-mobile": ICON_FRONTEND_MOBILE_SERVICES,
  "iot": ICON_IOT_SERVICES,
  "media": ICON_MEDIA_SERVICES,
  "business-apps": ICON_BUSINESS_APPS_SERVICES,
  "customer-experience": ICON_CUSTOMER_EXPERIENCE_SERVICES,
  "end-user-computing": ICON_END_USER_COMPUTING_SERVICES,
  "hybrid-edge": ICON_HYBRID_EDGE_SERVICES,
  "healthcare": ICON_HEALTHCARE_SERVICES,
  "game-dev": ICON_GAME_DEV_SERVICES,
  "blockchain": ICON_BLOCKCHAIN_SERVICES,
  "quantum": ICON_QUANTUM_SERVICES,
  "space": ICON_SPACE_SERVICES,
  "customer-enablement": ICON_CUSTOMER_ENABLEMENT_SERVICES,
};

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
