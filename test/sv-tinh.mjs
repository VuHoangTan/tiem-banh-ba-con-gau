// Máy chủ tĩnh nhỏ để chạy test trên bản ở máy (và trên GitHub Actions).
//
// Playwright tự gọi file này — xem mục `webServer` trong playwright.config.js.
// Chạy tay:  node sv-tinh.mjs
//
// Nó bắt chước một điểm của Cloudflare Pages: tự cắt đuôi `.html`, để
// `/bacongau-cuoi` mở được giống hệt trên mạng.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THU_MUC_NAY = path.dirname(fileURLToPath(import.meta.url));
const GOC = path.resolve(THU_MUC_NAY, '..', 'web');
const CONG = Number(process.env.CONG || 8231);

const KIEU = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.avif': 'image/avif',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2',
};

http.createServer((req, res) => {
  let duongDan;
  try {
    duongDan = decodeURIComponent(req.url.split('?')[0]);
  } catch {
    res.writeHead(400).end('duong dan hong');
    return;
  }
  if (duongDan === '/') duongDan = '/index.html';

  let f = path.join(GOC, duongDan);
  // Cloudflare Pages cắt đuôi .html — làm giống để test khớp với bản trên mạng
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';

  // Chặn đi ngược ra ngoài thư mục web/
  if (!path.resolve(f).startsWith(path.resolve(GOC))) {
    res.writeHead(403).end('cam');
    return;
  }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404).end('khong co');
    return;
  }

  res.writeHead(200, { 'Content-Type': KIEU[path.extname(f).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(CONG, () => console.log(`San sang o http://localhost:${CONG}  (goc: ${GOC})`));
