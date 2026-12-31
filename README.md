<div align="center">

  <h1>Verisem - Web Portal</h1>
  <h3>Giao diện tuyển dụng cho ứng viên, nhà tuyển dụng và quản trị viên</h3>

  <p>
    Ứng dụng Next.js (App Router) của Verisem: bảng tin việc làm công khai, không gian ứng viên với thư viện CV
    và tự chấm điểm, không gian HR với bảng xếp hạng ứng viên có giải thích, Kanban theo quy trình tuyển dụng,
    cảnh báo gian lận tài liệu và săn ứng viên, cùng trang quản trị hệ thống. Hỗ trợ tiếng Việt và tiếng Anh.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4-black?logo=next.js&logoColor=white" alt="Next.js">
    <img src="https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black" alt="React 19">
    <img src="https://img.shields.io/badge/TailwindCSS-4.3-38bdf8?logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4">
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white" alt="TanStack Query">
    <img src="https://img.shields.io/badge/Zustand-5-brown" alt="Zustand">
  </p>

</div>

<br />

Kho mã nguồn **frontend** của **Verisem**, đồ án tốt nghiệp ngành Công nghệ Thông tin. Mọi dữ liệu, phân quyền và điểm số đến từ API ở kho [Verisem-Backend](https://github.com/hvt299/Verisem-Backend); web chỉ hiển thị và không tự quyết định quyền truy cập.

---

## Mục lục

- [1. Công nghệ sử dụng](#1-công-nghệ-sử-dụng)
- [2. Kiến trúc](#2-kiến-trúc)
- [3. Chức năng theo nhóm người dùng](#3-chức-năng-theo-nhóm-người-dùng)
- [4. Ảnh minh họa](#4-ảnh-minh-họa)
- [5. Cài đặt và khởi chạy](#5-cài-đặt-và-khởi-chạy)
- [6. Cấu trúc thư mục](#6-cấu-trúc-thư-mục)
- [7. Kết nối backend](#7-kết-nối-backend)
- [8. Tác giả](#8-tác-giả)

---

## 1. Công nghệ sử dụng

Phiên bản lấy từ `package.json` (bản cài đặt hiện tại: Next.js 16.4.6, React 19.3.1, Tailwind CSS 4.3.3).

| Nhóm | Thư viện | Phiên bản | Vai trò |
| :--- | :--- | :--- | :--- |
| Nền tảng | Next.js, React, TypeScript | `^16.4.3`, `^19.3.1`, `^5` | App Router, React Compiler (`babel-plugin-react-compiler`), kiểu tĩnh |
| Kiểu API | openapi-typescript | `^7.13.0` | Sinh `types/api-schema.ts` từ OpenAPI của backend |
| Giao diện | Tailwind CSS, next-themes, Framer Motion, Lucide React, clsx + tailwind-merge | `^4.3.3`, `^0.4.6`, `^12.43.0`, `^1.61.0`, `^2.1.1` / `^3.7.0` | Giao diện, chế độ sáng/tối, hiệu ứng, biểu tượng |
| Trạng thái | TanStack React Query, Zustand, Axios | `^5.104.5`, `^5.0.16`, `^1.20.0` | Dữ liệu từ server, trạng thái phía client, HTTP client (cookie, xử lý lỗi tập trung) |
| Tương tác | @dnd-kit/core, Recharts, CKEditor 5, react-select, react-hot-toast | `^6.3.1`, `^3.10.1`, `^48.5.2`, `^5.10.2`, `^2.6.0` | Kanban kéo thả, biểu đồ, soạn JD, chọn nhiều, thông báo |
| Đăng nhập, chống bot | @react-oauth/google, @marsidev/react-turnstile | `^0.13.4`, `^1.6.1` | Đăng nhập Google, Cloudflare Turnstile (LinkedIn qua trang callback `/linkedin`) |

---

## 2. Kiến trúc

* **65 trang** chia thành 6 route group theo đối tượng, mỗi nhóm có layout và thanh điều hướng riêng:

  | Route group | Đối tượng | Số trang | Ví dụ |
  | :--- | :--- | :---: | :--- |
  | `(public)` | Khách | 13 | Trang chủ, bảng tin việc làm và chi tiết, công ty và chi tiết, cẩm nang nghề nghiệp, bảng giá, giới thiệu, hỗ trợ, điều khoản, quyền riêng tư |
  | `(auth)` | Khách | 7 | Đăng nhập, đăng ký, xác thực email, quên và đặt lại mật khẩu |
  | `(applicant)` | Ứng viên | 12 | Tổng quan, thư viện CV, thư giới thiệu, đơn đã nộp, việc và công ty đã lưu, tự chấm điểm, gói cước, hồ sơ, thông báo |
  | `(hr)` | HR Owner, HR Member | 13 | Tổng quan, danh sách chiến dịch, tạo/sửa JD, chi tiết job (xếp hạng và Kanban), kho hồ sơ, săn ứng viên, ứng viên săn được, thống kê, gói cước, cài đặt |
  | `(admin)` | Quản trị viên | 19 | Tổng quan, công ty (KYC), tin tuyển dụng, CV, thư giới thiệu, kỹ năng, địa giới, gói cước, cấu hình hệ thống, cẩm nang, ticket, báo cáo vi phạm, nhật ký, thông báo |
  | `(preview)` | Quản trị viên | 1 | Xem trước bài cẩm nang bằng đúng giao diện trang công khai |

  Ngoài ra có trang callback `/linkedin` cho đăng nhập LinkedIn.
* **`proxy.ts`** (middleware của Next.js 16) chuyển tiếp `/api/v1/*` tới backend và chuyển hướng người dùng về khu vực của vai trò mình; mọi quyết định phân quyền vẫn được backend kiểm tra lại.
* **`features/`**: 14 module theo nghiệp vụ (admin, application, auth, billing, blog, candidate, company, contact, interview, job, search, subscription, system, workspace), mỗi module gồm hàm gọi API và hook React Query.
* **`components/`**: thành phần giao diện nhóm theo nghiệp vụ trên một thư viện dùng chung (`ui/`, `shared/`, `layout/`); **`store/`**: 5 store Zustand (`useAuthStore`, `useHRViewStore`, `useLanguageStore`, `useShortcutStore`, `useUIStore`).
* **Đa ngôn ngữ:** chuỗi giao diện nằm trong `locales/vi` và `locales/en`; đổi ngôn ngữ có hiệu lực ngay, ngôn ngữ được lưu trong cookie `NEXT_LOCALE` để server render đúng.

---

## 3. Chức năng theo nhóm người dùng

### 3.1. Khách (`(public)`)

* **Trang chủ:** việc làm nổi bật và mới nhất (có phân trang), công ty tiêu biểu, quy trình, thống kê, câu hỏi thường gặp.
* **Bảng tin việc làm** (`/jobs`): tìm kiếm và lọc phía server theo từ khóa, ngành, cấp bậc, kinh nghiệm, kỹ năng, hình thức làm việc, loại hợp đồng, địa giới 3 cấp (tỉnh/thành, quận/huyện, phường/xã), mức lương, công ty; sắp xếp và phân trang.
* **Chi tiết việc làm:** mô tả, yêu cầu (kỹ năng, ngôn ngữ, chứng chỉ, đánh dấu yêu cầu knock-out), việc liên quan, nút ứng tuyển và báo cáo vi phạm.
* **Trang công ty:** thông tin, các việc đang mở và đánh giá trải nghiệm tuyển dụng của ứng viên đã đi tới vòng phỏng vấn (ẩn danh, 1–5 sao, chủ công ty được phản hồi).
* **Bảng giá:** các gói cho ứng viên và doanh nghiệp, thanh toán bằng mã VietQR (xác nhận tự động qua SePay). Nâng gói được trừ tiền theo số ngày còn lại, gói thấp hơn đặt trước được, công ty có thể yêu cầu báo giá gói riêng.
* **Cẩm nang nghề nghiệp:** tìm, lọc theo người đọc và danh mục; trang bài có mục lục, bài liên quan và việc làm phù hợp. Phần nào bài không có thì không hiển thị.

* **Tìm nhanh và phím tắt** (sau khi đăng nhập): `Ctrl+K` mở ô tìm trang, tin, ứng viên, công ty theo đúng quyền; `?` mở bảng phím tắt.

### 3.2. Ứng viên (`(applicant)`)

* **Thư viện CV và thư giới thiệu:** tải PDF/DOCX hoặc thêm qua link; backend phân tích CV một lần khi tải lên. File được xem qua link có hạn do backend cấp: PDF hiển thị ngay trong trình duyệt, Word qua Google Docs Viewer.
* **Ứng tuyển:** chọn CV trong thư viện, kèm thư giới thiệu; theo dõi trạng thái đơn và lịch phỏng vấn, rút đơn.
* **Tự chấm điểm** (`/applicant/self-score`): chọn một việc làm và một CV, xem điểm tổng và xếp hạng, 4 điểm thành phần, các khoản phạt, danh sách kỹ năng còn thiếu (có đánh dấu knock-out) và cảnh báo nếu CV bị phát hiện nội dung ẩn; **AI Mentor** gợi ý viết lại từng đoạn CV (trừ credit, tùy gói).
* **Tổng quan:** độ hoàn thiện hồ sơ, việc làm gợi ý theo kỹ năng trong CV, đơn gần đây, biểu đồ.
* Việc và công ty đã lưu, thông báo, hồ sơ cá nhân, tùy chọn "cho nhà tuyển dụng tìm thấy tôi", gói cước.

### 3.3. Nhà tuyển dụng (`(hr)`)

* **Tạo và sửa chiến dịch:** wizard nhiều bước, soạn JD bằng CKEditor, kỹ năng bắt buộc/ưu tiên kèm số năm và cờ knock-out, ngôn ngữ, chứng chỉ, trọng số chấm điểm riêng cho job (nếu gói cho phép).
* **Chi tiết job:** bảng xếp hạng ứng viên theo điểm (điểm tổng, xếp hạng, huy hiệu, kỹ năng khớp/thiếu, cảnh báo gian lận); cửa sổ chi tiết điểm theo từng tiêu chí và từng kỹ năng; **Kanban** kéo thả theo đúng quy trình tuyển dụng (bước sai bị từ chối, từ chối phải có lý do); lên lịch các vòng phỏng vấn kèm email mời; câu hỏi phỏng vấn do AI sinh; xuất CSV.
* **Kho hồ sơ:** CV do công ty tải lên và ứng viên đã nộp đơn, gộp theo người, gắn nhãn và ghi chú, ghép vào job (một hoặc nhiều CV).
* **Săn ứng viên:** chấm các ứng viên đồng ý được tìm thấy theo một job, ẩn email/số điện thoại, mời ứng tuyển; kết quả được lưu theo job.
* **Phân quyền:** HR Owner quản lý thành viên, phòng ban, gói cước và thấy toàn bộ job; HR Member chỉ thấy và thao tác trên job được giao, có trang tổng quan với lịch phỏng vấn của mình.

### 3.4. Quản trị viên (`(admin)`)

* Duyệt hồ sơ pháp nhân (KYC) của doanh nghiệp; quản lý người dùng, tin tuyển dụng, CV và thư giới thiệu.
* **Cấu hình hệ thống:** ma trận trọng số theo ngành ($w_{\text{skill}}, w_{\text{nlp}}, w_{\text{exp}}, w_{\text{edu}}$ và hệ số $\alpha$), chi phí credit, cấu hình thanh toán; thay đổi có hiệu lực ngay ở backend.
* Từ điển kỹ năng (tên chuẩn và alias), địa giới hành chính, gói cước, cẩm nang (tự lưu nháp, xem trước, hẹn giờ, lưu trữ, khôi phục bài đã xóa), ticket hỗ trợ, báo cáo vi phạm (khóa tin, ẩn đánh giá), nhật ký kiểm toán, thống kê.

---

## 4. Ảnh minh họa

Ảnh trong `public/demo/`, chụp ngày 31/12/2026 với dữ liệu mẫu (bản sao lưu cùng ngày trong repo backend). Người và hồ sơ trong ảnh là dữ liệu mẫu.

### Trang công khai
Trang chủ và danh sách việc làm.

![Trang chủ](public/demo/landing.png)
![Danh sách việc làm](public/demo/jobs.png)

### Ứng viên: theo dõi hồ sơ và lịch phỏng vấn
![Việc làm đã nộp](public/demo/applicant-applications.png)

### Ứng viên: tự chấm điểm CV trước khi nộp
![Tự chấm điểm](public/demo/applicant-self-score.png)

### Nhà tuyển dụng: bảng xếp hạng có câu trích từ CV
![Bảng xếp hạng ứng viên](public/demo/hr-ranking.png)

### Nhà tuyển dụng: cảnh báo CV gian lận
![Cảnh báo CV gian lận](public/demo/cv-integrity-report.png)

### Nhà tuyển dụng: Kanban
![Kanban tuyển dụng](public/demo/hr-kanban.png)

### Nhà tuyển dụng: lịch phỏng vấn theo tuần
![Lịch phỏng vấn](public/demo/hr-interviews.png)

### Nhà tuyển dụng: gói cước và credit
![Gói cước và credit](public/demo/hr-billing.png)

### Quản trị viên: tổng quan, phân tích và soạn cẩm nang
![Tổng quan hệ thống](public/demo/admin-dashboard.png)
![Phân tích hệ thống](public/demo/admin-analytics.png)
![Soạn bài cẩm nang](public/demo/admin-blog-editor.png)

---

## 5. Cài đặt và khởi chạy

### Yêu cầu

* Node.js 20 trở lên (CI dùng Node.js 22), npm.
* Backend Verisem đang chạy (mặc định `http://localhost:8000`).

### Cài đặt

```bash
git clone https://github.com/hvt299/Verisem-Web.git
cd Verisem-Web
npm install
cp .env.example .env.local      # rồi điền các giá trị
```

### Biến môi trường (`.env.local`)

```env
# Chỉ phía server (proxy.ts đọc, không gửi xuống trình duyệt). Không kèm /api/v1.
BACKEND_ORIGIN=http://localhost:8000
# Trùng PROXY_SHARED_SECRET của backend, để API giới hạn tần suất theo IP thật của trình duyệt
PROXY_SHARED_SECRET=

# Các biến NEXT_PUBLIC_* được đóng gói vào mã chạy trên trình duyệt: không đặt bí mật ở đây
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_LINKEDIN_CLIENT_ID=
NEXT_PUBLIC_CLOUDFLARE_SITE_KEY=
NEXT_PUBLIC_ENABLE_PAYMENT_SIMULATION=
```

### Lệnh

```bash
npm run dev              # môi trường phát triển, http://localhost:3000
npm run build            # bản production
npm run start            # chạy bản production đã build
npm run lint             # ESLint
npm run generate-types   # sinh lại types/api-schema.ts (cần backend chạy ở 127.0.0.1:8000)
npx tsc --noEmit         # kiểm tra kiểu, giống bước CI
```

**Triển khai:** Vercel build mỗi commit và xuất bản nhánh `main`; đặt `BACKEND_ORIGIN` và `PROXY_SHARED_SECRET` trong biến môi trường của Vercel. Workflow `.github/workflows/ci.yaml` chạy `tsc --noEmit` cho mỗi push/PR vào `main` và `dev`.

---

## 6. Cấu trúc thư mục

```text
Verisem-Web/
├── app/                    # App Router
│   ├── (public)/           # 13 trang công khai
│   ├── (auth)/             # 5 trang xác thực
│   ├── (applicant)/applicant/   # 12 trang của ứng viên
│   ├── (hr)/hr/            # 13 trang của nhà tuyển dụng
│   ├── (admin)/admin/      # 19 trang quản trị
│   ├── (preview)/          # xem trước bài cẩm nang, ngoài khung quản trị
│   ├── linkedin/           # callback đăng nhập LinkedIn
│   ├── layout.tsx, providers.tsx   # layout gốc, React Query, theme, ngôn ngữ
│   └── error.tsx, not-found.tsx, loading.tsx
├── components/             # Giao diện theo nghiệp vụ: admin, auth, billing, blog, candidates (Kanban, kho hồ sơ),
│                           #   companies, hr, jobs (form chiến dịch, chi tiết job), landing, layout, modals, shared, ui
├── features/               # 14 module nghiệp vụ: *.service.ts (gọi API) và hook React Query
├── store/                  # 5 store Zustand
├── lib/                    # api-client (Axios), api-base, query-client, ngôn ngữ
├── hooks/                  # Hook dùng chung (credit, gói cước, trọng số ngành, ...)
├── locales/{vi,en}/        # Chuỗi giao diện tiếng Việt / tiếng Anh
├── constants/, types/, utils/   # Hằng số, kiểu (gồm api-schema.ts sinh từ OpenAPI), tiện ích
├── public/                 # Ảnh tĩnh và ảnh minh họa (demo/)
└── proxy.ts                # Chuyển tiếp /api/v1 tới backend, chuyển hướng theo vai trò
```

---

## 7. Kết nối backend

Trình duyệt chỉ gọi `/api/v1/*` trên chính domain của web; `proxy.ts` chuyển tiếp tới backend (`BACKEND_ORIGIN`):

* Phiên đăng nhập là cookie `token` httpOnly do API đặt. JavaScript không đọc được token; web không tự lưu token và không gửi header `Authorization`.
* Proxy gửi kèm IP thật của trình duyệt và `PROXY_SHARED_SECRET`, để API giới hạn tần suất theo từng người dùng.
* File riêng tư (CV, thư giới thiệu, giấy phép) đến từ API dưới dạng link `/api/v1/files/view?token=...` hết hạn sau 60 phút; tải lại trang để nhận link mới.

---

## 8. Tác giả

Đồ án tốt nghiệp được nghiên cứu và phát triển bởi:

* **Hứa Viết Thái** — Mã sinh viên: `22IT262`  
  Email: [huavietthai299@gmail.com](mailto:huavietthai299@gmail.com) | GitHub: [https://github.com/hvt299](https://github.com/hvt299)
* **Phạm Thế Anh** — Mã sinh viên: `22IT007`  
  Email: [pacman16012004@gmail.com](mailto:pacman16012004@gmail.com) | GitHub: [https://github.com/giodong34567](https://github.com/giodong34567)
