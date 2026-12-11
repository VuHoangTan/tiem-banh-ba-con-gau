// ═══════════════════════════════════════════════════════════════════
// NHÓM 1 — THẺ SEO & CHIA SẺ LINK
//
// Đây là nhóm quan trọng nhất, vì nó bắt đúng loại lỗi mà MẮT KHÔNG THẤY.
// Ngày 02/12 trang lên mạng với `canonical` trỏ vào `https://tenmien/` —
// một tên miền không có thật — và nằm im 9 ngày, vì nhìn bằng mắt thì
// trang vẫn đẹp y nguyên. Mấy test dưới đây chạy hết trong ~3 giây.
// ═══════════════════════════════════════════════════════════════════

const { test, expect } = require('@playwright/test');

const TEN_MIEN = 'hoagtan-bacongau.pages.dev';

test.describe('Thẻ SEO và chia sẻ', () => {

  test('canonical, og:url, og:image phải trỏ đúng tên miền thật', async ({ page, baseURL }) => {
    await page.goto('/');

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content');
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');

    // Không còn chữ giả `tenmien` ở bất cứ thẻ nào
    for (const [ten, giaTri] of [['canonical', canonical], ['og:url', ogUrl], ['og:image', ogImage]]) {
      expect(giaTri, `${ten} không được rỗng`).toBeTruthy();
      expect(giaTri, `${ten} còn sót chữ giả "tenmien"`).not.toContain('tenmien');
    }

    // Khi chạy trên bản sống thì phải đúng tên miền; chạy ở localhost thì bỏ qua bước này
    if (baseURL && baseURL.includes(TEN_MIEN)) {
      expect(canonical).toContain(TEN_MIEN);
      expect(ogUrl).toContain(TEN_MIEN);
      expect(ogImage).toContain(TEN_MIEN);
    }
  });

  test('ảnh preview og:image phải tải được thật, không phải địa chỉ chết', async ({ page, request }) => {
    await page.goto('/');
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');

    const res = await request.get(ogImage);
    expect(res.status(), `ảnh preview ${ogImage} không tải được`).toBe(200);

    // Facebook/Zalo bỏ qua ảnh quá nhỏ — dưới 20 KB gần như chắc chắn là ảnh hỏng
    const body = await res.body();
    expect(body.length, 'ảnh preview nhỏ bất thường').toBeGreaterThan(20_000);
  });

  test('cả hai trang đều có tiêu đề, mô tả và dữ liệu có cấu trúc hợp lệ', async ({ page }) => {
    for (const duongDan of ['/', '/bacongau-cuoi']) {
      await page.goto(duongDan);

      await expect(page, `${duongDan} thiếu tiêu đề`).toHaveTitle(/Ba Con Gấu/i);

      const moTa = await page.locator('meta[name="description"]').getAttribute('content');
      expect(moTa, `${duongDan} thiếu thẻ description`).toBeTruthy();
      expect(moTa.length, `${duongDan} description quá ngắn`).toBeGreaterThan(50);

      // Khối JSON-LD phải đọc được — hỏng dấu phẩy là Google bỏ qua cả khối, mắt không thấy
      const khoi = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(khoi.length, `${duongDan} không có khối JSON-LD`).toBeGreaterThan(0);
      for (const noiDung of khoi) {
        expect(() => JSON.parse(noiDung), `${duongDan} có JSON-LD hỏng cú pháp`).not.toThrow();
        expect(noiDung, `${duongDan} JSON-LD còn chữ giả "tenmien"`).not.toContain('tenmien');
      }
    }
  });

  test('sitemap.xml khai đúng địa chỉ tuyệt đối', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);

    const xml = await res.text();
    const diaChi = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

    expect(diaChi.length, 'sitemap không có địa chỉ nào').toBeGreaterThan(0);
    for (const u of diaChi) {
      expect(u, `sitemap còn chữ giả: ${u}`).not.toContain('tenmien');
      expect(() => new URL(u), `sitemap có địa chỉ sai định dạng: ${u}`).not.toThrow();
      expect(u.startsWith('http'), `sitemap phải dùng địa chỉ tuyệt đối: ${u}`).toBeTruthy();
    }
  });

});
