// ═══════════════════════════════════════════════════════════════════
// NHÓM 2 — AN TOÀN: KHÔNG ĐƯỢC LỘ FILE, KHÔNG ĐƯỢC MỞ CỬA SỚM
//
// Hai rủi ro thật, cả hai đều từng suýt xảy ra:
//   1. `bacongau-nhan-don.gs` chứa email cá nhân. Hosting tĩnh phục vụ
//      MỌI file được đẩy lên, không hỏi gì — đẩy nhầm là nằm công khai.
//   2. `robots.txt` đang cố ý CHẶN Google, vì trang mang tên/địa chỉ/giá
//      thật của một tiệm đang kinh doanh mà đơn khách đặt CHƯA về tới tiệm.
//      Mở ra sớm là khách đặt thật rồi không ai nhận.
// ═══════════════════════════════════════════════════════════════════

const { test, expect } = require('@playwright/test');

test.describe('An toàn', () => {

  test('file nội bộ không được phép truy cập từ ngoài', async ({ request }) => {
    const camLo = [
      '/bacongau-nhan-don.gs',   // chứa email cá nhân
      '/nhan-don/bacongau-nhan-don.gs',
      '/tai-lieu/bacongau-KE-HOACH-LEN-MANG.md',
      '/bacongau-prompt-anh.md',
    ];

    for (const duongDan of camLo) {
      const res = await request.get(duongDan, { failOnStatusCode: false });
      expect(res.status(), `⚠️ ${duongDan} ĐANG LỘ RA NGOÀI`).toBe(404);
    }
  });

  test('chừng nào đơn chưa về tới tiệm thì robots.txt phải còn chặn', async ({ page, request }) => {
    await page.goto('/');

    // Trang tự khai: đường dẫn nhận đơn rỗng = đơn khách đặt KHÔNG tới tiệm
    const duongDanNhanDon = await page.evaluate(() => window.TIEM?.duongDanNhanDon ?? null);

    const robots = await (await request.get('/robots.txt')).text();
    const dongChay = robots.split('\n').map(d => d.trim()).filter(d => d && !d.startsWith('#'));
    const dangChan = dongChay.some(d => /^Disallow:\s*\/\s*$/i.test(d));

    if (!duongDanNhanDon) {
      expect(
        dangChan,
        'ĐƠN CHƯA VỀ TỚI TIỆM mà robots.txt đã mở cho Google — khách sẽ đặt thật rồi không ai nhận',
      ).toBeTruthy();
    } else {
      // Đã cắm nơi nhận đơn rồi thì đây chỉ là nhắc, không bắt lỗi
      console.log(dangChan
        ? 'ℹ️ Đơn đã có nơi nhận — có thể cân nhắc mở robots.txt cho Google thấy trang.'
        : 'ℹ️ Đơn đã có nơi nhận và robots.txt đã mở.');
    }
  });

  test('không có đường dẫn ảnh nào chết trên trang chủ', async ({ page }) => {
    const hong = [];
    page.on('response', res => {
      if (res.request().resourceType() === 'image' && res.status() >= 400) {
        hong.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.bgXemTrongBangBanh?.());
    await page.waitForTimeout(1500);

    expect(hong, `có ảnh tải hỏng:\n${hong.join('\n')}`).toHaveLength(0);
  });

  test('trang chạy không có lỗi JavaScript', async ({ page }) => {
    const loi = [];
    page.on('pageerror', e => loi.push(e.message));

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.bgXemTrongBangBanh?.());
    await page.waitForTimeout(1200);

    expect(loi, `trang có lỗi JS:\n${loi.join('\n')}`).toHaveLength(0);
  });

});
