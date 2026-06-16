# Kế hoạch triển khai Authentication (Session-based, không JWT)

## 1. Tổng quan kiến trúc

```
Client (Browser/Postman)
    |
    | POST /auth/login { username, password }
    | POST /auth/register { username, password, admin? }
    | POST /auth/logout
    v
Express Server (express-session)
    |
    |-- Session ID stored in cookie (connect.sid)
    |-- Session data (userId, username, admin) stored in memory
    v
Auth Middleware (isAuthenticated, isAdmin)
    |
    v
Protected Routes (quizzes, questions)
    |
    v
Controllers / Services / Models
    |
    v
MongoDB (Users collection, Questions.author refs User)
```

## 2. Các thành phần đã triển khai

### 2.1. Model
- `models/user.ts` — User schema: username (unique), password (bcrypt-hashed), admin (boolean)
  - `pre('save')` hook tự động hash password
  - `comparePassword()` method để kiểm tra mật khẩu

### 2.2. Types
- `types/auth/enums.ts` — AuthMessage enum (thông báo lỗi/thành công)
- `types/auth/request.ts` — LoginRequest, RegisterRequest interfaces

### 2.3. Validator
- `validator/auth.ts` — Joi schemas cho login/register

### 2.4. Service
- `service/auth.ts` — register(), login(), getCurrentUser()

### 2.5. Controller
- `controller/auth.ts` — register, login, logout, me

### 2.6. Router
- `router/auth.ts` — POST /auth/register, POST /auth/login, POST /auth/logout, GET /auth/me

### 2.7. Middleware
- `middleware/auth.ts` — `isAuthenticated` (check session.userId), `isAdmin` (check session.admin)

### 2.8. Session config (app.ts)
- `express-session` với secret từ .env, cookie maxAge 24h

## 3. Luồng xác thực

### Register
1. POST /auth/register → validate → check username tồn tại → hash password → save → return user info

### Login
1. POST /auth/login → validate → find user → compare password → set session (userId, username, admin) → return user info

### Logout
1. POST /auth/logout → destroy session → clear cookie → return success

### Protected routes
1. Middleware `isAuthenticated` kiểm tra `req.session.userId`
2. Nếu không có → 401 Unauthorized
3. Question creation tự động gán `author = req.session.userId`

## 4. Các bước triển khai tiếp theo (nếu cần)

### 4.1. Frontend (EJS) — Trang đăng nhập/đăng ký
- Tạo `views/auth/login.ejs` — form đăng nhập (username, password)
- Tạo `views/auth/register.ejs` — form đăng ký (username, password, admin checkbox)
- Tạo `controller/auth.ts:renderLogin`, `renderRegister`
- Thêm routes GET /auth/login/page, GET /auth/register/page

### 4.2. Phân quyền chi tiết
- `isAdmin` middleware cho các route chỉ admin mới được truy cập (e.g., xóa user)
- Gán `author` khi tạo quiz (nếu cần)

### 4.3. Session store (production)
- Hiện tại session lưu trong memory (mất khi restart server)
- Chuyển sang connect-mongo hoặc Redis store cho production

### 4.4. Environment variables cần thêm
```
SESSION_SECRET=your-session-secret-key
```

## 5. API endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| POST | /auth/register | No | Đăng ký tài khoản |
| POST | /auth/login | No | Đăng nhập |
| POST | /auth/logout | Yes | Đăng xuất |
| GET | /auth/me | Yes | Lấy thông tin user hiện tại |

## 6. Các route đã được bảo vệ (author từ session)
- `POST /quizzes/:id/question` — gán author = userId từ session
- `POST /quizzes/:id/questions` (bulk) — gán author = userId từ session
