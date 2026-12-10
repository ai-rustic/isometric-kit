# Dựng asset dịch vụ Azure

> Đang chạy · Cập nhật 10/12/2026 · COMP-964

## Mục đích
Luồng này cho mỗi dịch vụ Azure một hình isometric, cùng phong cách với bộ AWS. Dịch vụ có cùng chức năng thì dùng lại hình đã có. Ví dụ: Azure Virtual Machines dùng lại hình máy chủ của Amazon EC2. Bộ có 188 dịch vụ trong 19 nhóm.

## Sơ đồ
```mermaid
flowchart TD
  A[Lấy danh mục từ trang chính thức của Microsoft] --> B[Bỏ dịch vụ đã ngừng hoặc đã công bố ngày ngừng]
  B --> C{Đã có hình cùng chức năng?}
  C -- Có, chưa dịch vụ Azure nào dùng --> D[Dùng lại hình, đổi thông tin sang Azure]
  C -- Gần giống hoặc đã được dùng --> E[Ghép lại từ khối dùng chung, đổi chi tiết chính]
  C -- Không --> F[Vẽ vật mới gợi ý chức năng]
  D --> G[Ghi hình gốc vào thông tin dịch vụ]
  E --> G
  F --> G
  G --> H[Trang trưng bày, trang xem thử, file SVG]
  H --> I[Test và kiểm tra trình duyệt ở theme sáng và tối]
```

## Các bước
1. **Lấy danh mục** — Nguồn là trang sản phẩm Azure và mục "Browse Azure products" của Microsoft Learn. Dịch vụ giữ tên chính thức.
2. **Bỏ dịch vụ đã ngừng** — Đối chiếu từng dịch vụ với thông báo ngừng trên Azure Updates. Dịch vụ đã có ngày ngừng thì không vẽ.
3. **Chọn mức** — Xem hình thật trước khi chọn. Hình phải đúng chức năng và không có dấu hiệu riêng của hãng khác. Hình chơi chữ theo tên AWS, như cây đậu hoặc bãi cỏ, không được dùng lại.
4. **Dùng lại hình** — Dịch vụ Azure tham chiếu hình gốc, không chép mã. Tên, chức năng, nhóm và thuộc tính trên SVG là của Azure. Một hình gốc chỉ dùng cho một dịch vụ Azure.
5. **Chỉnh hoặc vẽ mới** — Hình ghép từ các khối dùng chung của thư viện. Vật nằm trong ô 56 × 56, không có đế, nhãn tên hoặc logo.
6. **Ghi hình gốc** — Thông tin của mỗi dịch vụ ghi mức (dùng lại, chỉnh, vẽ mới) và tên hình gốc.
7. **Xem và xuất** — Bộ Azure có thẻ riêng trên trang trưng bày, có tìm kiếm và lọc theo nhóm. Lệnh xuất SVG tạo một thư mục riêng cho Azure.
8. **Kiểm tra** — Test xác nhận đủ dịch vụ, không có hai hình giống hệt trong bộ, và hình AWS cũ không đổi.

## Nhóm và số dịch vụ
| Nhóm | Dịch vụ | Dùng lại | Chỉnh | Vẽ mới |
|---|---|---|---|---|
| 1. AI + Machine Learning – AI và học máy | 22 | 13 | 8 | 1 |
| 2. Analytics – Phân tích dữ liệu | 14 | 10 | 3 | 1 |
| 3. Compute – Điện toán đám mây | 16 | 10 | 6 | 0 |
| 4. Containers – Container và Kubernetes | 7 | 5 | 2 | 0 |
| 5. Databases – Cơ sở dữ liệu | 12 | 5 | 7 | 0 |
| 6. Developer Tools – Công cụ phát triển | 7 | 3 | 3 | 1 |
| 7. DevOps – Quy trình DevOps | 10 | 6 | 3 | 1 |
| 8. Hybrid + Multicloud – Hybrid và multicloud | 7 | 4 | 3 | 0 |
| 9. Identity – Danh tính | 4 | 3 | 1 | 0 |
| 10. Integration – Tích hợp ứng dụng | 6 | 4 | 1 | 1 |
| 11. Internet of Things – IoT | 5 | 3 | 2 | 0 |
| 12. Management and Governance – Quản trị hạ tầng | 20 | 15 | 5 | 0 |
| 13. Migration – Di chuyển lên cloud | 5 | 5 | 0 | 0 |
| 14. Mobile – Ứng dụng di động | 3 | 3 | 0 | 0 |
| 15. Networking – Mạng | 18 | 13 | 4 | 1 |
| 16. Security – Bảo mật | 14 | 9 | 4 | 1 |
| 17. Storage – Lưu trữ dữ liệu | 13 | 8 | 5 | 0 |
| 18. Virtual Desktop Infrastructure – Máy tính ảo từ xa | 1 | 1 | 0 | 0 |
| 19. Web – Ứng dụng web | 4 | 3 | 1 | 0 |
| **Tổng** | **188** | **123** | **58** | **7** |

Nhóm tương đương với AWS dùng cùng màu với nhóm AWS đó. Nhóm DevOps và Danh tính có màu riêng.

## Thêm dịch vụ hoặc nhà cung cấp mới
1. Tra lại danh mục chính thức và danh sách dịch vụ đã ngừng.
2. Chọn mức theo bước 3. Ghi dịch vụ vào file của nhóm và vào danh mục trong test.
3. Khối vẽ cần cho nhiều bộ thì đặt ở chỗ dùng chung, không đặt trong file của một nhóm.
4. Nhà cung cấp mới dùng lại cơ chế khai báo dịch vụ chung. Chỉ cần thêm danh sách nhóm và các file nhóm.
5. Chạy `npm test` và `npm run check:browser`.

## Giới hạn
- Danh mục đúng tại ngày tra cứu 10/12/2026. Microsoft có thể đổi tên hoặc ngừng dịch vụ sau đó.
- Nhóm Media và Mixed reality của Microsoft không có trong bộ, vì dịch vụ của hai nhóm đã ngừng hoặc đã nằm ở nhóm khác.
- Hình không chứa tên dịch vụ. Người dùng tự thêm nhãn khi ghép cảnh.
- Sửa một hình AWS đang được dùng lại thì hình Azure cũng đổi theo.
- Một số hình riêng của Azure cũng được bộ Google Cloud dùng lại. Đổi các hình đó có chủ đích thì ghi lại dấu vân tay hình.

## Lịch sử thay đổi
| Ngày | Issue | Thay đổi |
|---|---|---|
| 10/12 | COMP-963 | Tạo luồng: 188 dịch vụ Azure, 123 hình dùng lại, 58 hình chỉnh, 7 hình vẽ mới |
| 10/12 | COMP-964 | Test so hình cũ bao gồm cả hình Azure, vì bộ Google Cloud dùng lại một số hình này |
