# isometric-kit

Bộ asset isometric dạng SVG cho trang giải thích trực quan: khối bo góc viền đen mảnh, màu pastel, nền giấy kem, nhãn viên thuốc, nhân vật trên đế tròn. Có theme sáng và tối.

Mã là JavaScript thuần (ES module), không phụ thuộc thư viện nào khi chạy. Chạy được trong trình duyệt và trong Node.

> Trạng thái: bản asset. Gói npm **chưa publish**. Cấu trúc và `exports` đã sẵn để đóng gói sau.

## Bắt đầu nhanh

```bash
npm install            # chỉ cài công cụ kiểm tra trình duyệt (playwright-core)
npm test               # test lõi vẽ: phép chiếu, thứ tự vẽ, xuất SVG
npm run preview        # mở http://127.0.0.1:5178/preview/
npm run export:svg     # ghi file .svg tĩnh vào dist/svg/<theme>/
npm run check:browser  # tự kiểm tra trên Chrome headless, ảnh chụp vào artifacts/
```

## Dùng trong dự án khác

```js
import { toSVG, serverRack, bank, character, pill, arrow, themeCSS } from "@ai-rustic/isometric-kit";

// Một asset: hàm trả về một "item"; toSVG biến item thành chuỗi SVG.
const svg = toSVG(serverRack());

// Ghép cảnh: thứ tự vẽ theo chiều sâu và khung hình được tính tự động.
const scene = toSVG([
  character({ preset: "user", x: 0, y: 120 }),
  serverRack({ x: 90, y: 40 }),
  bank({ x: 200, y: -20 }),
  arrow({ from: [0, 120, 30], to: [109, 74, 50], lift: 10 }),
  pill({ at: [0, 120, 0], offset: [0, 26], text: "người dùng", icon: "user" }),
], { grid: true, background: true });

// Màu dùng biến CSS --iso-*. Thêm một lần vào trang:
document.head.insertAdjacentHTML("beforeend", `<style>${themeCSS()}</style>`);
// Theme tối: đặt data-iso-theme="dark" trên phần tử cha.
```

File SVG tĩnh (không cần CSS): `toSVG(item, { theme: "light" | "dark" })`.

Asset dịch vụ AWS: mỗi dịch vụ là một hàm, trả về một vật như các asset khác. Hình không có nhãn; thêm `pill(...)` khi cần.

```js
import { toSVG, awsEc2, awsLambda, AWS_CATALOG, awsAssetSVG } from "@ai-rustic/isometric-kit";
const svg = toSVG([awsEc2({ x: 0, y: 0 }), awsLambda({ x: 120, y: 0 })]);
awsLambda.meta; // { id, name: "AWS Lambda", desc, group: "compute", refersTo }
```

Cách thêm nhóm mới: `docs/flows/aws-service-assets.md`.

> **Nhãn hiệu.** Tên các dịch vụ AWS là nhãn hiệu của Amazon.com, Inc. hoặc công ty liên kết; mọi tên sản phẩm, dịch vụ và nhãn hiệu bên thứ ba khác (như Red Hat, Oracle, Microsoft, VMware, NetApp, SAP, Apache, Grafana, Prometheus, Kubernetes...) thuộc quyền sở hữu của chủ sở hữu tương ứng. Bộ asset trong repo này là hình minh họa tự vẽ theo chức năng, không chứa file icon gốc hay logo của các hãng. Dự án này không liên kết với và không được xác nhận bởi Amazon hay bất kỳ chủ sở hữu nhãn hiệu nào được nêu tên.

Cảnh nhiều bước có nút Trước/Sau:

```js
import { mountStepScene, secureMessage } from "@ai-rustic/isometric-kit";
mountStepScene(document.querySelector("#demo"), secureMessage);
```

Trước khi publish, dự án khác import trực tiếp từ thư mục hoặc từ Git:
`import { ... } from "./vendor/isometric-kit/src/index.js"`.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `src/core` | Phép chiếu 30°, bảng màu và theme, khối bo góc, trụ, khối đa diện, cầu, bóng đổ, đặt nội dung lên mặt khối, thứ tự vẽ, ghép cảnh |
| `src/assets` | Rack máy chủ, ngân hàng, nhân vật (4 kiểu), phong bì, gói tin, ổ khóa, nhãn viên thuốc, mũi tên nét đứt, icon |
| `src/assets/aws` | Asset dịch vụ AWS: mỗi dịch vụ một vật tự vẽ theo chức năng, bảng 30 màu nhóm, mỗi nhóm một file |
| `src/scenes` | Trình chạy cảnh nhiều bước và cảnh mẫu “gửi thư an toàn” |
| `preview` | Trang xem thử mọi asset trên nền sáng và tối |
| `scripts` | Xuất SVG, máy chủ xem thử, tự kiểm tra trình duyệt |
| `test` | Test của lõi vẽ (chạy bằng `node --test`) |
| `docs/flows` | Tài liệu luồng |

Điểm vào: `src/index.js`. Có thêm `./core`, `./assets`, `./scenes` trong `exports`.

## Quy ước toạ độ

- `+x` đi xuống bên phải, `+y` đi xuống bên trái, `+z` đi lên.
- Người xem thấy mặt trên, mặt trái (`+y`) và mặt phải (`+x`).
- Một đơn vị thế giới gần bằng một pixel màn hình.

## Giới hạn

- File SVG tĩnh không nhúng font. Máy không có JetBrains Mono sẽ dùng font monospace khác.
- Thứ tự vẽ dựa trên hộp bao của từng vật. Hai vật có hộp bao giao nhau được xếp theo tâm, có thể sai ở ca hiếm.

## Giấy phép

Phát hành theo giấy phép **MIT** — xem [LICENSE](LICENSE).

Thông báo giấy phép bên thứ ba: xem [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) (hairline, ai-iso-skill, anatomy — MIT; JetBrains Mono — SIL OFL 1.1).
