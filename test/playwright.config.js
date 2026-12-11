// Cấu hình Playwright cho web Tiệm Bánh Ba Con Gấu.
//
// MẶC ĐỊNH: tự mở một máy chủ tĩnh ở thư mục `web/` rồi test chính mã trong kho này.
//   npx playwright test
//
// MUỐN TEST BẢN ĐANG CHẠY TRÊN MẠNG: đặt biến DIA_CHI, lúc đó không mở máy chủ nào.
//   PowerShell:  $env:DIA_CHI = "https://hoagtan-bacongau.pages.dev"; npx playwright test
//   bash:        DIA_CHI=https://hoagtan-bacongau.pages.dev npx playwright test

const { defineConfig, devices } = require('@playwright/test');

const CONG = 8231;
const DIA_CHI_NGOAI = process.env.DIA_CHI;            // có thì test bản trên mạng
const DIA_CHI = DIA_CHI_NGOAI || `http://localhost:${CONG}`;
const TREN_CI = !!process.env.CI;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,

  // Trên CI: chạy lại 1 lần nếu đỏ, để mạng chập chờn không bị tính là lỗi thật.
  retries: TREN_CI ? 1 : 0,
  forbidOnly: TREN_CI,

  reporter: TREN_CI
    ? [['github'], ['list'], ['html', { open: 'never', outputFolder: 'bao-cao' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'bao-cao' }]],

  use: {
    baseURL: DIA_CHI,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
  },

  // Không đặt DIA_CHI thì Playwright tự bật máy chủ tĩnh, test xong tự tắt.
  webServer: DIA_CHI_NGOAI ? undefined : {
    command: 'node sv-tinh.mjs',
    url: `http://localhost:${CONG}/`,
    reuseExistingServer: !TREN_CI,
    timeout: 30_000,
  },

  projects: [
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        // Ở máy thì dùng Chrome đã cài sẵn (khỏi tải thêm ~150 MB).
        // Trên CI không có Chrome, dùng bản Chromium do Playwright tải về.
        channel: TREN_CI ? undefined : 'chrome',
        viewport: { width: 1280, height: 900 },
      },
    },
  ],
});
