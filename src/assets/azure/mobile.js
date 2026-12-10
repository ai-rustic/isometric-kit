/**
 * Azure group 14 · Mobile – Ứng dụng di động.
 *
 * `reuse()` shows the drawing of an AWS service with the same role.
 */

import { declare } from "./kit.js";
import { awsEndUserMessaging, awsEndUserMessagingPush } from "../aws/customer-experience.js";
import { awsLocationService } from "../aws/frontend-mobile.js";

const { reuse } = declare("mobile");

export const azureNotificationHubs = reuse(awsEndUserMessagingPush, "notification-hubs", "Azure Notification Hubs", "Push notifications to any device", "Gửi thông báo đẩy");
export const azureMaps = reuse(awsLocationService, "maps", "Azure Maps", "Maps and location data", "Bản đồ và dữ liệu vị trí");
export const azureCommunicationServices = reuse(awsEndUserMessaging, "communication-services", "Azure Communication Services", "Chat, voice and messaging APIs", "API trò chuyện, gọi và nhắn tin");

/** The Mobile services, in catalog order. */
export const AZURE_MOBILE_SERVICES = Object.freeze([
  azureNotificationHubs, azureMaps, azureCommunicationServices,
]);
