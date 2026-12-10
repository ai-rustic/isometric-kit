# Dựng asset dịch vụ AWS

> Đang chạy · Cập nhật 10/12/2026 · COMP-963

## Mục đích
Luồng này vẽ mỗi dịch vụ AWS thành một hình isometric tự vẽ, đứng trên nền như các asset có sẵn. Ví dụ: Lambda là tia chớp trên khối nhỏ, EKS là bánh lái tàu. Nhóm đã có: Compute (23 mục), Containers (10 mục), Storage (18 mục), Databases (18 mục), Networking (28 mục), AI tạo sinh (23 mục), Học máy (18 mục), Phân tích dữ liệu lớn (26 mục), Tích hợp ứng dụng (13 mục), Bảo mật và danh tính (29 mục), Mã hóa và tuân thủ (11 mục), Quản trị hạ tầng (30 mục), Giám sát hệ thống (20 mục), Công cụ phát triển (27 mục), Quản lý chi phí cloud (14 mục), Di chuyển và hiện đại hóa (18 mục), Phát triển Web và Mobile (8 mục), IoT (11 mục), Truyền thông và video (12 mục), Ứng dụng doanh nghiệp (9 mục), Trải nghiệm khách hàng (7 mục), Máy tính và ứng dụng từ xa (7 mục), Hybrid, multicloud và edge (8 mục, trong đó 4 mục tham chiếu), Y tế và khoa học sự sống (7 mục, trong đó 2 mục tham chiếu), Phát triển trò chơi (4 mục), Blockchain (4 mục), Điện toán lượng tử (3 mục), Vệ tinh và không gian (1 mục), Quảng cáo và marketing (5 mục, đều tham chiếu), Hỗ trợ và dịch vụ chuyên nghiệp (13 mục). Đủ cả 30 nhóm trong danh mục, tổng 425 mục.

## Sơ đồ
```mermaid
flowchart TD
  A[Chọn dịch vụ trong danh mục nhóm] --> B{Đã vẽ ở nhóm số nhỏ hơn?}
  B -- Có --> E[Tham chiếu asset đã có]
  B -- Không --> C[Vẽ một vật riêng gợi ý chức năng]
  C --> H[Ghi vào danh sách nhóm theo thứ tự danh mục]
  E --> H
  H --> I[Trang xem thử: thẻ có hình, tên, chức năng, viền màu nhóm, lọc theo nhóm]
  I --> J[Test và kiểm tra Chrome headless ở theme sáng và tối]
```

## Các bước
1. **Chọn dịch vụ** — Mỗi nhóm có một file mã riêng. Dịch vụ giữ đúng tên và thứ tự trong danh mục. Ký hiệu ⚪ 🟡 🟠 chỉ là thông tin, không đổi cách vẽ.
2. **Vẽ vật riêng** — Mỗi mục có một vật riêng gợi ý chức năng, kể cả mục ⚪. Ví dụ: Spot Instances là chồng xu và thẻ giá, Nitro Enclaves là két sắt. Vật nằm trong ô 56 × 56 trên nền.
3. **Dịch vụ trùng nhóm** — Dịch vụ đã vẽ ở nhóm số nhỏ hơn thì nhóm sau chỉ tham chiếu. Thông tin đi kèm ghi nhóm gốc. Ví dụ: ECS Anywhere ở nhóm Hybrid dùng lại hình của nhóm Containers. Nếu tên dịch vụ ở hai nhóm khác nhau, mỗi nhóm giữ tên trong danh mục của mình.
4. **Danh sách nhóm** — Nhóm mới được ghi vào danh mục chung. Trang xem thử và lệnh xuất SVG tự đọc danh mục này.
5. **Xem thử** — Trang xem thử có mục "Dịch vụ AWS". Mỗi thẻ có hình, tên dịch vụ và chức năng bên dưới, viền trên màu nhóm. Vùng hình cao bằng nhau, hình đứng trên cạnh dưới, nên tên dịch vụ ở mọi thẻ thẳng hàng. Mọi dòng chữ trong thẻ canh giữa, kể cả dòng xuống hàng. Có bảng 30 màu nhóm và nút lọc theo nhóm.
6. **Kiểm tra** — Kiểm tra tự động xác nhận: không cắt khung, không có chữ hoặc nhãn trong hình, mọi dòng chữ trong thẻ canh giữa, mỗi dịch vụ có hình khác nhau, không lỗi console. Với mỗi nhóm đã có asset, bộ lọc chỉ hiện thẻ của nhóm đó trên màn hình. Kiểm tra chụp ảnh sáng và tối riêng cho từng nhóm.

