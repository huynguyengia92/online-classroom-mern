# Online Classroom

Hệ thống lớp học trực tuyến xây dựng bằng MERN Stack (MongoDB, Express.js, React.js, Node.js).
Giảng viên tạo khóa học, đăng tài liệu, giao bài tập và chấm điểm. Sinh viên ghi danh, học và nộp bài. Quản trị viên quản lý người dùng và danh mục.

## Chức năng

- **Xác thực:** đăng ký, đăng nhập bằng JWT, phân quyền 3 vai trò (Admin, Teacher, Student).
- **Giảng viên:** CRUD khóa học, đăng tài liệu (tải file hoặc link), tạo/xóa bài tập, xem sinh viên ghi danh, chấm điểm.
- **Sinh viên:** xem và tìm khóa học, ghi danh, tải tài liệu, nộp bài (text hoặc file), xem điểm.
- **Quản trị:** khóa/mở khóa tài khoản, quản lý danh mục, quản lý khóa học toàn hệ thống.

## Công nghệ

- Frontend: React (Hooks, React Router, Context API, Axios)
- Backend: Node.js, Express.js (RESTful API: routes / controllers / models), Multer (upload file)
- Cơ sở dữ liệu: MongoDB (Mongoose)
- Bảo mật: JWT, bcryptjs

## Yêu cầu

- Node.js 18 trở lên
- Tài khoản MongoDB Atlas (hoặc MongoDB cài trên máy)

## Cài đặt và chạy

### 1. Backend

```bash
cd server
npm install
```

Tạo file `server/.env` từ mẫu `server/.env.example` rồi điền chuỗi kết nối MongoDB và JWT_SECRET:

```
PORT=5000
MONGO_URI=<chuỗi kết nối MongoDB của bạn>
JWT_SECRET=<chuỗi bí mật bất kỳ>
```

Tạo dữ liệu mẫu (tài khoản, danh mục, khóa học) rồi chạy server:

```bash
npm run seed
npm run dev
```

Server chạy tại http://localhost:5000

### 2. Frontend

Mở terminal khác:

```bash
cd client
npm install
npm start
```

Ứng dụng chạy tại http://localhost:3000

## Tài khoản demo (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị viên | admin@test.com | 123456 |
| Giảng viên | gv1@test.com | 123456 |
| Sinh viên | sv1@test.com | 123456 |

Trang đăng ký chỉ cho tạo tài khoản Sinh viên hoặc Giảng viên. Tài khoản Admin được tạo bằng `npm run seed`.

## API chính

| Nhóm | Endpoint |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Khóa học | `GET/POST /api/courses`, `GET/PUT/DELETE /api/courses/:id`, `GET /api/courses/mine` |
| Tài liệu | `POST /api/courses/:id/materials`, `DELETE /api/courses/:id/materials/:materialId` |
| Ghi danh | `POST /api/courses/:courseId/enroll`, `GET /api/enrollments/mine`, `GET /api/courses/:courseId/students` |
| Bài tập | `POST /api/assignments`, `GET /api/assignments/course/:courseId`, `DELETE /api/assignments/:id` |
| Nộp bài, chấm điểm | `POST /api/assignments/:id/submit`, `PUT /api/assignments/:id/submissions/:submissionId/grade` |
| Admin | `GET /api/admin/users`, `PUT /api/admin/users/:id/toggle`, `GET/POST/PUT/DELETE /api/admin/categories` |
| Upload | `POST /api/upload` |

Các API (trừ đăng ký/đăng nhập) cần header `Authorization: Bearer <token>`.

## Cấu trúc thư mục

```
server/   Backend (models, controllers, routes, middleware, seed.js)
client/   Frontend React (src/pages, src/components, AuthContext)
```