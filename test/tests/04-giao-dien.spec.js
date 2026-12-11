// ═══════════════════════════════════════════════════════════════════
// NHÓM 4 — GIAO DIỆN TRÊN ĐIỆN THOẠI
//
// Phần lớn khách xem trang bánh bằng điện thoại. Test này chạy ở khổ 390px
// (cỡ iPhone 12/13/14) và bắt hai lỗi hay gặp nhất:
//   • tràn ngang — trang kéo được sang phải, chữ chạy ra ngoài màn hình
//   • nút quá nhỏ — dưới 44px thì ngón tay bấm trượt
// ═══════════════════════════════════════════════════════════════════

const { test, expect } = require('@playwright/test');

test.describe('Giao diện điện thoại', () => {

  test('không tràn ngang ở khổ 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.bgXemTrongBangBanh?.());
    await page.waitForTimeout(800);

    const doRong = await page.evaluate(() => ({
      cuonDuoc: document.documentElement.scrollWidth,
      manHinh: document.documentElement.clientWidth,
    }));

    expect(
      doRong.cuonDuoc,
      `trang tràn ngang: cuộn được ${doRong.cuonDuoc}px trong khung ${doRong.manHinh}px`,
    ).toBeLessThanOrEqual(doRong.manHinh + 1);
  });

  test('tìm phần tử nào chọc ra ngoài mép phải', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.bgXemTrongBangBanh?.());
    await page.waitForTimeout(800);

    const thuPham = await page.evaluate(() => {
      const rong = document.documentElement.clientWidth;
      const ra = [];
      for (const e of document.querySelectorAll('body *')) {
        const r = e.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const kieu = getComputedStyle(e);
        if (kieu.visibility === 'hidden' || kieu.display === 'none') continue;
        if (kieu.position === 'fixed') continue;          // thanh nổi, không tính
        if (r.right > rong + 1) {
          ra.push(`${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]} → mép phải ${Math.round(r.right)}px`);
        }
      }
      return ra.slice(0, 8);
    });

    expect(thuPham, `có phần tử chọc ra ngoài:\n${thuPham.join('\n')}`).toHaveLength(0);
  });

  test('nút bấm chính đủ lớn cho ngón tay (≥44px)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.bgXemTrongBangBanh?.());
    await page.waitForTimeout(800);

    const nhoQua = await page.locator('.add:visible').evaluateAll(els =>
      els.map(e => {
        const r = e.getBoundingClientRect();
        return { cao: Math.round(r.height), rong: Math.round(r.width) };
      }).filter(x => x.cao < 44),
    );

    expect(nhoQua, `có ${nhoQua.length} nút "Thêm vào giỏ" cao dưới 44px`).toHaveLength(0);
  });

  test('giỏ hàng mở được và đóng được trên điện thoại', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.evaluate(() => window.bgXemTrongBangBanh());
    await expect(page.locator('.item').first()).toBeVisible();

    await page.locator('.item:visible').first().locator('.add').click();
    await page.locator('#bag').click();
    await expect(page.locator('#cart')).toBeVisible();

    await page.locator('#cart .dw-x').click();
    await expect(page.locator('#cart')).not.toBeVisible();
  });

});
