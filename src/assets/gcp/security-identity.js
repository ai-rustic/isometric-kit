/**
 * Google Cloud group 17 · Security and Identity – Bảo mật và danh tính.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder, sphere } from "../../core/shapes.js";
import { server, slab, container } from "../shared/props.js";
import { panel, foot, tick, cross, shield, drum, key, yard, codeSign, tube, box2, dot, line2, fill2, lines, browser, rosette } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsNitroEnclaves } from "../aws/compute.js";
import { awsEksDistro } from "../aws/containers.js";
import { awsAssurance, awsAuditManager, awsCertificateManager, awsGovCloud, awsKms, awsPrivateCa } from "../aws/cryptography.js";
import { amazonWorkSpacesSecureBrowser } from "../aws/end-user-computing.js";
import { awsBedrockGuardrails } from "../aws/generative-ai.js";
import { awsFraudDetector } from "../aws/machine-learning.js";
import { awsCloudTrail, awsControlCatalog, awsHealthDashboard, awsOrganizations, awsUserNotifications } from "../aws/management.js";
import { awsVerifiedAccess, awsVpc } from "../aws/networking.js";
import { awsCognito, awsDetective, awsDirectoryService, awsIam, awsIamAccessAnalyzer, awsMacie, awsSecretsManager, awsSecurityHub, awsSecurityIncidentResponse, awsSigner, awsVerifiedPermissions } from "../aws/security.js";
import { awsIncidentDetection, awsProfessionalServices } from "../aws/support.js";
import { azurePolicy, azureUpdateManager } from "../azure/management.js";
import { azureDefenderEasm } from "../azure/security.js";

const { draw, reuse } = declare("security-identity");
const SE = "aws-security";

function accessApprovalProp(ctx, c) {
  // A request on a screen and two buttons in front of it, yes and no: nothing opens before you press.
  const z = c.z, x = c.x - 13, y = c.y - 15, w = 38, h = 34;
  let out = foot(ctx, { x: x + 8, y: y + 1, w: w - 16, z }) + panel(ctx, { x, y, z: z + 3, w, h, t: 2.4, draw: (W) =>
    box2(ctx, 0, 0, W, 5.6, `${SE}-top`, { rx: 0, sw: 0.9 }) + dot(ctx, 11, 17, 5, "yellow-top", 1) + dot(ctx, 11, 17, 1.6, "paperwhite-top", 0.8) + line2(ctx, "M16 17H31M26 17v4M30.4 17v5", "ink", 3.6) + line2(ctx, "M16 17H30.6M26 17v3.6M30.4 17v4.4", "yellow-top", 1.9) + lines(ctx, 5, 26.5, W - 10, 2, { gap: 3.6, sw: 1.2 }) });
  const button = (cx, cy, m, mark) => roundedBox(ctx, { x: cx - 9, y: cy - 9, z, w: 18, d: 18, h: 4, r: 3, material: "charcoal" }) + cylinder(ctx, { cx, cy, z: z + 4, r: 6.8, h: 4, material: m }) + onFace(ctx, "top", cx, cy, z + 8, mark);
  return out + button(c.x + 10, c.y + 11, "red", cross(ctx, 0, 0, 1.2, "ink", 2)) + button(c.x - 15, c.y + 17, "green", tick(ctx, 0, 0, 1.25, "ink", 2));
}

function binaryAuthorizationProp(ctx, c) {
  // A sealed container passes the checkpoint; the red one without a seal waits in front of the barrier.
  const z = c.z;
  let out = trafficPost(ctx, c.x - 1, c.y - 19, z);
  out += container(ctx, { x: c.x - 27, y: c.y + 2, z, w: 22, d: 15, h: 14, material: "red" });
  out += roundedBox(ctx, { x: c.x - 2.5, y: c.y - 13, z: z + 15, w: 3, d: 38, h: 4, r: 1, material: "paperwhite" }) + onFace(ctx, "right", c.x + 0.5, c.y + 25, z + 19, [3, 14, 25].map((u) => box2(ctx, u, 0, 6, 4, "red-right", { rx: 0, sw: 0.7 })).join(""));
  out += container(ctx, { x: c.x + 8, y: c.y - 14, z, w: 19, d: 17, h: 14, material: "green" });
  return out + rosette(ctx, { ox: c.x + 17, y: c.y + 4, oz: z + 11, r: 5.2, material: "yellow" });
}

/** The checkpoint's post: a box with a green lamp that holds the barrier. */
const trafficPost = (ctx, x, y, z) => roundedBox(ctx, { x: x - 5, y: y - 4, z, w: 11, d: 10, h: 25, r: 1.5, material: "charcoal" }) +
  onFace(ctx, "left", x - 5, y + 6, z + 25, dot(ctx, 5.5, 5, 2.6, "green-top", 0.9)) + sphere(ctx, { cx: x + 0.5, cy: y + 1, cz: z + 27.5, r: 2.8, fill: "yellow-top" });

