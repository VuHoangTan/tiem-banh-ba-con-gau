// Cấu hình Playwright cho web Tiệm Bánh Ba Con Gấu.
//
// Mặc định chạy trên BẢN SỐNG. Muốn chạy trên máy (sau khi sửa file, trước khi đẩy lên):
//   1. mở máy chủ tĩnh ở thư mục web\   (ví dụ: npx serve ../web -l 8080)
//   2. $env:DIA_CHI = "http://localhost:8080"; npx playwright test
//
// Dùng Chrome đã cài sẵn trên máy (channel: 'chrome') nên KHÔNG phải tải thêm
// trình duyệt ~150 MB. Nếu máy nào không có Chrome thì đổi thành:
//   channel: undefined   rồi chạy  npx playwright install chromium

const { defineConfig, devices } = require('@playwright/test');

const DIA_CHI = process.env.DIA_CHI || 'https://hoagtan-bacongau.pages.dev';

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'bao-cao' }]],

  use: {
    baseURL: DIA_CHI,
    // Lỗi mới chụp ảnh / quay video, chạy xanh thì không lưu gì cho đỡ rác.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
  },

  // Chỉ một bộ: nhóm test giao diện tự đổi khổ màn hình sang 390px bên trong,
  // nên không cần chạy cả bộ hai lần.
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1280, height: 900 } },
    },
  ],
});
