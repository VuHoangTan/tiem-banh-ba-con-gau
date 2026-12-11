# Bộ kiểm thử tự động — Web Tiệm Bánh Ba Con Gấu

17 test Playwright chạy trên Chrome thật, mất khoảng **1 phút**.

## Chạy

```powershell
cd D:\TiemBanhBaConGau\test
npx playwright test
```

Xem báo cáo có ảnh chụp và video của những test đỏ:

```powershell
npx playwright show-report bao-cao
```

Chạy riêng một nhóm:

```powershell
npx playwright test tests/03-gio-hang.spec.js
```

Chạy trên bản ở máy (sau khi sửa file, **trước khi đẩy lên mạng**):

```powershell
npx serve ..\web -l 8080
```

```powershell
$env:DIA_CHI = "http://localhost:8080"; npx playwright test
```

## Có gì trong đây

| file | kiểm cái gì | vì sao đáng kiểm |
|---|---|---|
| `01-the-seo.spec.js` | `canonical`, `og:url`, `og:image`, `description`, JSON-LD, `sitemap.xml` | Ngày 02/12 trang lên mạng với `canonical` trỏ `https://tenmien/` — một tên miền không có thật — và **nằm im 9 ngày** vì nhìn bằng mắt thì trang vẫn đẹp nguyên. |
| `02-an-toan.spec.js` | file nội bộ phải 404 · `robots.txt` còn chặn · ảnh không chết · không lỗi JS | `bacongau-nhan-don.gs` chứa email cá nhân. Hosting tĩnh phục vụ mọi file được đẩy lên, không hỏi gì. |
| `03-gio-hang.spec.js` | thêm món · tăng/giảm số lượng · cộng hai món · bỏ món · tải lại trang không mất giỏ | Sai ở đây là khách mất tiền hoặc tiệm mất tiền. |
| `04-giao-dien.spec.js` | tràn ngang @390px · phần tử chọc ra mép · cỡ nút · mở/đóng giỏ | Phần lớn khách xem bằng điện thoại. |

## Lần chạy đầu bắt được một lỗi thật — đã sửa

```
✗ nút bấm chính đủ lớn cho ngón tay (≥44px)
  → 16 nút "Thêm vào giỏ" cao 39px
```

Nút thật sự cao **39px**, dưới mức **44px** Apple khuyến nghị cho mục tiêu chạm.
Bấm vẫn trúng, nhưng ngón tay to hoặc đang đi đường thì dễ trượt.

Đã sửa ngày **11/12**: thêm `min-height:44px` cho `.add` trong khối
`@media (max-width:620px)` của `index.html` — **chỉ nâng ở khổ điện thoại**, trên máy
tính dùng chuột nên giữ nguyên cỡ cũ. Đo lại: **39px → 44px**, không tràn ngang
(390/390). Giờ cả **17/17 test đều xanh**.

⛔ Nếu sau này test này đỏ lại thì sửa trang, **đừng xoá test** cho đỡ chướng mắt —
xoá rồi thì lần sau nút tụt xuống 20px cũng không ai biết.

## Lưu ý

- Dùng **Chrome đã cài sẵn** trên máy (`channel: 'chrome'`), không tải thêm trình duyệt 150 MB.
- Mọi cú bấm là **chuột thật** ở tầng trình duyệt, không phải `element.click()` bằng
  JavaScript — nên những nút chỉ ăn chuột thật vẫn hoạt động đúng.
- Test đỏ mới lưu ảnh, video và vết chạy vào `test-results\`; chạy xanh thì không để lại rác.
- ⛔ Thư mục này **không** được đẩy lên hosting. Chỉ đẩy `web\`.