## Hướng dẫn cho nhóm mới
1. Sao chép cấu trúc file Compute: phần vẽ vật, phần khai báo dịch vụ, danh sách nhóm theo thứ tự.
2. Mỗi mục một vật riêng. Không thêm nhãn tên, huy hiệu, thẻ trạng thái hoặc đế vào hình.
3. Các khối dựng sẵn nằm ở chỗ dùng chung cho mọi nhà cung cấp. Dùng các khối này: máy chủ nhỏ, tấm phẳng có độ dày, thùng hàng, container, chip, khối nét đứt, nhà mái dốc.
4. Thêm nhóm vào danh mục chung và vào danh sách tên dịch vụ trong test.
5. Chạy `npm test` và `npm run check:browser`. Đính kèm ảnh sáng và tối của nhóm lên issue. Kiểm tra trình duyệt tự tạo hai ảnh này cho từng nhóm.
6. Dùng lại hình quen thuộc trong nhóm để người xem nhận ra họ dịch vụ. Ví dụ ở Containers: thùng container là ECS, bánh lái tàu là Kubernetes, nhà mái dốc là hạ tầng riêng. Ở Storage: kệ chứa object là S3, bìa hồ sơ là hệ thống file, ổ cứng là EBS. Ở Databases: khối đĩa chồng là database (xanh cho RDS, tím có vòm sáng cho Aurora), chìa khóa là DynamoDB, thanh RAM là dữ liệu giữ trong bộ nhớ, đồ thị bi và thanh nối là Neptune, đồng hồ là Timestream. Ở Networking: sân có tường rào là VPC, quả địa cầu là mạng toàn cầu, biển chỉ đường là DNS, khối tròn chia đường tới nhiều đích là cân bằng tải, ổ khóa trên đường nối là VPN, cổng vòm mở hai cánh có gói tin đi qua là API Gateway. Ở AI tạo sinh: các lớp đá là Bedrock, robot là AI agent, bình thí nghiệm là SageMaker, ngôi sao bốn cánh là mô hình Nova, bong bóng lời thoại là trợ lý AI. Ở Học máy: kính lúp là đọc hoặc tìm văn bản, micro là nghe giọng nói, loa là đọc thành tiếng, chữ thập đỏ là bản y tế, mạng bi nối bằng sợi là deep learning, hình người là con người tham gia kiểm duyệt. Ở Phân tích dữ liệu lớn: tia lửa trên cụm máy chủ là EMR, nhà kho mái vòm là Redshift, kính lúp trước biểu đồ là OpenSearch, dải khối dữ liệu trôi trên mặt đất là Kinesis, bảng nhiều hàng ô tin nhắn là Kafka (MSK), lọ keo là Glue, hồ nước là data lake, phòng có tường bao là Clean Rooms. Bản serverless của một dịch vụ bay trên vòng nét đứt. Ở Tích hợp ứng dụng: hộp nhỏ có phong bì là tin nhắn, hàng tin nhắn trong rãnh có thành là hàng đợi (SQS), một phong bì tỏa nét đứt tới nhiều nơi nhận là SNS, cây cầu vòm hồng chở khối sự kiện là EventBridge. Các mục họ EventBridge dùng màu hồng của cầu. Bậc thang là workflow (Step Functions). Ở Bảo mật: thẻ danh tính có ảnh chân dung là IAM và họ IAM, khiên màu nhóm là bảo vệ (GuardDuty, Security Hub, Shield), tường gạch là firewall, ổ khóa là thông tin bí mật, khối nhỏ màu đỏ là mối đe dọa hoặc truy cập xấu. Ở Mã hóa và tuân thủ: chìa khóa màu nhóm là khóa mã hóa, tờ chứng chỉ có huy chương là chứng chỉ TLS, ổ khóa là dữ liệu được mã hóa, bìa hồ sơ và bảng kẹp có danh sách tích là kiểm toán và tuân thủ. Ở Quản trị hạ tầng: bánh răng màu nhóm là quản lý (họ Systems Manager), dấu chân là nhật ký hoạt động (CloudTrail), cột kiểu cổ điển là kiến trúc tốt (Well-Architected), màn hình nhiều ô là bảng điều khiển (Console). Ở Giám sát hệ thống: bảng có đường biểu đồ màu nhóm là giám sát (họ CloudWatch), chồng trang có dòng chữ là log, cột cao thấp là số đo, đèn đỏ tỏa tia là cảnh báo, kính lúp là xem kỹ ứng dụng, ngôi sao bốn cánh là AI. Ở Công cụ phát triển: đồ thị nhánh có chấm tròn là kho mã Git, cửa sổ có dòng mã nhiều màu là mã nguồn, dấu "</>" là mã dùng như khối dựng, màn hình tối có dấu nhắc ">" là cửa sổ dòng lệnh, hộp đồ nghề màu nhóm là bộ công cụ gắn vào trình soạn mã, đám mây nhiều quả cầu là đám mây AWS. Ở Quản lý chi phí cloud: đồng xu vàng có dấu "$" là tiền, chồng xu là khoản chi, tờ hóa đơn có mép răng cưa là hóa đơn, bảng biểu đồ màu nhóm là phân tích chi phí, mũi tên xanh chỉ xuống là khoản tiết kiệm. Ở Di chuyển và hiện đại hóa: cung mũi tên màu nhóm bay từ vật bên trái sang vật bên phải là di chuyển, nhà mái dốc là nơi cũ, máy chủ hoặc khối đĩa màu nhóm là nơi mới trên AWS, ngôi sao bốn cánh là họ AWS Transform, bảng có thanh đầu màu nhóm là họ Migration Hub, các mục .NET dùng màu tím mận. Ở Phát triển Web và Mobile: điện thoại đứng là ứng dụng mobile, cửa sổ trình duyệt có thanh đầu màu nhóm là ứng dụng web, họ Amplify ghép hai vật này hoặc dựng trên cửa sổ trình duyệt, ghim màu nhóm trên tấm bản đồ là dữ liệu vị trí. Ở IoT: hộp nhỏ có ăng-ten đầu bi và sóng màu nhóm là thiết bị IoT, khối tròn màu nhóm nối bằng nét đứt tới các thiết bị là trung tâm IoT, nhà máy mái răng cưa là công nghiệp. Ở Truyền thông và video: màn hình tối có tam giác phát màu nhóm là video, dải phim có lỗ ở hai mép là file video, đèn đỏ là phát trực tiếp, máy quay trên chân ba càng là mã hóa trực tiếp, nhà mái dốc là hạ tầng riêng, ngôi sao bốn cánh là AI. Ở Ứng dụng doanh nghiệp: bong bóng lời thoại là tin nhắn, phong bì là email, điện thoại là ứng dụng mobile, đồng xu vàng có dấu "$" là tiền, thùng hàng là hàng hóa trong chuỗi cung ứng, hình người là nhân viên hoặc ứng viên, ngôi sao bốn cánh là AI. Ở Trải nghiệm khách hàng: người đeo tai nghe là nhân viên tổng đài, lá thư có dấu "@" là email, bong bóng lời thoại màu nhóm là tin nhắn gửi khách hàng, thẻ SIM là SMS, chuông là thông báo đẩy, trái tim là mạng xã hội, ống nghe điện thoại là giọng nói. Ở Máy tính và ứng dụng từ xa: màn hình có hình nền màu nhóm và thanh tác vụ là desktop ảo, đám mây trắng là đám mây AWS, thùng máy đứng là cả một máy tính từ xa, ô nhỏ có biểu tượng là ứng dụng, card đồ họa có quạt là hiệu năng cao. Ở Hybrid, multicloud và edge: máy chủ màu nhóm là hạ tầng AWS đặt ngoài Region, đám mây trắng trên máy chủ là AWS, nhà mái đỏ là nơi của khách hàng, cột có tấm ăng-ten là mạng viễn thông. Ở Y tế và khoa học sự sống: chữ thập đỏ là y tế, đường nhịp tim là dữ liệu bệnh nhân, chuỗi xoắn kép là gene, người áo trắng đeo ống nghe là bác sĩ, robot là AI agent, ngôi sao bốn cánh là AI. Ở Phát triển trò chơi: tay cầm chơi game là người chơi, máy chủ màu nhóm là game server, thế giới khối vuông là trò chơi đang chạy, đám mây trắng là AWS, quân cờ xanh và đỏ là người chơi của hai đội. Ở Blockchain: khối vuông hồng có tờ bản ghi là một khối dữ liệu, mắt xích kim loại nối các khối thành chuỗi, các khối nối bằng thanh là mạng blockchain. Ở Điện toán lượng tử: các đĩa vàng treo nhỏ dần xuống dưới, có chip tím ở đầu, là máy lượng tử; máy chủ xám là máy tính cổ điển; hình nét đứt trong luồng sáng là bản mô phỏng. Ở Vệ tinh và không gian: chảo ăng-ten lớn viền màu nhóm là trạm mặt đất, hộp vàng có hai tấm pin mặt trời xanh là vệ tinh, tủ máy chủ là nơi điều khiển và nhận dữ liệu. Ở Hỗ trợ và dịch vụ chuyên nghiệp: phao cứu sinh đỏ trắng là AWS Support, mũ tốt nghiệp là học tập, bong bóng có dấu "?" và bong bóng có dấu tích là câu hỏi và câu trả lời (họ re:Post), hai mảnh ghép khớp nhau là đối tác, người đội mũ bảo hộ là kỹ sư làm việc tại chỗ của khách hàng, ngôi sao bốn cánh là AI.
7. Hai vật ở hai đầu một đường nối thì đặt sang trái và sang phải màn hình. Không đặt theo đường chéo từ sau ra trước, vì hai vật sẽ chồng lên nhau.
8. Đổi một hình có chủ đích thì chạy `node scripts/snapshot-drawings.mjs` và commit dấu vân tay mới. Một số hình AWS cũng được bộ Azure và bộ Google Cloud dùng lại.

