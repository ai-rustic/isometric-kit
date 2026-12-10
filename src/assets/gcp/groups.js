/**
 * The 19 Google Cloud service groups, after the categories of the Google Cloud
 * product menu (https://cloud.google.com/products, read 10/12/2026), in that
 * order. Google lists one product in several categories; here each service
 * sits in one main group. Business Intelligence is part of Data Analytics, and
 * Distributed Cloud shares a group with Hybrid and Multicloud, as in the Google
 * Cloud documentation. Web3 is not listed: its services shut down on 15/12/2026.
 *
 * `key` names the code file (`src/assets/gcp/<key>.js`). Every group has an AWS
 * counterpart and uses the material of that AWS group, so a reused drawing
 * keeps matching its card.
 */
import { GROUP_MATERIALS } from "../../core/group-palette.js";

const G = (no, key, code, name, nameVi, material) => Object.freeze({ no, key, code, name, nameVi, material, color: GROUP_MATERIALS[material] });

export const GCP_GROUPS = Object.freeze([
  G(1, "ai-machine-learning", "AI ML", "AI and Machine Learning", "AI và học máy", "aws-generative-ai"),
  G(2, "compute", "COMPUTE", "Compute", "Điện toán đám mây", "aws-compute"),
  G(3, "containers", "CONTAINERS", "Containers", "Container và Kubernetes", "aws-containers"),
  G(4, "data-analytics", "ANALYTICS", "Data Analytics", "Phân tích dữ liệu", "aws-analytics"),
  G(5, "databases", "DATABASES", "Databases", "Cơ sở dữ liệu", "aws-databases"),
  G(6, "developer-tools", "DEV TOOLS", "Developer Tools", "Công cụ phát triển", "aws-developer-tools"),
  G(7, "hybrid-multicloud", "HYBRID", "Distributed Cloud, Hybrid and Multicloud", "Cloud phân tán, hybrid và multicloud", "aws-hybrid-edge"),
  G(8, "industry-specific", "INDUSTRY", "Industry Specific", "Giải pháp theo ngành", "aws-healthcare"),
  G(9, "integration", "INTEGRATION", "Integration Services", "Tích hợp ứng dụng", "aws-integration"),
  G(10, "management", "MANAGEMENT", "Management Tools", "Quản trị hạ tầng", "aws-management"),
  G(11, "maps-geospatial", "MAPS", "Maps and Geospatial", "Bản đồ và không gian địa lý", "aws-space"),
  G(12, "media-services", "MEDIA", "Media Services", "Truyền thông và video", "aws-media"),
  G(13, "migration", "MIGRATION", "Migration", "Di chuyển lên cloud", "aws-migration"),
  G(14, "networking", "NETWORKING", "Networking", "Mạng", "aws-networking"),
  G(15, "operations", "OPERATIONS", "Operations", "Giám sát và vận hành", "aws-monitoring"),
  G(16, "productivity", "PRODUCTIVITY", "Productivity and Collaboration", "Năng suất và cộng tác", "aws-business-apps"),
  G(17, "security-identity", "SECURITY", "Security and Identity", "Bảo mật và danh tính", "aws-security"),
  G(18, "serverless", "SERVERLESS", "Serverless", "Ứng dụng serverless", "aws-frontend-mobile"),
  G(19, "storage", "STORAGE", "Storage", "Lưu trữ dữ liệu", "aws-storage"),
]);

/** Group by key. Throws on an unknown key so typos fail early. */
export function gcpGroup(key) {
  const g = GCP_GROUPS.find((x) => x.key === key);
  if (!g) throw new Error(`Unknown Google Cloud group: ${key}`);
  return g;
}
