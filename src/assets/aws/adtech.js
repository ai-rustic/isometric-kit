/**
 * Group 29 · Advertising & Marketing Technology – Quảng cáo và marketing (5 items).
 *
 * Every item of this group was drawn in an earlier group, so this file holds
 * references only: Clean Rooms, Clean Rooms ML and Entity Resolution
 * (group 8), RTB Fabric (group 5), MediaTailor (group 19). Each one keeps the
 * drawing and the id of its first group and gets the description of this group.
 */

import { reference } from "./service.js";
import { awsCleanRooms, awsCleanRoomsMl, awsEntityResolution } from "./analytics.js";
import { awsRtbFabric } from "./networking.js";
import { awsElementalMediaTailor } from "./media.js";

const group = "adtech";

/** The 5 Advertising & Marketing Technology items, in catalog order. */
export const ADTECH_SERVICES = Object.freeze([
  reference(awsCleanRooms, { group, desc: "Hợp tác phân tích dữ liệu quảng cáo" }),
  reference(awsCleanRoomsMl, { group, desc: "ML bảo vệ dữ liệu giữa các bên" }),
  reference(awsEntityResolution, { group, desc: "Đối sánh danh tính khách hàng" }),
  reference(awsRtbFabric, { group, desc: "Real-time bidding" }),
  reference(awsElementalMediaTailor, { group, desc: "Chèn quảng cáo video" }),
]);
