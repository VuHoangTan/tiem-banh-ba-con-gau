# Tiệm Bánh Ba Con Gấu — trang web + bộ kiểm thử tự động

[![Kiểm thử tự động](https://github.com/VuHoangTan/tiem-banh-ba-con-gau/actions/workflows/kiem-thu.yml/badge.svg)](https://github.com/VuHoangTan/tiem-banh-ba-con-gau/actions/workflows/kiem-thu.yml)

Trang đặt bánh cho một tiệm bánh ở Thủ Dầu Một, tự dựng từ đầu, kèm **17 test Playwright**
do chính mình viết để canh nó.

🔗 **Xem thật:** https://hoagtan-bacongau.pages.dev

---

## Có gì trong này

```
web/                    trang web — đúng những file được đẩy lên hosting, không hơn
├── index.html          trang chủ: bảng bánh, giỏ hàng, đặt bánh, tài khoản
├── bacongau-cuoi.html  trang trang trí tiệc cưới
├── chinh-sach.html     chính sách riêng tư (Google đòi có khi bật đăng nhập)
├── 404.html
├── sitemap.xml · robots.txt
└── bacongau-img/       88 ảnh

test/                   bộ kiểm thử tự động
├── playwright.config.js
└── tests/              17 test, chia 4 nhóm
```

## Tự làm những gì

**Phần trang (không dùng framework, không bước build — HTML/CSS/JS thuần):**

- Giỏ hàng đầy đủ: thêm, tăng giảm số lượng, ghi chú từng món, nhớ qua `localStorage`
- Đăng nhập Google (OAuth) để khách xem lại đơn cũ
- Bộ lọc món theo loại / nhãn / giá, có ô tìm kiếm
- Giao diện sáng–tối, tự nhớ lựa chọn
- Trang riêng cho dịch vụ tiệc cưới
- SEO: thẻ `canonical`, Open Graph, JSON-LD `Bakery`, `sitemap.xml`
- Đẩy lên Cloudflare Pages bằng `wrangler`

**Phần kiểm thử (Playwright, chạy trên Chrome thật, ~1 phút):**

| nhóm | kiểm gì |
|---|---|
| `01-the-seo` | `canonical`, `og:url`, `og:image` tải được thật, JSON-LD parse được, `sitemap.xml` dùng địa chỉ tuyệt đối |
| `02-an-toan` | file nội bộ phải trả 404 · `robots.txt` còn chặn chừng nào đơn chưa về tới tiệm · không ảnh chết · không lỗi JS |
| `03-gio-hang` | thêm món · tăng giảm · cộng hai món · bỏ ra · tải lại trang không mất giỏ |
| `04-giao-dien` | tràn ngang @390px · phần tử chọc ra mép · cỡ nút chạm ≥44px · mở/đóng giỏ |

### Chạy thử

```bash
cd test
npm install
npx playwright test
```

Chỉ vậy thôi — Playwright tự bật một máy chủ tĩnh ở `web/`, chạy test, rồi tự tắt.
Nó test đúng mã trong kho này, không phải bản đang chạy trên mạng.

Muốn test bản trên mạng thì đặt thêm biến `DIA_CHI`:

```bash
DIA_CHI=https://hoagtan-bacongau.pages.dev npx playwright test
```

### Chạy tự động

Mỗi lần đẩy mã lên `main` hoặc mở pull request, **GitHub Actions chạy lại cả 17 test**
trên Ubuntu — xem `.github/workflows/kiem-thu.yml`. Test đỏ thì báo cáo kèm ảnh chụp
và video được giữ lại 14 ngày trong phần Artifacts của lần chạy đó.

---

## Hai thứ bộ test này đã bắt được thật

**1. `canonical` trỏ vào tên miền không có thật.** Trang lên mạng ngày 02/12 với
`<link rel="canonical" href="https://tenmien/">` — chữ giữ chỗ chưa thay. Nhìn bằng mắt
thì trang đẹp nguyên, không lệch một pixel, nên nó nằm im **9 ngày**. Tổng cộng 22 chỗ
trong 4 file. Nhóm test `01-the-seo` ra đời từ chuyện này.

**2. Nút bấm nhỏ hơn mức khuyến nghị.** Lần chạy đầu tiên của bộ test báo đỏ: 16 nút
"Thêm vào giỏ" cao **39px**, dưới mốc **44px** Apple khuyến nghị cho mục tiêu chạm.
Đã sửa bằng `min-height:44px` — chỉ ở khổ điện thoại, vì trên máy tính dùng chuột thì
không cần. Đo lại: 39px → 44px, không làm tràn ngang.

---

## ⛔ Trước khi chuyển kho này sang công khai

1. **Email trong `web/chinh-sach.html`** — đang là email cá nhân. Lưu ý nó **cũng chính là
   `User support email` đã khai bên Google Cloud Console** cho màn đăng nhập, nên đổi ở
   đây thì **phải đổi cả bên đó**, không thì hai chỗ nói khác nhau.
2. **Thông tin tiệm** — tên, địa chỉ, số điện thoại trong `web/` là của một tiệm có thật.
   Trang chỉ là bài tự học, đơn khách đặt chưa về tới tiệm, nên `robots.txt` đang cố ý
   chặn Google. Đừng mở cho tới khi tiệm đồng ý và đơn chạy về thật.

## Ghi chú

Kho này **chỉ chứa `web/` và `test/`**. Phần công cụ nội bộ, bảng giá chưa duyệt và
hướng dẫn nhận đơn nằm ở kho riêng trên máy, cố ý không đưa lên mạng.
