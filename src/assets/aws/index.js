/**
 * AWS service assets. One file per catalog group (`<group>.js`); this file
 * collects them into one registry.
 *
 * To add a group: write `src/assets/aws/<group>.js` after the Compute
 * template, export it below and add its list to `GROUP_LISTS`.
 *
 * Trademark notice: Amazon Web Services, AWS, and AWS service names are
 * trademarks of Amazon.com, Inc. or its affiliates. All other product names
 * and brands are property of their respective owners. These assets are
 * original procedural illustrations and are not affiliated with or endorsed
 * by Amazon or any trademark holder.
 */

import { toSVG } from "../../core/scene.js";
import { servicePack } from "../shared/service-kit.js";
import { AWS_GROUPS, awsGroup } from "./groups.js";
import { COMPUTE_SERVICES } from "./compute.js";
import { CONTAINERS_SERVICES } from "./containers.js";
import { STORAGE_SERVICES } from "./storage.js";
import { DATABASES_SERVICES } from "./databases.js";
import { NETWORKING_SERVICES } from "./networking.js";
import { GENERATIVE_AI_SERVICES } from "./generative-ai.js";
import { MACHINE_LEARNING_SERVICES } from "./machine-learning.js";
import { ANALYTICS_SERVICES } from "./analytics.js";
import { INTEGRATION_SERVICES } from "./app-integration.js";
import { SECURITY_SERVICES } from "./security.js";
import { CRYPTOGRAPHY_SERVICES } from "./cryptography.js";
import { MANAGEMENT_SERVICES } from "./management.js";
import { MONITORING_SERVICES } from "./monitoring.js";
import { DEVTOOLS_SERVICES } from "./devtools.js";
import { COST_MANAGEMENT_SERVICES } from "./cost-management.js";
import { MIGRATION_SERVICES } from "./migration.js";
import { FRONTEND_MOBILE_SERVICES } from "./frontend-mobile.js";
import { IOT_SERVICES } from "./iot.js";
import { MEDIA_SERVICES } from "./media.js";
import { BUSINESS_APPS_SERVICES } from "./business-apps.js";
import { CUSTOMER_EXPERIENCE_SERVICES } from "./customer-experience.js";
import { END_USER_COMPUTING_SERVICES } from "./end-user-computing.js";
import { HYBRID_EDGE_SERVICES } from "./hybrid-edge.js";
import { HEALTHCARE_SERVICES } from "./healthcare.js";
import { GAME_DEV_SERVICES } from "./game-dev.js";
import { BLOCKCHAIN_SERVICES } from "./blockchain.js";
import { QUANTUM_SERVICES } from "./quantum.js";
import { SATELLITE_SERVICES } from "./satellite.js";
import { ADTECH_SERVICES } from "./adtech.js";
import { SUPPORT_SERVICES } from "./support.js";

export { AWS_GROUPS, awsGroup } from "./groups.js";
export { AWS_SPAN, awsItem } from "./frame.js";
export { service as awsDefineService, reference as awsDefineReference } from "./service.js";
export * as awsProps from "./props.js";
export * from "./compute.js";
export * from "./containers.js";
export * from "./storage.js";
export * from "./databases.js";
export * from "./networking.js";
export * from "./generative-ai.js";
export * from "./machine-learning.js";
export * from "./analytics.js";
export * from "./app-integration.js";
export * from "./security.js";
export * from "./cryptography.js";
export * from "./management.js";
export * from "./monitoring.js";
export * from "./devtools.js";
export * from "./cost-management.js";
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
export * from "./satellite.js";
export * from "./adtech.js";
export * from "./support.js";

/** Service lists by group key. Groups without assets yet are absent. */
const GROUP_LISTS = { compute: COMPUTE_SERVICES, containers: CONTAINERS_SERVICES, storage: STORAGE_SERVICES, databases: DATABASES_SERVICES, networking: NETWORKING_SERVICES,
  "generative-ai": GENERATIVE_AI_SERVICES, "machine-learning": MACHINE_LEARNING_SERVICES,
  analytics: ANALYTICS_SERVICES, integration: INTEGRATION_SERVICES,
  security: SECURITY_SERVICES, cryptography: CRYPTOGRAPHY_SERVICES,
  management: MANAGEMENT_SERVICES, monitoring: MONITORING_SERVICES,
  "developer-tools": DEVTOOLS_SERVICES, "cloud-financial": COST_MANAGEMENT_SERVICES,
  migration: MIGRATION_SERVICES, "frontend-mobile": FRONTEND_MOBILE_SERVICES, iot: IOT_SERVICES, media: MEDIA_SERVICES,
  "business-apps": BUSINESS_APPS_SERVICES, "customer-experience": CUSTOMER_EXPERIENCE_SERVICES,
  "end-user-computing": END_USER_COMPUTING_SERVICES, "hybrid-edge": HYBRID_EDGE_SERVICES,
  healthcare: HEALTHCARE_SERVICES, "game-dev": GAME_DEV_SERVICES, blockchain: BLOCKCHAIN_SERVICES,
  quantum: QUANTUM_SERVICES, space: SATELLITE_SERVICES, adtech: ADTECH_SERVICES,
  "customer-enablement": SUPPORT_SERVICES };

const pack = servicePack({ provider: "aws", label: "AWS", groups: AWS_GROUPS, groupOf: awsGroup, lists: GROUP_LISTS });

/** Every AWS service factory, in catalog order (group, then item). */
export const AWS_SERVICES = pack.services;

/** Services of one group (empty when the group has no assets yet). */
export const awsServicesOf = pack.servicesOf;

/** Catalog name of a service: `aws-<group>-<id>`. */
export const awsAssetName = pack.assetName;

/** Asset sheet entries for the preview page and the SVG export. */
export const AWS_CATALOG = pack.catalog;

/**
 * Standalone SVG of an AWS catalog entry.
 * @param {string} name
 * @param {import("../../core/scene.js").SceneOptions} [opts]
 * @returns {string}
 */
export function awsAssetSVG(name, opts = {}) {
  const make = pack.entry(name);
  return toSVG(make(), { padding: 16, title: `${make.meta.name} — ${make.meta.desc}`, idPrefix: `iso-${name}`, ...opts });
}
