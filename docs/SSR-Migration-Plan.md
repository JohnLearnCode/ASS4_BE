# Kế hoạch chuyển API GET /quizzes sang Server-Side Rendering (EJS)

## Hiện trạng

| Yếu tố | Trạng thái |
|--------|-----------|
| `ejs` package | Chưa cài (không có trong `package.json`) |
| View engine config | Chưa setup trong `app.ts` |
| `views/quiz/list.ejs` | File rỗng (0 dòng) |
| Controller `getAllQuizzes` | Trả về JSON qua `ResponseHelper.success` |
| Route `GET /quizzes` | API endpoint trả JSON |
| Layouts/partials (`.hbs`) | Rỗng - không tái sử dụng được |

## Các bước triển khai

### Bước 1: Cài đặt EJS package

```bash
npm install ejs
npm install -D @types/ejs
```

### Bước 2: Cấu hình view engine trong `app.ts`

```typescript
import path from 'path';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Nếu cần static files (CSS, JS):
app.use(express.static(path.join(__dirname, 'public')));
```

### Bước 3: Viết template `views/quiz/list.ejs`

Tạo file EJS hiển thị danh sách quizzes dạng bảng với các cột:

- **Title**
- **Description**
- **Số lượng câu hỏi**
- **Ngày tạo**
- **Actions** (xem chi tiết, sửa, xóa - có thể thêm sau)

Có thể dùng Bootstrap CDN để style cơ bản nếu cần.

### Bước 4: Thêm route + controller render page

**Controller** – thêm function mới trong `controller/quizzes.ts`:

```typescript
export const renderQuizList = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const quizzes = await quizzesService.getAllQuizzes();
    res.render('quiz/list', {
      quizzes,
      title: 'Danh sách Quiz',
    });
  } catch (error) {
    next(error);
  }
};
```

**Router** – thêm route mới trong `router/quizzes.ts`:

```typescript
router.get('/page', quizzesController.renderQuizList);
```

> **Giải thích:** Giữ nguyên API cũ `GET /quizzes` trả JSON để không phá vỡ client hiện tại. Route mới `GET /quizzes/page` sẽ render HTML.

## Lưu ý

- Thư mục `views/layouts/` và `views/partials/` đang dùng Handlebars (`.hbs`), trong khi quiz views dùng EJS. Cần thống nhất một engine (khuyến nghị EJS) nếu muốn dùng layout chung sau này.
- Các file `create.ejs`, `details.ejs`, `edit.ejs` cũng đang rỗng – có thể migrate dần sau.
