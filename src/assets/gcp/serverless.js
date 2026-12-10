/**
 * Google Cloud group 18 · Serverless – Ứng dụng serverless.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 */

import { declare } from "./kit.js";
import { awsAppRunner, awsLambda } from "../aws/compute.js";
import { awsAmplify } from "../aws/frontend-mobile.js";
import { awsApiGateway } from "../aws/networking.js";

const { reuse } = declare("serverless");

/* ---------- services ---------- */

export const gcpCloudRun = reuse(awsAppRunner, "cloud-run", "Cloud Run", "Run containers without servers", "Chạy container không cần máy chủ");
export const gcpCloudRunFunctions = reuse(awsLambda, "cloud-run-functions", "Cloud Run functions", "Event-driven serverless functions", "Chạy hàm serverless theo sự kiện");
export const gcpAppEngine = reuse(awsAmplify, "app-engine", "App Engine", "Managed platform for web apps", "Nền tảng chạy ứng dụng web có quản lý");
export const gcpApiGateway = reuse(awsApiGateway, "api-gateway", "API Gateway", "Managed gateway for APIs", "Cổng API có quản lý");

/** The Serverless services, in catalog order. */
export const GCP_SERVERLESS_SERVICES = Object.freeze([
  gcpCloudRun, gcpCloudRunFunctions, gcpAppEngine, gcpApiGateway,
]);
