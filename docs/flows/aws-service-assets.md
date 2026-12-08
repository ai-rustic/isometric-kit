# Dựng asset dịch vụ AWS

> Đang chạy · Cập nhật 08/12/2026 · COMP-908

## Mục đích
Luồng này vẽ một dịch vụ AWS thành một hình isometric đứng trên nền, như các asset có sẵn. Ví dụ: Lambda là tia chớp trên khối nhỏ, nhãn "Lambda" bên dưới có chấm cam của nhóm Compute. Luồng dùng chung cho cả 30 nhóm trong danh mục.

## Sơ đồ
```mermaid
flowchart TD
  A[Chọn dịch vụ trong danh mục nhóm] --> B{Loại mục?}
  B -- Dịch vụ thường --> C[Vẽ vật đặc trưng mới, tự vẽ, không chép icon AWS]
  B -- Mục ⚪ --> D[Dùng lại vật của dịch vụ chính, thêm huy hiệu và chi tiết nhỏ]
  B -- Đã vẽ ở nhóm trước --> E[Tham chiếu tới asset đã có]
  C --> F{Có bật đế?}
  D --> F
  F -- Không, mặc định --> G[Thêm nhãn tên có chấm màu nhóm, huy hiệu ⚪, thẻ trạng thái 🟡 🟠 🔵 🔴]
  F -- Có --> K[Đặt vật lên đế màu nhóm, có mã nhóm ở mặt trước]
  K --> G
  E --> H[Ghi vào danh sách của nhóm theo thứ tự danh mục]
  G --> H
  H --> I[Trang xem thử hiện thẻ ở theme sáng và tối, lọc theo nhóm]
  I --> J[Test và kiểm tra Chrome headless]
```

## Các bước
1. **Chọn dịch vụ** — Mỗi nhóm có một file mã riêng. Dịch vụ giữ đúng tên và thứ tự trong danh mục.
2. **Dịch vụ thường** — Người vẽ tạo một vật gợi ý chức năng, ví dụ Batch là chồng thùng hàng. Vật nằm trong ô 56 × 56.
3. **Mục ⚪** — Người vẽ dùng lại vật của dịch vụ chính và thêm huy hiệu chấm rỗng. Có thể thêm chi tiết nhỏ, ví dụ ổ khóa cho Nitro Enclaves.
4. **Dịch vụ trùng nhóm** — Dịch vụ đã vẽ ở nhóm số nhỏ hơn thì nhóm sau chỉ tham chiếu. Hình giữ màu đế của nhóm gốc. Thông tin đi kèm ghi nhóm gốc.
5. **Đế (tùy chọn)** — Mặc định không có đế, vật đứng thẳng trên nền. Người dùng bật đế khi cần phân nhóm rõ: đế có màu nhóm, ô lõm chỗ đặt vật và tấm ghi "01 COMPUTE".
6. **Nhãn và thẻ** — Nhãn viên thuốc ghi tên ngắn, có chấm màu nhóm. Huy hiệu ⚪ nằm ở góc phải vật. Thẻ trạng thái nằm ở góc trái, ví dụ "hạn chế" cho mục 🟡.
7. **Danh sách nhóm** — Nhóm mới được ghi vào danh mục chung. Trang xem thử và lệnh xuất SVG tự đọc danh mục này.
8. **Xem và kiểm tra** — Trang xem thử có mục "Dịch vụ AWS", bảng 30 màu nhóm, nút lọc theo nhóm và ô bật/tắt đế. Kiểm tra tự động xác nhận: không cắt khung, chữ nằm gọn trong nhãn, bộ lọc đúng, không lỗi console.

## Hướng dẫn cho nhóm mới
1. Sao chép cấu trúc file Compute: phần vẽ vật, phần khai báo dịch vụ, danh sách nhóm theo thứ tự.
2. Dùng khung chung và màu nhóm có sẵn. Không tạo khung hoặc bảng màu khác. Kiểm tra vật ở cả hai chế độ: có đế và không đế.
3. Dùng các khối dựng sẵn: máy chủ nhỏ, tấm phẳng có độ dày, thùng hàng, container, chip, khối nét đứt.
4. Thêm nhóm vào danh mục chung và vào danh sách tên dịch vụ trong test.
5. Chạy `npm test` và `npm run check:browser`. Đính kèm ảnh sáng và tối lên issue.

## Giới hạn
- Bảng màu phân biệt được 30 nhóm (khác biệt màu tối thiểu khoảng 13), nhưng vài cặp màu gần nhau khi nhìn nhỏ. Khi không có đế, chỉ chấm màu nhỏ cho biết nhóm.
- Tấm phẳng có độ dày chỉ vẽ đúng khi tấm mỏng. Hình lõm dày có thể sai thứ tự che.

## Lịch sử thay đổi
| Ngày | Issue | Thay đổi |
|---|---|---|
| 08/12 | COMP-908 | Bỏ đế mặc định theo quyết định của member. Đế thành tùy chọn. Nhãn tên có chấm màu nhóm |
| 08/12 | COMP-908 | Tạo luồng: khung chung, bảng 30 màu nhóm, 23 asset Compute, mục AWS trên trang xem thử |