function assuredOssProp(ctx, c) {
  // A parcel of open code, taped shut, with a shield that says it was checked.
  const z = c.z, x = c.x - 15, y = c.y - 24, w = 40, d = 32, h = 28;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 1.5, material: "orange" });
  out += onFace(ctx, "top", x, y, z + h, box2(ctx, w / 2 - 4, 0, 8, d, "yellow-top", { rx: 0, sw: 0.8 })) + onFace(ctx, "left", x, y + d, z + h, box2(ctx, w / 2 - 4, 0, 8, 7, "yellow-top", { rx: 0, sw: 0.8 }) + codeSign(ctx, w - 12, 17, 4.4, "ink", 2));
  out += roundedBox(ctx, { x: c.x - 24, y: c.y + 12, z, w: 22, d: 10, h: 3, r: 1, material: "charcoal" });
  return out + shield(ctx, { ox: c.x - 13, y: c.y + 14, oz: z + 3, s: 1.3, t: 3.5, material: SE, draw: (W, H) => tick(ctx, W / 2, H * 0.42, 1.7, "ink", 2.6) });
}

function webRiskProp(ctx, c) {
  // A web page with a warning sign in front of it: this link is not safe.
  const z = c.z;
  let out = browser(ctx, { x: c.x - 14, y: c.y - 12, z, w: 41, h: 36, fill: `${SE}-top`, draw: (W) =>
    box2(ctx, 3, 8, W - 6, 5.4, "paperwhite-top", { rx: 2.7, sw: 1 }) + dot(ctx, 7, 10.7, 1.6, "red-top", 0.8) + line2(ctx, `M11 10.7h${W - 21}`, "red-left", 1.4) + box2(ctx, 3, 17, 14, 11, "red-top", { rx: 1, sw: 0.8 }) + lines(ctx, 21, 18.6, W - 25, 4, { gap: 3.6 }) });
  const ox = c.x - 13, y = c.y + 11, b = z + 3;
  out += foot(ctx, { x: ox - 8, y: y + 1, w: 16, z });
  out += slab(ctx, { y, t: 3.4, material: "orange", pts: [[ox - 13, b], [ox + 13, b], [ox + 14, b + 2.4], [ox + 1.6, b + 23], [ox - 1.6, b + 23], [ox - 14, b + 2.4]] });
  return out + onFace(ctx, "left", ox, y + 3.4, b + 23, fill2(ctx, "M0 4L9.6 20H-9.6Z", "yellow-top", 0.9) + line2(ctx, "M0 9v5.4", "ink", 2.4) + dot(ctx, 0, 17.4, 1.3, "ink", 0));
}

function dataBoundaryProp(ctx, c) {
  // Data inside a fenced plot under a flag; the key to it stays outside, with a local partner.
  const z = c.z, x = c.x - 25, y = c.y - 27, w = 52, d = 40;
  const Y = yard(ctx, { x, y, z, w, d, rim: 6, material: SE, floor: "green" });
  let inner = server(ctx, { x: x + 28, y: y + 7, z: z + 2, w: 16, d: 15, h: 26, bays: 3 });
  inner += tube(ctx, [[x + 9, y + 9, z + 2], [x + 9, y + 9, z + 42]], "metal-top", 1.8) + slab(ctx, { y: y + 8, t: 1.4, material: "blue", pts: [[x + 10, z + 29], [x + 27, z + 29], [x + 23, z + 35], [x + 27, z + 41], [x + 10, z + 41]] });
  inner += drum(ctx, { cx: x + 18, cy: y + 25, z: z + 2, r: 9, tiers: 2, th: 7 });
  let out = Y.back + Y.front(inner);
  out += roundedBox(ctx, { x: c.x - 18, y: c.y + 18, z, w: 28, d: 8, h: 3, r: 1, material: "charcoal" });
  return out + key(ctx, { x: c.x - 22, y: c.y + 20, z: z + 3, len: 34, r: 7, t: 3 });
}

