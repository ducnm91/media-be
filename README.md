# media-be

NestJS backend. Chạy local với PostgreSQL (Docker).

## Yêu cầu

- Node.js (LTS)
- Docker

## Chạy project ở local

```bash
# 1. Cài dependency
npm install

# 2. Tạo file .env từ mẫu (chỉnh nếu cần)
cp .env.example .env

# 2b. Tạo JWT_SECRET (copy kết quả vào .env, dòng JWT_SECRET=...)
npm run jwt:secret

# 3. Bật PostgreSQL (+ Adminer) trong Docker
npm run db:up

# 4. Chạy app
npm run start:dev
```

App: **http://localhost:3000**  
Adminer (quản lý DB qua browser): **http://localhost:8080** — Server: `postgres`, User/Password: `postgres`, Database: `media_db`

## Tích hợp với Frontend

- **Tài liệu API (Swagger):** **http://localhost:3000/api** — xem danh sách endpoint, request/response, thử API trực tiếp (nhập Bearer token sau khi login).
- **Gửi thông tin API dạng text cho frontend:**
  - **http://localhost:3000/api-json** — OpenAPI spec (JSON), copy hoặc dùng tool convert.
  - **http://localhost:3000/api-doc** — Tài liệu dạng Markdown (endpoint, request, response), mở trong browser rồi copy toàn bộ hoặc “Save as” thành file `.md`.
- **Base URL:** `http://localhost:3000` (hoặc biến môi trường `VITE_API_URL` / `NEXT_PUBLIC_API_URL` tùy stack).
- **CORS:** Đã bật, frontend chạy origin khác (ví dụ localhost:5173) vẫn gọi được API.
- **Auth:** Gửi header `Authorization: Bearer <access_token>` cho route cần đăng nhập (lấy token từ `POST /auth/login`).

## Lệnh thêm

| Lệnh | Mô tả |
|------|--------|
| `npm run jwt:secret` | Tạo chuỗi ngẫu nhiên cho JWT_SECRET (copy vào .env) |
| `npm run db:down` | Tắt PostgreSQL (Docker) |
| `npm run build` | Build production |
| `npm run start:prod` | Chạy bản build |
