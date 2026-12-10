# @ai-rustic/isometric-kit

Bộ asset isometric dạng SVG cho trang giải thích trực quan: khối bo góc viền đen mảnh, màu pastel, nền giấy kem, nhãn viên thuốc, nhân vật trên đế tròn và bộ minh họa dịch vụ AWS (30 nhóm), Azure (19 nhóm) và Google Cloud (19 nhóm). Có theme sáng và tối.

Mã là JavaScript thuần (ES module), không phụ thuộc thư viện nào khi chạy (`0 dependencies`). Chạy được trong trình duyệt và trong Node (`>= 18`).

## Cài đặt

```bash
npm install @ai-rustic/isometric-kit
```

## Cách dùng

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

Asset dịch vụ Azure có cùng cách dùng. Dịch vụ cùng chức năng với AWS dùng lại hình AWS; `meta.source` ghi hình gốc.

```js
import { toSVG, azureFunctions, azureCosmosDb, AZURE_CATALOG, azureAssetSVG } from "@ai-rustic/isometric-kit";
const svg = toSVG([azureFunctions({ x: 0, y: 0 }), azureCosmosDb({ x: 120, y: 0 })]);
azureFunctions.meta; // { id, name: "Azure Functions", desc, descEn, group: "compute", refersTo, source: { level: "reuse", from: "aws/compute/lambda", name: "AWS Lambda" } }
```

Asset dịch vụ Google Cloud cũng vậy. Dịch vụ cùng chức năng dùng lại hình AWS hoặc Azure.

```js
import { toSVG, gcpCloudRun, gcpModelGarden, GCP_CATALOG, gcpAssetSVG } from "@ai-rustic/isometric-kit";
const svg = toSVG([gcpCloudRun({ x: 0, y: 0 }), gcpModelGarden({ x: 120, y: 0 })]);
gcpCloudRun.meta.source; // { level: "reuse", from: "aws/compute/app-runner", name: "AWS App Runner" }
```

Cách thêm nhóm hoặc dịch vụ: `docs/flows/aws-service-assets.md`, `docs/flows/azure-service-assets.md` và `docs/flows/gcp-service-assets.md`.

> **Nhãn hiệu.** Tên các dịch vụ AWS là nhãn hiệu của Amazon.com, Inc. hoặc công ty liên kết. Microsoft, Azure và tên các sản phẩm, dịch vụ của Microsoft là nhãn hiệu của nhóm công ty Microsoft. Google, Google Cloud và tên các sản phẩm, dịch vụ của Google là nhãn hiệu của Google LLC. Mọi tên sản phẩm, dịch vụ và nhãn hiệu bên thứ ba khác (như Red Hat, Oracle, GitHub, VMware, NetApp, SAP, Apache, Grafana, Prometheus, Kubernetes...) thuộc quyền sở hữu của chủ sở hữu tương ứng. Bộ asset trong repo này là hình minh họa tự vẽ theo chức năng, không chứa file icon gốc hay logo của các hãng. Dự án này không liên kết với và không được xác nhận bởi Amazon, Microsoft, Google hay bất kỳ chủ sở hữu nhãn hiệu nào được nêu tên.

Cảnh nhiều bước có nút Trước/Sau:

```js
import { mountStepScene, secureMessage } from "@ai-rustic/isometric-kit";
mountStepScene(document.querySelector("#demo"), secureMessage);
```

## Subpath exports (import gọn)

Thay vì import toàn bộ gói (gồm cả 425 dịch vụ AWS, 188 dịch vụ Azure và 225 dịch vụ Google Cloud), bạn có thể import đúng phần cần dùng:

