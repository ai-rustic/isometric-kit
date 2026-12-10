/**
 * Azure group 13 · Migration – Di chuyển lên cloud.
 *
 * `reuse()` shows the drawing of an AWS service with the same role.
 */

import { declare } from "./kit.js";
import { awsDatabaseMigrationService, awsElasticDisasterRecovery, awsTransferFamily, awsTransformMgn } from "../aws/migration.js";
import { awsSnowballEdge } from "../aws/storage.js";

const { reuse } = declare("migration");

export const azureCatalyst = reuse(awsTransformMgn, "catalyst", "Azure Catalyst", "Migrate and modernize with AI", "Di chuyển và hiện đại hóa bằng AI");
export const azureDatabaseMigrationService = reuse(awsDatabaseMigrationService, "database-migration-service", "Azure Database Migration Service", "Move databases to Azure", "Di chuyển cơ sở dữ liệu");
export const azureStorageMover = reuse(awsTransferFamily, "storage-mover", "Azure Storage Mover", "Move files and objects to Azure", "Chuyển file và dữ liệu lên Azure");
export const azureDataBox = reuse(awsSnowballEdge, "data-box", "Azure Data Box", "Offline data transfer device", "Thiết bị chuyển dữ liệu offline");
export const azureSiteRecovery = reuse(awsElasticDisasterRecovery, "site-recovery", "Azure Site Recovery", "Disaster recovery", "Phục hồi sau thảm họa");

/** The Migration services, in catalog order. */
export const AZURE_MIGRATION_SERVICES = Object.freeze([
  azureCatalyst, azureDatabaseMigrationService, azureStorageMover, azureDataBox, azureSiteRecovery,
]);
