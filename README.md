# VivuViet Frontend

Next.js (App Router) cho trang công khai, dashboard đối tác và trang quản trị.
Backend: repo `vivuviet-backend` (Express + MongoDB).

## Chạy local

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL trỏ tới backend
npm install
npm run dev                  # http://localhost:3000
```

## Cấu trúc route

| Đường dẫn | Nội dung | Layout |
|---|---|---|
| `/`, `/destinations`, `/offers`, `/about` | Trang công khai | `app/(site)` (Header/Footer) |
| `/dashboard` | Dashboard đối tác | `app/(site)` |
| `/admin/login` | Đăng nhập quản trị | `app/admin` |
| `/admin/*` | Trang quản trị (đối tác, dịch vụ, bài viết, địa điểm, sự kiện, thống kê) | `app/admin/(panel)` |

Trang quản trị trước đây là repo riêng `vivuviet-admin` (Vite), nay đã gộp vào đây.
Quyền admin được backend kiểm tra trên mọi API `/api/admin/*`; kiểm tra ở client chỉ để điều hướng.

## Ghi chú

- `lib/axios.js`: trả thẳng body `{ success, message, data }`, reject với `{ message }`.
  Gửi `FormData` phải dùng `multipartConfig` (header mặc định là JSON).
- `components/ui/TextEditorModal.jsx`: trình soạn bài dùng chung cho đối tác và admin (`onSubmit` do trang truyền vào).
