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

## Lưu phim trên Cloudflare R2 + stream HLS

Backend hỗ trợ lưu file HLS (`.m3u8` + segment `.ts`) trên **Cloudflare R2** và trả URL cho frontend dùng **HLS.js** phát.

- **Cấu hình:** Thêm biến R2 vào `.env` (xem `.env.example`: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`). Nếu bucket public (custom domain / r2.dev), thêm `R2_PUBLIC_URL`.
- **Stream URL:** `GET /movies/:id/stream-url` trả `{ url }` — đưa `url` vào HLS.js. Nếu có `R2_PUBLIC_URL` thì `url` trỏ thẳng R2; không thì `url` là proxy qua backend (cần gửi Bearer token khi gọi `/movies/:id/hls` và `/movies/:id/hls/*`).
- **Upload:** Admin gọi `GET /movies/:id/upload-url?filename=master.m3u8` (hoặc `segment0.ts`, …) nhận `{ url, key }`, dùng **PUT** file lên `url`. Sau khi upload xong manifest + segments, **PATCH** phim với `hlsManifestKey: "movies/<id>/master.m3u8"` (đúng với `key` của file manifest).
- **Frontend (HLS.js):** Khi bucket **private** (dùng proxy), mọi request tới `/movies/:id/hls` và `/movies/:id/hls/*` cần header `Authorization: Bearer <token>`. Trong HLS.js dùng `xhrSetup` hoặc `fetchSetup` để gắn token vào request.

### Frontend (HLS.js) — gợi ý

Cài thư viện: `npm install hls.js` (hoặc dùng CDN). Ví dụ phát phim khi đã có `movieId` và `accessToken`:

```javascript
import Hls from 'hls.js';

const API_BASE = 'http://localhost:3000'; // hoặc VITE_API_URL / NEXT_PUBLIC_API_URL
const movieId = '...'; // UUID phim
const token = '...'; // access_token (bắt buộc nếu dùng proxy)

// 1. Lấy URL stream
const { url } = await fetch(`${API_BASE}/movies/${movieId}/stream-url`).then((r) => r.json());

const video = document.querySelector('video');

if (Hls.isSupported()) {
  const hls = new Hls({
    // Khi dùng proxy (bucket private), gửi Bearer token cho mọi request manifest/segment
    xhrSetup: (xhr) => {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    },
  });
  hls.loadSource(url);
  hls.attachMedia(video);
} else if (video.canPlayType('application/vnd.apple.mpegurl')) {
  // Safari native HLS
  video.src = url;
}
```

- Nếu backend trả URL **công khai** (R2_PUBLIC_URL): có thể bỏ `xhrSetup` vì không cần token.
- Nếu trả URL **proxy** (`/movies/:id/hls`): bắt buộc gửi `Authorization: Bearer <token>` qua `xhrSetup` (hoặc `fetchSetup` nếu dùng HLS.js với fetch).

Cấu trúc HLS trên R2 gợi ý: một thư mục cho mỗi phim, ví dụ `movies/<movieId>/master.m3u8` và `movies/<movieId>/segment0.ts`, … (manifest dùng đường dẫn tương đối tới segment).

## Lệnh thêm

## Data test (seed)

Chạy lệnh sau để tạo dữ liệu mẫu (user, thể loại, phim):

```bash
npm run seed
```

Sẽ tạo: **admin@test.com** / **user@test.com** (mật khẩu `password123`), 4 thể loại (Hành động, Tình cảm, Hài, Kinh dị), 3 phim mẫu. Chạy lại nhiều lần vẫn an toàn (bỏ qua bản ghi đã tồn tại).

## Lệnh thêm

| Lệnh                 | Mô tả                                               |
| -------------------- | --------------------------------------------------- |
| `npm run seed`       | Tạo data test (user, genre, movie)                  |
| `npm run jwt:secret` | Tạo chuỗi ngẫu nhiên cho JWT_SECRET (copy vào .env) |
| `npm run db:down`    | Tắt PostgreSQL (Docker)                             |
| `npm run build`      | Build production                                    |
| `npm run start:prod` | Chạy bản build                                      |
