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

# 3. Bật PostgreSQL (+ Adminer) trong Docker
npm run db:up

# 4. Chạy app
npm run start:dev
```

App: **http://localhost:3000**  
Adminer (quản lý DB qua browser): **http://localhost:8080** — Server: `postgres`, User/Password: `postgres`, Database: `media_db`

## Lệnh thêm

| Lệnh | Mô tả |
|------|--------|
| `npm run db:down` | Tắt PostgreSQL (Docker) |
| `npm run build` | Build production |
| `npm run start:prod` | Chạy bản build |
