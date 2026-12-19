{
  "name": "anh-tu-v1",
  "main": "worker.js",
  "compatibility_date": "2026-12-01",
  // Smart Placement: giúp Worker gọi Google Gemini từ vùng được hỗ trợ (tránh lỗi "User location is not supported" khi ở Việt Nam).
  // Đặt ở đây để mỗi lần triển khai từ GitHub không bị trả về "Default".
  "placement": { "mode": "smart" },
  "assets": {
    "directory": "./",
    "binding": "ASSETS",
    "run_worker_first": ["/api/*"]
  }
}