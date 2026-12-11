// ═══════════════════════════════════════════════════════════════════
// NHÓM 3 — GIỎ HÀNG VÀ TÍNH TIỀN
//
// Đây là chỗ sai thì khách mất tiền hoặc tiệm mất tiền, nên đáng test nhất.
// Toàn bộ thao tác dưới đây là CHUỘT THẬT: Playwright điều khiển trình duyệt
// từ bên ngoài, không phải `element.click()` bằng JavaScript — nên trang
// không phân biệt được với người dùng thật, và những nút chỉ ăn chuột thật
// vẫn hoạt động bình thường.
// ═══════════════════════════════════════════════════════════════════

const { test, expect } = require('@playwright/test');

/** Đọc số tiền từ chuỗi kiểu "370.000đ" → 370000 */
function docTien(chuoi) {
  const so = (chuoi || '').replace(/[^\d]/g, '');
  return so ? parseInt(so, 10) : 0;
}

/** Mở bảng bánh (mặc định bảng bánh ẩn cho tới khi người dùng bấm xem) */
async function moBangBanh(page) {
  await page.goto('/');
  await page.evaluate(() => window.bgXemTrongBangBanh());
  await expect(page.locator('.item').first()).toBeVisible();
}

/** Lấy "Tổng cộng" đang hiện trong giỏ */
async function tongCong(page) {
  const text = await page.locator('#cart-sum').innerText();
  const dong = text.split('\n');
  const i = dong.findIndex(d => /Tổng cộng/i.test(d));
  return i >= 0 ? docTien(dong[i + 1]) : 0;
}

test.describe('Giỏ hàng', () => {

  test.beforeEach(async ({ page }) => {
    await moBangBanh(page);
  });

  test('thêm một món thì giỏ hiện đúng số và đúng giá', async ({ page }) => {
    const mon = page.locator('.item:visible').first();
    const tenMon = (await mon.locator('.ttl').innerText()).trim();
    const giaMon = docTien((await mon.innerText()).match(/[\d.]+\s*đ/)?.[0]);

    expect(giaMon, `không đọc được giá của món "${tenMon}"`).toBeGreaterThan(0);

    await mon.locator('.add').click();

    // Số trên biểu tượng giỏ
    await expect(page.locator('#bag')).toHaveText('1');

    // Giỏ phải nhớ được món (mất chỗ này là tải lại trang là mất giỏ)
    const luu = await page.evaluate(() => localStorage.getItem('bacongau:gio'));
    expect(luu, 'giỏ hàng không được lưu lại').toBeTruthy();
    expect(JSON.parse(luu)).toHaveLength(1);

    await page.locator('#bag').click();
    await expect(page.locator('#cart')).toBeVisible();
    await expect(page.locator('#cart-lines')).toContainText(tenMon);
    expect(await tongCong(page), 'tổng tiền không khớp giá món').toBe(giaMon);
  });

  test('tăng số lượng thì tổng tiền phải nhân lên đúng', async ({ page }) => {
    await page.locator('.item:visible').first().locator('.add').click();
    await page.locator('#bag').click();

    const tong1 = await tongCong(page);
    expect(tong1).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'Thêm một cái' }).first().click();
    await expect(page.locator('#bag')).toHaveText('2');
    expect(await tongCong(page), 'tăng lên 2 cái mà tổng tiền không gấp đôi').toBe(tong1 * 2);

    await page.getByRole('button', { name: 'Thêm một cái' }).first().click();
    await expect(page.locator('#bag')).toHaveText('3');
    expect(await tongCong(page), 'tăng lên 3 cái mà tổng tiền không gấp ba').toBe(tong1 * 3);

    await page.getByRole('button', { name: 'Bớt một cái' }).first().click();
    await expect(page.locator('#bag')).toHaveText('2');
    expect(await tongCong(page), 'bớt một cái mà tổng tiền không giảm đúng').toBe(tong1 * 2);
  });

  test('hai món khác nhau thì tổng bằng đúng tổng hai giá', async ({ page }) => {
    const mon = page.locator('.item:visible');
    const gia1 = docTien((await mon.nth(0).innerText()).match(/[\d.]+\s*đ/)?.[0]);
    const gia2 = docTien((await mon.nth(1).innerText()).match(/[\d.]+\s*đ/)?.[0]);

    await mon.nth(0).locator('.add').click();
    await mon.nth(1).locator('.add').click();

    await expect(page.locator('#bag')).toHaveText('2');
    await page.locator('#bag').click();
    expect(await tongCong(page), 'tổng hai món không bằng tổng hai giá').toBe(gia1 + gia2);
  });

  test('bỏ món ra thì giỏ trở lại trạng thái trống', async ({ page }) => {
    await page.locator('.item:visible').first().locator('.add').click();
    await page.locator('#bag').click();
    await expect(page.locator('#cart-lines')).not.toBeEmpty();

    await page.locator('#cart-lines .line-x').first().click();

    await expect(page.locator('#cart-empty')).toBeVisible();
    const luu = await page.evaluate(() => localStorage.getItem('bacongau:gio'));
    expect(JSON.parse(luu || '[]'), 'bỏ món rồi mà giỏ vẫn còn lưu').toHaveLength(0);
  });

  test('giỏ hàng còn nguyên sau khi tải lại trang', async ({ page }) => {
    await page.locator('.item:visible').first().locator('.add').click();
    await expect(page.locator('#bag')).toHaveText('1');

    await page.reload();

    await expect(page.locator('#bag'), 'tải lại trang là mất giỏ hàng').toHaveText('1');
  });

});
