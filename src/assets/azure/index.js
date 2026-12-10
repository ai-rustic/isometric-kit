/**
 * Azure service assets. One file per group (`<group>.js`); this file collects
 * them into one registry. Most services show the drawing of the AWS service
 * with the same role; `meta.source` says which one. See
 * docs/flows/azure-service-assets.md.
 *
 * Trademark notice: Microsoft, Azure, and the names of Microsoft products and
 * services are trademarks of the Microsoft group of companies. All other
 * product names and brands are property of their respective owners. These
 * assets are original procedural illustrations; they contain no Microsoft
 * icon or logo and are not affiliated with or endorsed by Microsoft or any
 * trademark holder.
 */

import { toSVG } from "../../core/scene.js";
import { servicePack } from "../shared/service-kit.js";
import { AZURE_GROUPS, azureGroup } from "./groups.js";
import { AZURE_AI_MACHINE_LEARNING_SERVICES } from "./ai-machine-learning.js";
import { AZURE_ANALYTICS_SERVICES } from "./analytics.js";
import { AZURE_COMPUTE_SERVICES } from "./compute.js";
import { AZURE_CONTAINERS_SERVICES } from "./containers.js";
import { AZURE_DATABASES_SERVICES } from "./databases.js";
import { AZURE_DEVELOPER_TOOLS_SERVICES } from "./developer-tools.js";
import { AZURE_DEVOPS_SERVICES } from "./devops.js";
import { AZURE_HYBRID_MULTICLOUD_SERVICES } from "./hybrid-multicloud.js";
import { AZURE_IDENTITY_SERVICES } from "./identity.js";
import { AZURE_INTEGRATION_SERVICES } from "./integration.js";
import { AZURE_IOT_SERVICES } from "./iot.js";
import { AZURE_MANAGEMENT_SERVICES } from "./management.js";
import { AZURE_MIGRATION_SERVICES } from "./migration.js";
import { AZURE_MOBILE_SERVICES } from "./mobile.js";
import { AZURE_NETWORKING_SERVICES } from "./networking.js";
import { AZURE_SECURITY_SERVICES } from "./security.js";
import { AZURE_STORAGE_SERVICES } from "./storage.js";
import { AZURE_VIRTUAL_DESKTOP_SERVICES } from "./virtual-desktop.js";
import { AZURE_WEB_SERVICES } from "./web.js";

export { AZURE_GROUPS, azureGroup } from "./groups.js";
export { AZURE_SPAN, azureItem } from "./kit.js";
export * from "./ai-machine-learning.js";
export * from "./analytics.js";
export * from "./compute.js";
export * from "./containers.js";
export * from "./databases.js";
export * from "./developer-tools.js";
export * from "./devops.js";
export * from "./hybrid-multicloud.js";
export * from "./identity.js";
export * from "./integration.js";
export * from "./iot.js";
export * from "./management.js";
export * from "./migration.js";
export * from "./mobile.js";
export * from "./networking.js";
export * from "./security.js";
export * from "./storage.js";
export * from "./virtual-desktop.js";
export * from "./web.js";

const pack = servicePack({
  provider: "azure", label: "Azure", groups: AZURE_GROUPS, groupOf: azureGroup,
  lists: {
    "ai-machine-learning": AZURE_AI_MACHINE_LEARNING_SERVICES,
    analytics: AZURE_ANALYTICS_SERVICES,
    compute: AZURE_COMPUTE_SERVICES,
    containers: AZURE_CONTAINERS_SERVICES,
    databases: AZURE_DATABASES_SERVICES,
    "developer-tools": AZURE_DEVELOPER_TOOLS_SERVICES,
    devops: AZURE_DEVOPS_SERVICES,
    "hybrid-multicloud": AZURE_HYBRID_MULTICLOUD_SERVICES,
    identity: AZURE_IDENTITY_SERVICES,
    integration: AZURE_INTEGRATION_SERVICES,
    iot: AZURE_IOT_SERVICES,
    management: AZURE_MANAGEMENT_SERVICES,
    migration: AZURE_MIGRATION_SERVICES,
    mobile: AZURE_MOBILE_SERVICES,
    networking: AZURE_NETWORKING_SERVICES,
    security: AZURE_SECURITY_SERVICES,
    storage: AZURE_STORAGE_SERVICES,
    "virtual-desktop": AZURE_VIRTUAL_DESKTOP_SERVICES,
    web: AZURE_WEB_SERVICES,
  },
});

/** Every Azure service factory, in catalog order (group, then item). */
export const AZURE_SERVICES = pack.services;

/** Services of one group. */
export const azureServicesOf = pack.servicesOf;

/** Catalog name of a service: `azure-<group>-<id>`. */
export const azureAssetName = pack.assetName;

/** Asset sheet entries for the preview page and the SVG export. */
export const AZURE_CATALOG = pack.catalog;

/**
 * Standalone SVG of an Azure catalog entry.
 * @param {string} name
 * @param {import("../../core/scene.js").SceneOptions} [opts]
 * @returns {string}
 */
export function azureAssetSVG(name, opts = {}) {
  const make = pack.entry(name);
  return toSVG(make(), { padding: 16, title: `${make.meta.name} — ${make.meta.descEn}`, idPrefix: `iso-${name}`, ...opts });
}
