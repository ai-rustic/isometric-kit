# Dựng asset AWS theo icon

> Đang chạy · Cập nhật 08/12/2026 · COMP-939

## Mục đích
Luồng này vẽ bộ asset AWS thứ hai. Mỗi dịch vụ có icon riêng trong bộ AWS Architecture Icons được vẽ lại thành khối isometric. Người xem nhận ra biểu tượng quen thuộc của dịch vụ. Ví dụ: Lambda là chữ lambda đứng, ECS là khung hở chứa một khối vuông. Bộ này tồn tại song song với bộ vẽ theo chức năng. Bộ có 248 asset trong 29 nhóm. Nhóm 29 (quảng cáo và marketing) không có dịch vụ nào có icon riêng.

## Sơ đồ
```mermaid
flowchart TD
  A[Lấy danh sách dịch vụ có icon riêng từ bảng đối chiếu] --> B[Mở icon tham khảo để ngoài repo]
  B --> C[Chọn hình dạng chính của icon]
  C --> D[Dựng lại hình bằng khối: tấm đứng, tấm nằm, khối vuông, bi và thanh nối]
  D --> E[Ghi vào danh sách nhóm theo thứ tự danh mục]
  E --> F[Trang xem thử: mục AWS theo icon, lọc theo nhóm]
  F --> G[Test và kiểm tra Chrome headless ở theme sáng và tối]
```

## Các bước
1. **Lấy danh sách** — Bảng đối chiếu ở COMP-939 ghi dịch vụ nào có icon riêng và tên file icon. Dịch vụ chỉ có icon nhóm, icon chung hoặc icon tài nguyên thì bỏ qua. Dịch vụ trùng nhóm chỉ vẽ ở nhóm số nhỏ nhất.
2. **Mở icon tham khảo** — Bộ icon tải từ trang chính thức của AWS nằm ngoài repo. Mỗi dịch vụ ghi tên icon tham khảo trong thông tin đi kèm. Không chép file icon vào repo.
3. **Chọn hình dạng chính** — Giữ phần nhận diện của icon, bỏ khung vuông màu và chữ. Ví dụ: Batch giữ cây nút một tách ba, Fargate giữ khối vuông trong vòng tròn và ba khối nhỏ.
4. **Dựng hình bằng khối** — Nét của icon thành tấm có độ dày đứng trên mặt đất, hoặc tấm nằm trên mặt đất. Vòng tròn thành bi, đường nối thành thanh. Hình nằm trong ô 56 × 56 như bộ cũ. Màu chính là màu nhóm.
5. **Ghi danh sách nhóm** — Mỗi nhóm có một file mã riêng. Dịch vụ giữ đúng tên và thứ tự trong danh mục. Tên hàm có tiền tố riêng, không trùng bộ cũ.
6. **Xem thử** — Trang xem thử có mục "AWS theo icon" dưới mục "Dịch vụ AWS". Thẻ có hình, tên dịch vụ, chức năng và viền trên màu nhóm. Nút lọc theo nhóm chỉ bật cho nhóm đã có asset.
7. **Kiểm tra** — Test xác nhận: đủ dịch vụ theo thứ tự, mỗi dịch vụ một hình khác nhau, không có chữ, logo hay ảnh nhúng trong hình, repo không chứa file icon gốc. Kiểm tra trình duyệt xác nhận: không cắt khung, bộ lọc đúng, thẻ thẳng hàng, không lỗi console. Kiểm tra chụp ảnh sáng và tối cho từng nhóm.

## Hướng dẫn cho nhóm mới
1. Sao chép cấu trúc file Compute của bộ này: phần vẽ, phần khai báo dịch vụ kèm tên icon tham khảo, danh sách nhóm.
2. Dùng khối dựng sẵn: tấm đứng theo đường viền, tấm nằm, mũi tên nằm, bi, thanh nối, bánh răng, đám mây, chữ K, khung hở, chip nằm, bốn mũi tên co giãn.
3. Hình quen thuộc dùng lại: khung hở là họ ECS và EKS, chữ K là Kubernetes, bốn mũi tên quanh vật là họ Auto Scaling, đám mây là dịch vụ serverless dạng đám mây.
4. Thêm nhóm vào danh sách trong file chung và vào danh sách tên dịch vụ trong test.
5. Chạy `npm test` và `npm run check:browser`. Đính kèm ảnh sáng và tối của nhóm lên issue.

## Giới hạn
- Nét mảnh của icon thành tấm dày. Chi tiết rất nhỏ trong icon bị bỏ.
- Tấm đứng nhìn theo góc 30°, nên hình tròn đứng trông thành hình elip.
- Hình cao hơn 56 đơn vị được tự thu nhỏ quanh tâm đế. Mọi asset giữ cùng chiều cao khung như bộ cũ.
- Hình không chứa tên dịch vụ. Người dùng tự thêm nhãn khi ghép cảnh.
- Một số hình còn hơi rối ở cỡ nhỏ: Kinesis Data Streams, Secrets Manager, WAF, Config, Systems Manager, Ground Station.
- Màu chính theo nhóm của danh mục, không theo màu của icon gốc. Ví dụ: Compute Optimizer có màu nhóm chi phí.

## Lịch sử thay đổi
| Ngày | Issue | Thay đổi |
|---|---|---|
| 08/12 | COMP-939 | Rà soát lần 2: so từng hình với icon gốc, vẽ lại hình chưa đạt, thêm giới hạn chiều cao chung |
| 08/12 | COMP-939 | Thêm 226 asset cho 27 nhóm còn lại, đủ 248 asset |
| 08/12 | COMP-940 | Tạo luồng: khung chung, 15 asset Compute, 7 asset Containers, mục AWS theo icon trên trang xem thử |
