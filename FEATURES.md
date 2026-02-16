# Tóm tắt tính năng — Media BE

Tài liệu này liệt kê toàn bộ tính năng đã có của backend (NestJS) để dùng làm bối cảnh khi tiếp tục phát triển trong cuộc hội thoại mới.

---

## Công nghệ / Hạ tầng

- **Framework:** NestJS 11
- **DB:** PostgreSQL (TypeORM), chạy qua Docker (port 5433), Adminer port 8080
- **Auth:** JWT (Passport), bcrypt cho password
- **Phân quyền:** Role-based (UserRole: SUPER_ADMIN, ADMIN, MANAGER, MODERATOR, EDITOR, USER). Guards: JwtAuthGuard, RolesGuard, OptionalJwtAuthGuard
- **Storage:** Cloudflare R2 (S3-compatible), dùng `@aws-sdk/client-s3` và `@aws-sdk/s3-request-presigner`
- **API docs:** Swagger tại `/api`; xuất OpenAPI JSON `/api-json`, Markdown `/api-doc`
- **CORS:** Bật toàn cục

---

## Auth (`/auth`)

| Endpoint               | Mô tả                                                  | Auth        |
| ---------------------- | ------------------------------------------------------ | ----------- |
| POST `/auth/register`  | Đăng ký (email, password). Trả `user` + `access_token` | Public      |
| POST `/auth/login`     | Đăng nhập. Trả `user` + `access_token`                 | Public      |
| GET `/auth/me`         | Thông tin user hiện tại (id, email, role)              | JWT         |
| GET `/auth/admin-only` | Ví dụ route chỉ admin                                  | JWT + Admin |

---

## Users (`/users`) — Chỉ Admin

| Endpoint                | Mô tả                                                  |
| ----------------------- | ------------------------------------------------------ |
| GET `/users`            | Danh sách user (id, email, role, createdAt, updatedAt) |
| PATCH `/users/:id/role` | Cập nhật role                                          |
| PUT `/users/:id`        | Cập nhật user (email, password, role)                  |

**Entity User:** id (UUID), email (unique), password, role (enum), createdAt, updatedAt.

---

## Genres (`/genres`)

| Endpoint             | Mô tả                                    | Auth   |
| -------------------- | ---------------------------------------- | ------ |
| GET `/genres`        | Danh sách thể loại (sắp theo name)       | Public |
| GET `/genres/:id`    | Chi tiết thể loại                        | Public |
| POST `/genres`       | Tạo thể loại (name, slug?, description?) | Admin  |
| PATCH `/genres/:id`  | Cập nhật thể loại                        | Admin  |
| DELETE `/genres/:id` | Xóa thể loại                             | Admin  |

**Entity Genre:** id, name (unique), slug (nullable), description (nullable), createdAt, updatedAt. **Validation:** create/update kiểm tra name và slug không trùng (update loại trừ bản ghi hiện tại).

---

## Movies (`/movies`)

### Danh sách & Chi tiết

| Endpoint               | Mô tả                                                                                                                                                               | Auth         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| GET `/movies`          | Danh sách phim. Query: `genreId`, `q` (tìm tên/mô tả), `page`, `limit` (mặc định 10, tối đa 50). Trả `{ items, total, page, limit, totalPages }`. Có relation genre | Public       |
| GET `/movies/:id`      | Chi tiết phim (cơ bản, có genre)                                                                                                                                    | Public       |
| GET `/movies/:id/full` | Chi tiết đầy đủ: phim + genre + ratingSummary (average, count) + commentCount. Nếu có JWT: thêm myRating, myProgress (progressSeconds)                              | Optional JWT |

### CRUD (Admin)

| Endpoint             | Mô tả                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST `/movies`       | Tạo phim. Body: title (bắt buộc), genreId (bắt buộc), slug?, description?, posterUrl?, trailerUrl?, hlsManifestKey?, releaseYear?, durationMinutes? |
| PATCH `/movies/:id`  | Cập nhật phim (cùng các field trên, partial)                                                                                                        |
| DELETE `/movies/:id` | Xóa phim                                                                                                                                            |

**Entity Movie:** id, title, slug (nullable), description, posterUrl, trailerUrl, **hlsManifestKey** (nullable, đường dẫn manifest HLS trên R2, vd `movies/<id>/master.m3u8`), releaseYear, durationMinutes, genreId (FK Genre), createdAt, updatedAt. **Validation:** create/update đảm bảo slug unique (update loại trừ bản ghi hiện tại).

### R2 & HLS Stream

