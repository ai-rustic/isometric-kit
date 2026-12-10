/**
 * Google Cloud group 6 · Developer Tools – Công cụ phát triển.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox } from "../../core/shapes.js";
import { crate } from "../shared/props.js";
import { tick, shield, dot, line2 } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsCli, awsCloud9, awsCodeArtifact, awsCodeBuild, awsCodeCommit, awsCodeConnections, awsCodeDeploy, awsCodePipeline, awsInfrastructureComposer, awsSdks } from "../aws/devtools.js";
import { awsDeviceFarm } from "../aws/frontend-mobile.js";
import { awsCloudFormation, awsResourceGroups } from "../aws/management.js";
import { awsInspector } from "../aws/security.js";
import { azureServiceFabric } from "../azure/compute.js";
import { azureVisualStudioCode } from "../azure/developer-tools.js";

const { draw, reuse } = declare("developer-tools");
const DT = "aws-developer-tools";

function softwareSupplyChainProp(ctx, c) {
  // Parcels ride a belt through a gate with a shield on it; they come out sealed.
  const z = c.z, y = c.y + 2, d = 18;
  let out = roundedBox(ctx, { x: c.x - 27, y, z, w: 54, d, h: 5, r: 2, material: "charcoal" });
  out += onFace(ctx, "top", c.x - 27, y, z + 5, line2(ctx, "M6 2V16M14 2V16M22 2V16M30 2V16M38 2V16M46 2V16", "metal-top", 0.8, 0.5));
  const gx = c.x - 4, back = roundedBox(ctx, { x: gx, y: y - 5, z, w: 8, d: 5, h: 25, r: 1, material: DT });
  out = back + out + crate(ctx, { x: c.x - 24, y: y + 3, z: z + 5, s: 12, material: "orange" });
  // The gate's beam, its front leg and the shield.
  out += roundedBox(ctx, { x: gx, y: y - 5, z: z + 25, w: 8, d: d + 10, h: 6, r: 1, material: DT }) + roundedBox(ctx, { x: gx, y: y + d, z, w: 8, d: 5, h: 25, r: 1, material: DT });
  out += crate(ctx, { x: c.x + 12, y: y + 3, z: z + 5, s: 12, material: "green" }) + onFace(ctx, "left", c.x + 12, y + 15, z + 17, dot(ctx, 6, 6, 4.4, "paperwhite-top", 0.9) + tick(ctx, 6, 6, 0.8));
  return out + shield(ctx, { ox: gx + 4, y: y + d + 5, oz: z + 13, s: 1.05, t: 2.5, material: "teal", draw: (W, H) => tick(ctx, W / 2, H * 0.42, 1.3, "paperwhite-top", 2.2) });
}

/* ---------- services ---------- */

export const gcpArtifactRegistry = reuse(awsCodeArtifact, "artifact-registry", "Artifact Registry", "Store packages and container images", "Kho gói phần mềm và image container");
export const gcpArtifactAnalysis = reuse(awsInspector, "artifact-analysis", "Artifact Analysis", "Scan artifacts for vulnerabilities", "Quét lỗ hổng trong gói phần mềm");
export const gcpCloudBuild = reuse(awsCodeBuild, "cloud-build", "Cloud Build", "Continuous integration and builds", "Build và kiểm thử tự động");
export const gcpCloudDeploy = reuse(awsCodeDeploy, "cloud-deploy", "Cloud Deploy", "Continuous delivery to GKE and Cloud Run", "Triển khai liên tục lên GKE và Cloud Run");
export const gcpCloudCode = reuse(azureVisualStudioCode, "cloud-code", "Cloud Code", "IDE extensions for cloud apps", "Tiện ích IDE cho ứng dụng cloud");
export const gcpCloudSdk = reuse(awsSdks, "cloud-sdk", "Google Cloud SDK", "Libraries and tools for Google Cloud", "Thư viện và công cụ cho Google Cloud");
export const gcpGcloudCli = reuse(awsCli, "gcloud-cli", "Google Cloud CLI", "Command-line tool for Google Cloud", "Công cụ dòng lệnh của Google Cloud");
export const gcpCloudWorkstations = reuse(awsCloud9, "cloud-workstations", "Cloud Workstations", "Managed development environments", "Môi trường lập trình có quản lý");
export const gcpInfrastructureManager = reuse(awsCloudFormation, "infrastructure-manager", "Infrastructure Manager", "Deploy infrastructure with Terraform", "Triển khai hạ tầng bằng Terraform");
export const gcpSecureSourceManager = reuse(awsCodeCommit, "secure-source-manager", "Secure Source Manager", "Managed private Git repositories", "Kho mã Git riêng có quản lý");
export const gcpDeveloperConnect = reuse(awsCodeConnections, "developer-connect", "Developer Connect", "Connect source code platforms", "Kết nối nền tảng mã nguồn");
export const gcpDeveloperDevicePlatform = reuse(awsDeviceFarm, "developer-device-platform", "Developer Device Platform", "Test on remote physical devices", "Kiểm thử trên thiết bị thật từ xa");
export const gcpApplicationDesignCenter = reuse(awsInfrastructureComposer, "application-design-center", "Application Design Center", "Design application architecture visually", "Thiết kế kiến trúc ứng dụng trực quan");
export const gcpAppHub = reuse(awsResourceGroups, "app-hub", "App Hub", "See resources grouped by application", "Xem tài nguyên theo từng ứng dụng");
export const gcpServiceInfrastructure = reuse(azureServiceFabric, "service-infrastructure", "Service Infrastructure", "Foundation to build and run services", "Nền tảng để dựng và vận hành dịch vụ");
export const gcpSoftwareSupplyChainSecurity = draw("software-supply-chain-security", "Software supply chain security", "Protect code from source to production", "Bảo vệ phần mềm từ mã nguồn đến vận hành", softwareSupplyChainProp, 36, awsCodePipeline);

/** The Developer Tools services, in catalog order. */
export const GCP_DEVELOPER_TOOLS_SERVICES = Object.freeze([
  gcpArtifactRegistry, gcpArtifactAnalysis, gcpCloudBuild, gcpCloudDeploy, gcpCloudCode, gcpCloudSdk,
  gcpGcloudCli, gcpCloudWorkstations, gcpInfrastructureManager, gcpSecureSourceManager,
  gcpDeveloperConnect, gcpDeveloperDevicePlatform, gcpApplicationDesignCenter, gcpAppHub,
  gcpServiceInfrastructure, gcpSoftwareSupplyChainSecurity,
]);
