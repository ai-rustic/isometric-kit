# Dựng asset dịch vụ Google Cloud

> Đang chạy · Cập nhật 10/12/2026 · COMP-964

## Mục đích
Luồng này cho mỗi dịch vụ Google Cloud một hình isometric, cùng phong cách với bộ AWS và Azure. Dịch vụ có cùng chức năng thì dùng lại hình đã có. Ví dụ: Compute Engine dùng lại hình máy chủ của Amazon EC2. Bộ có 225 dịch vụ trong 19 nhóm.

## Sơ đồ
```mermaid
flowchart TD
  A[Lấy danh mục từ trang chính thức của Google] --> B[Bỏ dịch vụ đã ngừng hoặc đã công bố ngày ngừng]
  B --> C{Bộ AWS hoặc Azure đã có hình cùng chức năng?}
  C -- Có, chưa dịch vụ Google Cloud nào dùng --> D[Dùng lại hình, đổi thông tin sang Google Cloud]
  C -- Gần giống hoặc đã được dùng --> E[Ghép lại từ khối dùng chung, đổi chi tiết chính]
  C -- Không --> F[Vẽ vật mới gợi ý chức năng]
  D --> G[Ghi hình gốc vào thông tin dịch vụ]
  E --> G
  F --> G
  G --> H[Trang trưng bày, trang xem thử, file SVG]
  H --> I[Test và kiểm tra trình duyệt ở theme sáng và tối]
```

## Các bước
1. **Lấy danh mục** — Nguồn là trang sản phẩm Google Cloud và danh sách sản phẩm trong tài liệu Google Cloud. Tên dịch vụ theo tên chính thức mới nhất.
2. **Bỏ dịch vụ đã ngừng** — Đọc trang tài liệu, trang sản phẩm và ghi chú phát hành của dịch vụ. Dịch vụ đã có ngày ngừng thì không vẽ.
3. **Chọn mức** — Xem hình thật trước khi chọn. Hình phải đúng chức năng và không có dấu hiệu riêng của hãng khác.
4. **Dùng lại hình** — Dịch vụ Google Cloud tham chiếu hình gốc, không chép mã. Tên, chức năng, nhóm và thuộc tính trên SVG là của Google Cloud. Một hình gốc chỉ dùng cho một dịch vụ Google Cloud.
5. **Chỉnh hoặc vẽ mới** — Hình ghép từ các khối dùng chung của thư viện. Vật nằm trong ô 56 × 56, không có đế, nhãn tên hoặc logo.
6. **Ghi hình gốc** — Thông tin của mỗi dịch vụ ghi mức (dùng lại, chỉnh, vẽ mới) và tên hình gốc. Hình gốc là hình của bộ đã vẽ ra nó, AWS hoặc Azure.
7. **Xem và xuất** — Bộ Google Cloud có thẻ riêng trên trang trưng bày, có tìm kiếm và lọc theo nhóm. Lệnh xuất SVG tạo một thư mục riêng cho Google Cloud.
8. **Kiểm tra** — Test xác nhận đủ dịch vụ, không có hai hình giống hệt trong bộ, và hình AWS và Azure cũ không đổi.

## Nhóm và số dịch vụ
| Nhóm | Dịch vụ | Dùng lại | Chỉnh | Vẽ mới |
|---|---|---|---|---|
| 1. AI and Machine Learning – AI và học máy | 23 | 15 | 6 | 2 |
| 2. Compute – Điện toán đám mây | 16 | 11 | 5 | 0 |
| 3. Containers – Container và Kubernetes | 5 | 2 | 3 | 0 |
| 4. Data Analytics – Phân tích dữ liệu | 18 | 13 | 4 | 1 |
| 5. Databases – Cơ sở dữ liệu | 9 | 7 | 2 | 0 |
| 6. Developer Tools – Công cụ phát triển | 16 | 15 | 1 | 0 |
| 7. Distributed Cloud, Hybrid and Multicloud – Cloud phân tán, hybrid và multicloud | 9 | 7 | 2 | 0 |
| 8. Industry Specific – Giải pháp theo ngành | 8 | 4 | 3 | 1 |
| 9. Integration Services – Tích hợp ứng dụng | 7 | 6 | 1 | 0 |
| 10. Management Tools – Quản trị hạ tầng | 13 | 10 | 3 | 0 |
| 11. Maps and Geospatial – Bản đồ và không gian địa lý | 2 | 2 | 0 | 0 |
| 12. Media Services – Truyền thông và video | 3 | 3 | 0 | 0 |
| 13. Migration – Di chuyển lên cloud | 10 | 8 | 2 | 0 |
| 14. Networking – Mạng | 24 | 18 | 5 | 1 |
| 15. Operations – Giám sát và vận hành | 8 | 7 | 1 | 0 |
| 16. Productivity and Collaboration – Năng suất và cộng tác | 4 | 2 | 2 | 0 |
| 17. Security and Identity – Bảo mật và danh tính | 36 | 31 | 5 | 0 |
| 18. Serverless – Ứng dụng serverless | 4 | 4 | 0 | 0 |
| 19. Storage – Lưu trữ dữ liệu | 10 | 8 | 2 | 0 |
| **Tổng** | **225** | **173** | **47** | **5** |

Mỗi nhóm dùng màu của nhóm AWS tương đương. Bộ này không thêm màu mới.

## Thêm dịch vụ mới
1. Tra lại danh mục chính thức và thông báo ngừng dịch vụ.
2. Chọn mức theo bước 3. Ghi dịch vụ vào file của nhóm và vào danh mục trong test.
3. Chạy `npm test` và `npm run check:browser`.

## Giới hạn
- Danh mục đúng tại ngày tra cứu 10/12/2026. Google có thể đổi tên hoặc ngừng dịch vụ sau đó.
- Chế độ, phiên bản và tính năng con không có hình riêng. Ví dụ: ba chế độ của Firestore là một dịch vụ.
- Nhóm Web3 của Google không có trong bộ, vì hai dịch vụ của nhóm ngừng ngày 15/12/2026.
- Nhóm Business Intelligence nằm trong nhóm Data Analytics. Nhóm Distributed Cloud và nhóm Hybrid and Multicloud là một nhóm.
- Hình không chứa tên dịch vụ. Người dùng tự thêm nhãn khi ghép cảnh.
- Sửa một hình AWS hoặc Azure đang được dùng lại thì hình Google Cloud cũng đổi theo.

## Lịch sử thay đổi
| Ngày | Issue | Thay đổi |
|---|---|---|
| 10/12 | COMP-964 | Tạo luồng: 225 dịch vụ Google Cloud, 173 hình dùng lại, 47 hình chỉnh, 5 hình vẽ mới |