| Endpoint                                               | Mô tả                                                                                                                                                                        | Auth                                    |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| GET `/movies/:id/stream-url`                           | Trả `{ url }` cho HLS.js. Nếu cấu hình R2_PUBLIC_URL thì url trỏ thẳng R2; không thì url là proxy backend `/movies/:id/hls`                                                  | Public (chỉ cần phim có hlsManifestKey) |
| GET `/movies/:id/upload-url?filename=...&contentType?` | Presigned PUT URL để client upload file lên R2. Key = `movies/<id>/<filename>`. Sau khi upload xong manifest + segments, PATCH movie với hlsManifestKey = key của file .m3u8 | Admin                                   |
| GET `/movies/:id/hls`                                  | Proxy stream file manifest HLS từ R2                                                                                                                                         | JWT                                     |
| GET `/movies/:id/hls/:file`                            | Proxy segment HLS (cùng thư mục manifest)                                                                                                                                    | JWT                                     |
| GET `/movies/:id/hls/:subdir/:file`                    | Proxy segment HLS (thư mục con, vd 720p/segment0.ts)                                                                                                                         | JWT                                     |

**R2:** Cấu hình qua env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME; tùy chọn R2_PUBLIC_URL, APP_URL. Module `R2Module` (global), `R2Service`: getObjectStream, putObject, getPresignedUploadUrl, getPresignedGetUrl, getPublicUrl, headObject.

---

## Ratings (mount tại `/movies`)

| Endpoint                         | Mô tả                                 | Auth   |
| -------------------------------- | ------------------------------------- | ------ |
| POST `/movies/:id/rate`          | Chấm điểm phim 1–5. Body: `{ score }` | JWT    |
| GET `/movies/:id/rating-summary` | Tổng hợp đánh giá: average, count     | Public |

**Entity Rating:** id, userId, movieId, score (smallint). Unique (userId, movieId). Một user một điểm mỗi phim (upsert).

---

## Comments (mount tại `/movies`)

| Endpoint                                      | Mô tả                                                         | Auth   |
| --------------------------------------------- | ------------------------------------------------------------- | ------ |
| GET `/movies/:id/comments`                    | Danh sách comment của phim (root + replies, có user id/email) | Public |
| POST `/movies/:id/comments`                   | Thêm comment. Body: content, parentId? (để reply)             | JWT    |
| PATCH `/movies/:movieId/comments/:commentId`  | Sửa comment (chỉ chủ comment)                                 | JWT    |
| DELETE `/movies/:movieId/comments/:commentId` | Xóa comment (chủ comment hoặc admin)                          | JWT    |

**Entity Comment:** id, userId, movieId, parentId (nullable), content, createdAt, updatedAt. Quan hệ replies (OneToMany). Service có countByMovie(movieId) dùng cho chi tiết phim full.

---

## Watch History

| Endpoint                          | Mô tả                                                 | Auth |
| --------------------------------- | ----------------------------------------------------- | ---- |
| GET `/watch-history`              | Lịch sử xem của user (danh sách phim + tiến độ)       | JWT  |
| GET `/movies/:id/watch-progress`  | Tiến độ xem phim của user (progressSeconds hoặc null) | JWT  |
| POST `/movies/:id/watch-progress` | Lưu tiến độ. Body: `{ progressSeconds }`              | JWT  |

**Entity WatchHistory:** id, userId, movieId, progressSeconds, lastWatchedAt. Unique (userId, movieId).

---

## Seed

- Lệnh: `npm run seed` (build rồi chạy `dist/seed/run-seed.js`).
- Tạo: 2 user (admin@test.com, user@test.com / password123), 4 genre, 3 movie, ratings, comments, watch history. Idempotent (bỏ qua bản ghi đã tồn tại).

---

## Tính năng chưa có (đã nêu trong README / hội thoại)

- Favorites / Watchlist
- User tự cập nhật profile (đổi mật khẩu/email cho chính mình)
- Phân trang cho danh sách comment
- Gợi ý / Trending phim
- POST /movies với multipart (upload file qua backend) — hiện chỉ presigned URL, client PUT thẳng lên R2

---

## File / Cấu trúc chính

- `src/auth`: register, login, JWT, Guards (JwtAuthGuard, OptionalJwtAuthGuard, RolesGuard), decorators (CurrentUser, Roles)
- `src/users`: CRUD admin, updateRole
- `src/genres`: CRUD, slug/name unique khi create & update
- `src/movies`: CRUD, findAll pagination, findOneFull, stream-url, upload-url, proxy HLS (R2)
- `src/ratings`: rate, getSummary, getUserRating
- `src/comments`: findByMovie, create, update, remove, countByMovie
- `src/watch-history`: getMyHistory, getProgress, saveProgress
- `src/r2`: R2Service, R2Module (global)
- `src/seed`: SeedService, tạo data mẫu

Để tiếp tục xây dựng tính năng mới, tham chiếu file này và README.md (chạy project, env, R2, HLS.js frontend gợi ý).
