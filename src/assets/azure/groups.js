/**
 * The 19 Azure service groups, after the categories of the Azure product
 * directory (https://azure.microsoft.com/en-us/products/, read 10/12/2026),
 * in that order. Microsoft lists one product in several categories; here
 * each service sits in one main group. The Media and Mixed reality
 * categories hold no service of their own, so they are not listed.
 *
 * `key` names the code file (`src/assets/azure/<key>.js`). A group with an
 * AWS counterpart uses the material of that AWS group, so a reused drawing
 * keeps matching its card; the others use `group-*` materials.
 */
import { GROUP_MATERIALS, EXTRA_GROUP_MATERIALS } from "../../core/group-palette.js";

const COLORS = { ...GROUP_MATERIALS, ...EXTRA_GROUP_MATERIALS };
const G = (no, key, code, name, nameVi, material) => Object.freeze({ no, key, code, name, nameVi, material, color: COLORS[material] });

export const AZURE_GROUPS = Object.freeze([
  G(1, "ai-machine-learning", "AI ML", "AI + Machine Learning", "AI và học máy", "aws-generative-ai"),
  G(2, "analytics", "ANALYTICS", "Analytics", "Phân tích dữ liệu", "aws-analytics"),
  G(3, "compute", "COMPUTE", "Compute", "Điện toán đám mây", "aws-compute"),
  G(4, "containers", "CONTAINERS", "Containers", "Container và Kubernetes", "aws-containers"),
  G(5, "databases", "DATABASES", "Databases", "Cơ sở dữ liệu", "aws-databases"),
  G(6, "developer-tools", "DEV TOOLS", "Developer Tools", "Công cụ phát triển", "aws-developer-tools"),
  G(7, "devops", "DEVOPS", "DevOps", "Quy trình DevOps", "group-devops"),
  G(8, "hybrid-multicloud", "HYBRID", "Hybrid + Multicloud", "Hybrid và multicloud", "aws-hybrid-edge"),
  G(9, "identity", "IDENTITY", "Identity", "Danh tính", "group-identity"),
  G(10, "integration", "INTEGRATION", "Integration", "Tích hợp ứng dụng", "aws-integration"),
  G(11, "iot", "IOT", "Internet of Things", "IoT", "aws-iot"),
  G(12, "management", "MANAGEMENT", "Management and Governance", "Quản trị hạ tầng", "aws-management"),
  G(13, "migration", "MIGRATION", "Migration", "Di chuyển lên cloud", "aws-migration"),
  G(14, "mobile", "MOBILE", "Mobile", "Ứng dụng di động", "aws-customer-experience"),
  G(15, "networking", "NETWORKING", "Networking", "Mạng", "aws-networking"),
  G(16, "security", "SECURITY", "Security", "Bảo mật", "aws-security"),
  G(17, "storage", "STORAGE", "Storage", "Lưu trữ dữ liệu", "aws-storage"),
  G(18, "virtual-desktop", "VDI", "Virtual Desktop Infrastructure", "Máy tính ảo từ xa", "aws-end-user-computing"),
  G(19, "web", "WEB", "Web", "Ứng dụng web", "aws-frontend-mobile"),
]);

/** Group by key. Throws on an unknown key so typos fail early. */
export function azureGroup(key) {
  const g = AZURE_GROUPS.find((x) => x.key === key);
  if (!g) throw new Error(`Unknown Azure group: ${key}`);
  return g;
}
