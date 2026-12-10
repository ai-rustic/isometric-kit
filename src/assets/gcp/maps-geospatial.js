/**
 * Google Cloud group 11 · Maps and Geospatial – Bản đồ và không gian địa lý.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 */

import { declare } from "./kit.js";
import { awsLocationService } from "../aws/frontend-mobile.js";
import { azurePlanetaryComputerPro } from "../azure/analytics.js";

const { reuse } = declare("maps-geospatial");

/* ---------- services ---------- */

export const gcpEarthEngine = reuse(azurePlanetaryComputerPro, "earth-engine", "Earth Engine", "Analyze satellite and map data", "Phân tích dữ liệu vệ tinh và bản đồ");
export const gcpMapsPlatform = reuse(awsLocationService, "google-maps-platform", "Google Maps Platform", "Maps, routes and places for apps", "Bản đồ và địa điểm cho ứng dụng");

/** The Maps and Geospatial services, in catalog order. */
export const GCP_MAPS_GEOSPATIAL_SERVICES = Object.freeze([
  gcpEarthEngine, gcpMapsPlatform,
]);
