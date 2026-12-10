/**
 * Google Cloud service assets. One file per group (`<group>.js`); this file
 * collects them into one registry. Most services show the drawing of the AWS
 * or Azure service with the same role; `meta.source` says which one. See
 * docs/flows/gcp-service-assets.md.
 *
 * Trademark notice: Google, Google Cloud, and the names of Google products and
 * services are trademarks of Google LLC. All other product names and brands
 * are property of their respective owners. These assets are original
 * procedural illustrations; they contain no Google icon or logo and are not
 * affiliated with or endorsed by Google or any trademark holder.
 */

import { toSVG } from "../../core/scene.js";
import { servicePack } from "../shared/service-kit.js";
import { GCP_GROUPS, gcpGroup } from "./groups.js";
import { GCP_AI_MACHINE_LEARNING_SERVICES } from "./ai-machine-learning.js";
import { GCP_COMPUTE_SERVICES } from "./compute.js";
import { GCP_CONTAINERS_SERVICES } from "./containers.js";
import { GCP_DATA_ANALYTICS_SERVICES } from "./data-analytics.js";
import { GCP_DATABASES_SERVICES } from "./databases.js";
import { GCP_DEVELOPER_TOOLS_SERVICES } from "./developer-tools.js";
import { GCP_HYBRID_MULTICLOUD_SERVICES } from "./hybrid-multicloud.js";
import { GCP_INDUSTRY_SPECIFIC_SERVICES } from "./industry-specific.js";
import { GCP_INTEGRATION_SERVICES } from "./integration.js";
import { GCP_MANAGEMENT_SERVICES } from "./management.js";
import { GCP_MAPS_GEOSPATIAL_SERVICES } from "./maps-geospatial.js";
import { GCP_MEDIA_SERVICES_SERVICES } from "./media-services.js";
import { GCP_MIGRATION_SERVICES } from "./migration.js";
import { GCP_NETWORKING_SERVICES } from "./networking.js";
import { GCP_OPERATIONS_SERVICES } from "./operations.js";
import { GCP_PRODUCTIVITY_SERVICES } from "./productivity.js";
import { GCP_SECURITY_IDENTITY_SERVICES } from "./security-identity.js";
import { GCP_SERVERLESS_SERVICES } from "./serverless.js";
import { GCP_STORAGE_SERVICES } from "./storage.js";

export { GCP_GROUPS, gcpGroup } from "./groups.js";
export { GCP_SPAN, gcpItem } from "./kit.js";
export * from "./ai-machine-learning.js";
export * from "./compute.js";
export * from "./containers.js";
export * from "./data-analytics.js";
export * from "./databases.js";
export * from "./developer-tools.js";
export * from "./hybrid-multicloud.js";
export * from "./industry-specific.js";
export * from "./integration.js";
export * from "./management.js";
export * from "./maps-geospatial.js";
export * from "./media-services.js";
export * from "./migration.js";
export * from "./networking.js";
export * from "./operations.js";
export * from "./productivity.js";
export * from "./security-identity.js";
export * from "./serverless.js";
export * from "./storage.js";

const pack = servicePack({
  provider: "gcp", label: "Google Cloud", groups: GCP_GROUPS, groupOf: gcpGroup,
  lists: {
    "ai-machine-learning": GCP_AI_MACHINE_LEARNING_SERVICES,
    compute: GCP_COMPUTE_SERVICES,
    containers: GCP_CONTAINERS_SERVICES,
    "data-analytics": GCP_DATA_ANALYTICS_SERVICES,
    databases: GCP_DATABASES_SERVICES,
    "developer-tools": GCP_DEVELOPER_TOOLS_SERVICES,
    "hybrid-multicloud": GCP_HYBRID_MULTICLOUD_SERVICES,
    "industry-specific": GCP_INDUSTRY_SPECIFIC_SERVICES,
    integration: GCP_INTEGRATION_SERVICES,
    management: GCP_MANAGEMENT_SERVICES,
    "maps-geospatial": GCP_MAPS_GEOSPATIAL_SERVICES,
    "media-services": GCP_MEDIA_SERVICES_SERVICES,
    migration: GCP_MIGRATION_SERVICES,
    networking: GCP_NETWORKING_SERVICES,
    operations: GCP_OPERATIONS_SERVICES,
    productivity: GCP_PRODUCTIVITY_SERVICES,
    "security-identity": GCP_SECURITY_IDENTITY_SERVICES,
    serverless: GCP_SERVERLESS_SERVICES,
    storage: GCP_STORAGE_SERVICES,
  },
});

/** Every Google Cloud service factory, in catalog order (group, then item). */
export const GCP_SERVICES = pack.services;

/** Services of one group. */
export const gcpServicesOf = pack.servicesOf;

/** Catalog name of a service: `gcp-<group>-<id>`. */
export const gcpAssetName = pack.assetName;

/** Asset sheet entries for the preview page and the SVG export. */
export const GCP_CATALOG = pack.catalog;

/**
 * Standalone SVG of a Google Cloud catalog entry.
 * @param {string} name
 * @param {import("../../core/scene.js").SceneOptions} [opts]
 * @returns {string}
 */
export function gcpAssetSVG(name, opts = {}) {
  const make = pack.entry(name);
  return toSVG(make(), { padding: 16, title: `${make.meta.name} — ${make.meta.descEn}`, idPrefix: `iso-${name}`, ...opts });
}