/* ---------- services ---------- */

export const gcpIam = reuse(awsIam, "identity-and-access-management", "Identity and Access Management (IAM)", "Who can do what on which resource", "Quản lý danh tính và quyền truy cập");
export const gcpIdentityPlatform = reuse(awsCognito, "identity-platform", "Identity Platform", "Sign-in for your app's customers", "Đăng nhập cho khách hàng của ứng dụng");
export const gcpIdentityAwareProxy = reuse(awsVerifiedAccess, "identity-aware-proxy", "Identity-Aware Proxy", "Open apps by identity, not network", "Truy cập ứng dụng theo danh tính");
export const gcpManagedMicrosoftAd = reuse(awsDirectoryService, "managed-microsoft-ad", "Managed Service for Microsoft Active Directory", "Managed Active Directory", "Active Directory có quản lý");
export const gcpAccessContextManager = reuse(awsVerifiedPermissions, "access-context-manager", "Access Context Manager", "Access rules by attribute", "Quy tắc truy cập theo thuộc tính");
export const gcpAccessApproval = draw("access-approval", "Access Approval", "Approve access to your data first", "Duyệt trước khi cho truy cập dữ liệu", accessApprovalProp, 38, awsVerifiedPermissions);
export const gcpAccessTransparency = reuse(awsCloudTrail, "access-transparency", "Access Transparency", "Log of provider access to your data", "Nhật ký nhà cung cấp truy cập dữ liệu");
export const gcpPolicyIntelligence = reuse(awsIamAccessAnalyzer, "policy-intelligence", "Policy Intelligence", "Understand and tighten access policies", "Phân tích và siết chính sách truy cập");
export const gcpOrganizationPolicy = reuse(azurePolicy, "organization-policy-service", "Organization Policy Service", "Guardrails for the whole organization", "Áp quy định cho toàn tổ chức");
export const gcpResourceManager = reuse(awsOrganizations, "resource-manager", "Resource Manager", "Organize projects and folders", "Tổ chức dự án và thư mục");
export const gcpCloudAssetInventory = reuse(awsControlCatalog, "cloud-asset-inventory", "Cloud Asset Inventory", "Every cloud asset in one list", "Danh sách mọi tài sản cloud");
export const gcpSecurityCommandCenter = reuse(awsSecurityHub, "security-command-center", "Security Command Center", "Central security and risk view", "Quản lý bảo mật tập trung");
export const gcpSecurityOperations = reuse(awsDetective, "google-security-operations", "Google Security Operations", "Detect and investigate threats (SIEM, SOAR)", "Phát hiện và điều tra mối đe dọa");
export const gcpThreatIntelligence = reuse(azureDefenderEasm, "google-threat-intelligence", "Google Threat Intelligence", "Know who is targeting you", "Thông tin về mối đe dọa toàn cầu");
export const gcpManagedDefense = reuse(awsIncidentDetection, "mandiant-managed-defense", "Mandiant Managed Defense", "Experts watch and respond for you", "Chuyên gia giám sát và phản ứng thay bạn");
export const gcpIncidentResponse = reuse(awsSecurityIncidentResponse, "mandiant-incident-response", "Mandiant Incident Response", "Help during a security breach", "Ứng phó khi bị xâm nhập");
export const gcpMandiantConsulting = reuse(awsProfessionalServices, "mandiant-consulting", "Mandiant Consulting", "Security consulting services", "Tư vấn an ninh mạng");
export const gcpCloudKms = reuse(awsKms, "cloud-key-management-service", "Cloud Key Management Service", "Manage encryption keys", "Quản lý khóa mã hóa");
export const gcpSecretManager = reuse(awsSecretsManager, "secret-manager", "Secret Manager", "Store passwords and API keys", "Lưu mật khẩu và khóa API");
export const gcpCertificateAuthorityService = reuse(awsPrivateCa, "certificate-authority-service", "Certificate Authority Service", "Run private certificate authorities", "Cơ quan cấp chứng chỉ riêng");
export const gcpCertificateManager = reuse(awsCertificateManager, "certificate-manager", "Certificate Manager", "Get and manage TLS certificates", "Quản lý chứng chỉ TLS");
export const gcpConfidentialComputing = reuse(awsNitroEnclaves, "confidential-computing", "Confidential Computing", "Keep data encrypted while in use", "Mã hóa dữ liệu khi đang xử lý");
export const gcpSensitiveDataProtection = reuse(awsMacie, "sensitive-data-protection", "Sensitive Data Protection", "Find and mask sensitive data", "Tìm và che dữ liệu nhạy cảm");
export const gcpModelArmor = reuse(awsBedrockGuardrails, "model-armor", "Model Armor", "Safety checks for AI prompts and replies", "Kiểm soát an toàn cho ứng dụng AI");
export const gcpBinaryAuthorization = draw("binary-authorization", "Binary Authorization", "Deploy only trusted containers", "Chỉ triển khai container đã được ký", binaryAuthorizationProp, 36, awsSigner);
export const gcpAssuredOss = draw("assured-open-source-software", "Assured Open Source Software", "Verified open source packages", "Gói mã nguồn mở đã kiểm chứng", assuredOssProp, 36, awsEksDistro);
export const gcpFraudDefense = reuse(awsFraudDetector, "google-cloud-fraud-defense", "Google Cloud Fraud Defense", "Stop bots and online fraud", "Chặn bot và gian lận trực tuyến");
export const gcpWebRisk = draw("web-risk", "Web Risk", "Check links for threats", "Kiểm tra liên kết độc hại", webRiskProp, 40, awsFraudDetector);
export const gcpChromeEnterprisePremium = reuse(amazonWorkSpacesSecureBrowser, "chrome-enterprise-premium", "Chrome Enterprise Premium", "Zero trust access in the browser", "Truy cập Zero Trust qua trình duyệt");
export const gcpAssuredWorkloads = reuse(awsGovCloud, "assured-workloads", "Assured Workloads", "Environments for regulated work", "Môi trường cho ngành có quy định riêng");
export const gcpDataBoundaryPartners = draw("data-boundary-by-partners", "Data Boundary by Partners", "Data sovereignty run by local partners", "Chủ quyền dữ liệu do đối tác vận hành", dataBoundaryProp, 42, awsVpc);
export const gcpAuditManager = reuse(awsAuditManager, "audit-manager", "Audit Manager", "Automate compliance audits", "Tự động hóa kiểm toán tuân thủ");
export const gcpCyberInsuranceHub = reuse(awsAssurance, "cyber-insurance-hub", "Cyber Insurance Hub", "Measure and report cyber risk", "Đo và báo cáo rủi ro an ninh mạng");
export const gcpAdvisoryNotifications = reuse(awsUserNotifications, "advisory-notifications", "Advisory Notifications", "Security and privacy notices", "Thông báo về bảo mật và quyền riêng tư");
export const gcpServiceHealth = reuse(awsHealthDashboard, "personalized-service-health", "Personalized Service Health", "Service disruptions that affect you", "Sự cố dịch vụ có ảnh hưởng đến bạn");
export const gcpUnifiedMaintenance = reuse(azureUpdateManager, "unified-maintenance", "Unified Maintenance", "Central view of updates and patches", "Quản lý tập trung bản cập nhật");

/** The Security and Identity services, in catalog order. */
export const GCP_SECURITY_IDENTITY_SERVICES = Object.freeze([
  gcpIam, gcpIdentityPlatform, gcpIdentityAwareProxy, gcpManagedMicrosoftAd, gcpAccessContextManager,
  gcpAccessApproval, gcpAccessTransparency, gcpPolicyIntelligence, gcpOrganizationPolicy,
  gcpResourceManager, gcpCloudAssetInventory, gcpSecurityCommandCenter, gcpSecurityOperations,
  gcpThreatIntelligence, gcpManagedDefense, gcpIncidentResponse, gcpMandiantConsulting, gcpCloudKms,
  gcpSecretManager, gcpCertificateAuthorityService, gcpCertificateManager, gcpConfidentialComputing,
  gcpSensitiveDataProtection, gcpModelArmor, gcpBinaryAuthorization, gcpAssuredOss, gcpFraudDefense,
  gcpWebRisk, gcpChromeEnterprisePremium, gcpAssuredWorkloads, gcpDataBoundaryPartners, gcpAuditManager,
  gcpCyberInsuranceHub, gcpAdvisoryNotifications, gcpServiceHealth, gcpUnifiedMaintenance,
]);