## Giới hạn
- Hình không chứa tên dịch vụ. Người dùng tự thêm nhãn khi ghép cảnh.
- Tấm phẳng có độ dày chỉ vẽ đúng khi tấm mỏng. Hình lõm dày có thể sai thứ tự che.

## Lịch sử thay đổi
| Ngày | Issue | Thay đổi |
|---|---|---|
| 10/12 | COMP-963 | Khối vẽ và cơ chế khai báo chuyển ra chỗ dùng chung cho nhiều nhà cung cấp. Test giữ dấu vân tay của mọi hình cũ. Hình không đổi |
| 10/12 | COMP-961 | Theo góp ý của member: API Gateway dùng cổng vòm có hai trụ và hai cánh mở, thay cho khung hai cột một xà |
| 10/12 | COMP-937 | Thêm 13 asset Hỗ trợ và dịch vụ chuyên nghiệp. Đủ 30 nhóm, 425 mục |
| 10/12 | COMP-936 | Thêm nhóm Quảng cáo và marketing: 5 mục, đều tham chiếu nhóm trước |
| 10/12 | COMP-935 | Thêm 1 asset Vệ tinh và không gian |
| 10/12 | COMP-934 | Thêm 3 asset Điện toán lượng tử |
| 10/12 | COMP-933 | Thêm 4 asset Blockchain |
| 10/12 | COMP-932 | Thêm 4 asset Phát triển trò chơi |
| 10/12 | COMP-931 | Thêm nhóm Y tế và khoa học sự sống: 5 asset mới, 2 mục tham chiếu nhóm Học máy |
| 10/12 | COMP-930 | Thêm nhóm Hybrid, multicloud và edge: 4 asset mới, 4 mục tham chiếu nhóm trước |
| 10/12 | COMP-929 | Thêm 7 asset Máy tính và ứng dụng từ xa |
| 10/12 | COMP-928 | Thêm 7 asset Trải nghiệm khách hàng |
| 09/12 | COMP-927 | Thêm 9 asset Ứng dụng doanh nghiệp |
| 09/12 | COMP-926 | Thêm 12 asset Truyền thông và video |
| 09/12 | COMP-925 | Thêm 11 asset IoT |
| 09/12 | COMP-924 | Thêm 8 asset Phát triển Web và Mobile |
| 09/12 | COMP-923 | Thêm 18 asset Di chuyển và hiện đại hóa |
| 09/12 | COMP-922 | Thêm 14 asset Quản lý chi phí cloud |
| 09/12 | COMP-921 | Thêm 27 asset Công cụ phát triển |
| 09/12 | COMP-920 | Thêm 20 asset Giám sát hệ thống |
| 08/12 | COMP-919 | Thêm 30 asset Quản trị hạ tầng |
| 08/12 | COMP-918 | Thêm 11 asset Mã hóa và tuân thủ |
| 08/12 | COMP-917 | Theo góp ý của member: IAM, Cognito, Verified Permissions bỏ hình người. Vẽ lại IAM Roles Anywhere và Firewall Manager |
| 08/12 | COMP-917 | Thêm 29 asset Bảo mật và danh tính |
| 08/12 | COMP-916 | Thêm 13 asset Tích hợp ứng dụng |
| 08/12 | COMP-915 | Thêm 26 asset Phân tích dữ liệu lớn |
| 08/12 | COMP-914 | Theo góp ý của member: mã asset xuống hàng vẫn canh giữa thẻ |
| 08/12 | COMP-914 | Thêm 18 asset Học máy |
| 08/12 | COMP-913 | Thêm 23 asset AI tạo sinh |
| 08/12 | COMP-912 | Theo góp ý của member: PrivateLink dùng ống dẫn đi thẳng từ máy chủ này sang máy chủ kia |
| 08/12 | COMP-912 | Thêm 28 asset Networking |
| 08/12 | COMP-911 | Thêm 18 asset Databases |
| 08/12 | COMP-910 | Theo quyết định của member: S3 và các mục họ S3 dùng kệ chứa object thay cho cái xô. Recycle Bin dùng thùng vuông |
| 08/12 | COMP-910 | Thêm 18 asset Storage. Nhà mái dốc thành khối dựng sẵn dùng chung |
| 08/12 | COMP-909 | Tên dịch vụ ở mọi thẻ thẳng hàng |
| 08/12 | COMP-909 | Thêm 10 asset Containers. Sửa lỗi bộ lọc nhóm không ẩn thẻ trên màn hình. Kiểm tra bộ lọc và chụp ảnh cho từng nhóm |
| 08/12 | COMP-908 | Theo quyết định của member: bỏ nhãn tên, đế, huy hiệu ⚪ và thẻ trạng thái. Mỗi mục ⚪ có vật riêng |
| 08/12 | COMP-908 | Bỏ đế mặc định. Đế thành tùy chọn |
| 08/12 | COMP-908 | Tạo luồng: khung chung, bảng 30 màu nhóm, 23 asset Compute, mục AWS trên trang xem thử |
