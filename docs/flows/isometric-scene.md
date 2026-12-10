# Dựng cảnh isometric

> Đang chạy · Cập nhật 10/12/2026 · COMP-959

## Mục đích
Luồng này biến một danh sách vật (máy chủ, ngân hàng, nhân vật, nhãn, mũi tên) thành một hình SVG hoàn chỉnh. Ví dụ: cảnh “người dùng gửi thư qua máy chủ tới ngân hàng” có 3 bước, người xem bấm Trước/Sau để xem.

## Sơ đồ
```mermaid
flowchart TD
  A[Người dùng tạo các vật và đặt vị trí trong không gian] --> B[Đo khung: chiếu mọi góc của mọi vật lên màn hình]
  B --> C[Căn khung: thêm lề, đặt gốc toạ độ]
  C --> D[Xếp thứ tự vẽ: vật xa vẽ trước, vật gần vẽ sau]
  D --> E[Vẽ theo lớp: bóng và đường trên nền, rồi khối, rồi nhãn]
  E --> F[Tô màu: biến CSS theo theme hoặc mã màu cố định]
  F --> G[Xuất chuỗi SVG]
  G --> H{Cảnh nhiều bước?}
  H -- Không --> I[Dùng ngay trong trang hoặc lưu file .svg]
  H -- Có --> J[Trình chạy bước hiện vật của bước, di chuyển thư, đổi chú thích]
```

## Các bước
1. **Tạo các vật** — Mỗi asset là một hàm. Hàm nhận vị trí và tuỳ chọn, trả về một vật có hộp bao trong không gian.
2. **Đo khung** — Hệ thống chiếu 8 góc hộp bao của mọi vật lên màn hình theo góc 30°. Vật có di chuyển qua các bước thì đo cả các vị trí đó.
3. **Căn khung** — Hệ thống thêm lề quanh vùng đã đo và đặt gốc toạ độ. Nhờ vậy không vật nào bị cắt khung, và mọi bước của một cảnh có cùng kích thước.
4. **Xếp thứ tự vẽ** — Hai vật chồng nhau trên màn hình thì vật nằm hẳn về phía người xem (theo trục x, y hoặc z) được vẽ sau. Vật không chồng nhau giữ thứ tự theo khoảng cách.
5. **Vẽ theo lớp** — Lớp nền gồm lưới mờ, bóng đổ và mũi tên. Lớp giữa gồm các khối đã xếp. Lớp trên cùng gồm nhãn viên thuốc, để nhãn không bị che.
6. **Tô màu** — Trong trang web, màu là biến CSS, nên đổi theme sáng/tối không cần vẽ lại. Khi xuất file tĩnh, màu là mã cố định của theme đã chọn.
7. **Xuất SVG** — Kết quả là một chuỗi SVG có tiêu đề cho trình đọc màn hình. File tĩnh đúng chuẩn XML, nên mở được bằng thẻ ảnh và phần mềm vẽ.
8. **Chạy nhiều bước** — Trình chạy bước thêm tiêu đề, chú thích và nút Trước/Sau. Mỗi lần đổi bước, vật của bước đó hiện dần, thư trượt tới vị trí mới. Máy đặt chế độ giảm chuyển động thì mọi chuyển động tắt.

## Giới hạn
- Thứ tự vẽ dựa trên hộp bao. Hai vật có hộp bao giao nhau được xếp theo tâm, có thể sai ở ca hiếm.
- File SVG tĩnh không nhúng font. Máy không có JetBrains Mono sẽ dùng font monospace khác.

## Lịch sử thay đổi
| Ngày | Issue | Thay đổi |
|---|---|---|
| 10/12 | COMP-959 | Sửa lỗi 56 hình xuất ra file sai chuẩn XML. Test kiểm tra mọi file xuất ra ở cả hai theme |
| 08/12 | COMP-898 | Tạo luồng: lõi vẽ, asset mẫu, cảnh 3 bước, trang xem thử |