| Import path | Nội dung |
|---|---|
| `@ai-rustic/isometric-kit` | Toàn bộ thư viện (core + base assets + AWS + Azure + Google Cloud + scenes) |
| `@ai-rustic/isometric-kit/core` | Chỉ lõi vẽ: phép chiếu, hình khối, bảng màu, ghép cảnh |
| `@ai-rustic/isometric-kit/assets/base` | Chỉ bộ asset cơ bản (không nạp bộ dịch vụ nào) |
| `@ai-rustic/isometric-kit/assets` | Toàn bộ asset (cơ bản + AWS + Azure + Google Cloud) |
| `@ai-rustic/isometric-kit/aws` | Toàn bộ 30 nhóm dịch vụ AWS |
| `@ai-rustic/isometric-kit/aws/groups` | Danh sách `AWS_GROUPS` và `awsGroup` |
| `@ai-rustic/isometric-kit/aws/<group>` | Chỉ một nhóm dịch vụ AWS (vd: `compute`, `networking`, `developer-tools`, ...) |
| `@ai-rustic/isometric-kit/azure` | Toàn bộ 19 nhóm dịch vụ Azure |
| `@ai-rustic/isometric-kit/azure/groups` | Danh sách `AZURE_GROUPS` và `azureGroup` |
| `@ai-rustic/isometric-kit/azure/<group>` | Chỉ một nhóm dịch vụ Azure (vd: `compute`, `identity`, `devops`, ...) |
| `@ai-rustic/isometric-kit/gcp` | Toàn bộ 19 nhóm dịch vụ Google Cloud |
| `@ai-rustic/isometric-kit/gcp/groups` | Danh sách `GCP_GROUPS` và `gcpGroup` |
| `@ai-rustic/isometric-kit/gcp/<group>` | Chỉ một nhóm dịch vụ Google Cloud (vd: `compute`, `serverless`, `data-analytics`, ...) |
| `@ai-rustic/isometric-kit/scenes` | Trình chạy cảnh nhiều bước (`mountStepScene`, `stepSVG`, `secureMessage`) |

Ví dụ chỉ nạp lõi và nhóm Compute:

```js
import { toSVG } from "@ai-rustic/isometric-kit/core";
import { awsEc2, awsLambda } from "@ai-rustic/isometric-kit/aws/compute";

const svg = toSVG([awsEc2({ x: 0, y: 0 }), awsLambda({ x: 120, y: 0 })], { theme: "light" });
```

## Phát triển cục bộ

```bash
npm install            # chỉ cài công cụ kiểm tra trình duyệt (playwright-core)
npm test               # test lõi vẽ, xuất SVG và subpath exports
npm run preview        # mở showcase tại http://127.0.0.1:5178/ (và /preview/)
npm run export:svg     # ghi file .svg tĩnh vào dist/svg/<theme>/
npm run check:browser  # tự kiểm tra trên Chrome headless, ảnh chụp vào artifacts/
```

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `src/core` | Phép chiếu 30°, bảng màu và theme, khối bo góc, trụ, khối đa diện, cầu, bóng đổ, đặt nội dung lên mặt khối, thứ tự vẽ, ghép cảnh |
| `src/assets` | Asset cơ bản (`base.js`): rack máy chủ, ngân hàng, nhân vật (4 kiểu), phong bì, gói tin, ổ khóa, nhãn viên thuốc, mũi tên nét đứt, icon |
| `src/assets/aws` | Asset dịch vụ AWS: mỗi dịch vụ một vật tự vẽ theo chức năng, bảng 30 màu nhóm, mỗi nhóm một file |
| `src/assets/azure` | Asset dịch vụ Azure: dùng lại hình AWS khi cùng chức năng, mỗi nhóm một file |
| `src/assets/gcp` | Asset dịch vụ Google Cloud: dùng lại hình AWS hoặc Azure khi cùng chức năng, mỗi nhóm một file |
| `src/assets/shared` | Khối vẽ và cơ chế khai báo dịch vụ dùng chung cho mọi nhà cung cấp |
| `src/scenes` | Trình chạy cảnh nhiều bước và cảnh mẫu “gửi thư an toàn” |
| `preview` | Trang xem thử mọi asset trên nền sáng và tối |
| `scripts` | Xuất SVG, máy chủ xem thử, tự kiểm tra trình duyệt |
| `test` | Test của lõi vẽ và exports (chạy bằng `node --test`) |
| `docs/flows` | Tài liệu luồng |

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
