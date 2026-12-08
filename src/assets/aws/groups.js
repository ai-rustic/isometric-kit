/**
 * The 30 AWS service groups of the catalog (08/12/2026), in catalog order.
 * `key` names the material (`aws-<key>`) and the code file
 * (`src/assets/aws/<key>.js`). `code` is the short text printed on the base.
 */
import { GROUP_MATERIALS } from "../../core/group-palette.js";

const G = (no, key, code, name, nameVi) => Object.freeze({ no, key, code, name, nameVi, material: `aws-${key}`, color: GROUP_MATERIALS[`aws-${key}`] });

export const AWS_GROUPS = Object.freeze([
  G(1, "compute", "COMPUTE", "Compute", "Điện toán đám mây"),
  G(2, "containers", "CONTAINERS", "Containers", "Container và Kubernetes"),
  G(3, "storage", "STORAGE", "Storage", "Lưu trữ dữ liệu"),
  G(4, "databases", "DATABASES", "Databases", "Cơ sở dữ liệu"),
  G(5, "networking", "NETWORKING", "Networking & Content Delivery", "Mạng và phân phối nội dung"),
  G(6, "generative-ai", "GEN AI", "Artificial Intelligence & Generative AI", "Trí tuệ nhân tạo tạo sinh"),
  G(7, "machine-learning", "ML", "Machine Learning & Cognitive Services", "Học máy và AI chuyên biệt"),
  G(8, "analytics", "ANALYTICS", "Analytics & Big Data", "Phân tích dữ liệu lớn"),
  G(9, "integration", "INTEGRATION", "Application Integration", "Tích hợp ứng dụng"),
  G(10, "security", "SECURITY", "Security, Identity & Access Management", "Bảo mật và danh tính"),
  G(11, "cryptography", "CRYPTO", "Cryptography & Compliance", "Mã hóa và tuân thủ"),
  G(12, "management", "MANAGEMENT", "Management & Governance", "Quản trị hạ tầng"),
  G(13, "monitoring", "MONITORING", "Monitoring & Observability", "Giám sát hệ thống"),
  G(14, "developer-tools", "DEV TOOLS", "Developer Tools & DevOps", "Công cụ phát triển"),
  G(15, "cloud-financial", "FINOPS", "Cloud Financial Management", "Quản lý chi phí cloud"),
  G(16, "migration", "MIGRATION", "Migration & Modernization", "Di chuyển và hiện đại hóa"),
  G(17, "frontend-mobile", "WEB MOBILE", "Frontend Web & Mobile", "Phát triển Web và Mobile"),
  G(18, "iot", "IOT", "Internet of Things", "IoT"),
  G(19, "media", "MEDIA", "Media Services", "Truyền thông và video"),
  G(20, "business-apps", "BUSINESS", "Business Applications", "Ứng dụng doanh nghiệp"),
  G(21, "customer-experience", "CX", "Customer Experience", "Trải nghiệm khách hàng"),
  G(22, "end-user-computing", "EUC", "End User Computing", "Máy tính và ứng dụng từ xa"),
  G(23, "hybrid-edge", "HYBRID EDGE", "Hybrid Cloud, Multicloud & Edge Computing", "Hybrid, multicloud và edge"),
  G(24, "healthcare", "HEALTH", "Healthcare & Life Sciences", "Y tế và khoa học sự sống"),
  G(25, "game-dev", "GAME DEV", "Game Development", "Phát triển trò chơi"),
  G(26, "blockchain", "BLOCKCHAIN", "Blockchain", "Blockchain"),
  G(27, "quantum", "QUANTUM", "Quantum Computing", "Điện toán lượng tử"),
  G(28, "space", "SPACE", "Satellite & Space", "Vệ tinh và không gian"),
  G(29, "adtech", "ADTECH", "Advertising & Marketing Technology", "Quảng cáo và marketing"),
  G(30, "customer-enablement", "SUPPORT", "Customer Enablement, Support & Professional Services", "Hỗ trợ và dịch vụ chuyên nghiệp"),
]);

/** Group by key. Throws on an unknown key so typos fail early. */
export function awsGroup(key) {
  const g = AWS_GROUPS.find((x) => x.key === key);
  if (!g) throw new Error(`Unknown AWS group: ${key}`);
  return g;
}
