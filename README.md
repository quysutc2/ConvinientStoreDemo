# ConvinientStore - Hệ thống Quản lý Cửa hàng Tiện lợi

> Hệ thống quản lý toàn diện cho cửa hàng tiện lợi: POS, tồn kho, nhân sự, khách hàng, khuyến mãi và báo cáo.

## Mục lục

- [Tổng quan](#tổng-quan)
- [Tính năng](#tính-năng)
- [Công nghệ](#công-nghệ)
- [Cài đặt](#cài-đặt)
- [Cấu hình](#cấu-hình)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Phân quyền người dùng](#phân-quyền-người-dùng)
- [Hướng dẫn sử dụng](#hướng-dẫn-sử-dụng)
- [Đóng góp](#đóng-góp)

---

## Tổng quan

**ConvinientStore** là hệ thống phần mềm quản lý cửa hàng tiện lợi được xây dựng bằng React + Express + SQL Server, hỗ trợ:

- **Bán hàng POS** - Giao diện trực quan, tìm kiếm nhanh, thanh toán đa phương thức
- **Quản lý kho** - Theo dõi tồn kho real-time, cảnh báo hết hàng
- **Quản lý nhân sự** - Chấm công, quản lý ca làm việc
- **Chương trình khách hàng** - Tích điểm, phân hạng thành viên
- **Báo cáo & Phân tích** - Dashboard với biểu đồ xu hướng doanh thu

---

## Tính năng

### Bán hàng (POS)
- [x] Tìm kiếm sản phẩm theo tên/SKU
- [x] Tính tổng tiền, áp dụng khuyến mãi tự động
- [x] Thanh toán tiền mặt / thẻ / chuyển khoản
- [x] In hóa đơn sau thanh toán
- [x] Tích điểm khách hàng thành viên
- [x] Xử lý đổi/trả hàng

### Quản lý kho
- [x] CRUD sản phẩm (thêm/sửa/xóa)
- [x] Import/Export Excel
- [x] Theo dõi tồn kho real-time
- [x] Cảnh báo sắp hết hàng (ngưỡng tối thiểu)
- [x] Nhập hàng từ nhà cung cấp
- [x] Kiểm kho định kỳ (đối chiếu thực tế vs sổ sách)

### Nhà cung cấp
- [x] CRUD nhà cung cấp
- [x] Theo dõi công nợ NCC
- [x] Lịch sử giao dịch

### Khuyến mãi
- [x] CRUD chương trình khuyến mãi
- [x] Giảm theo % hoặc số tiền cố định
- [x] Điều kiện đơn hàng tối thiểu
- [x] Áp dụng tự động tại POS

### Khách hàng
- [x] CRUD khách hàng thành viên
- [x] Tra cứu theo số điện thoại
- [x] Phân hạng (Silver/Gold/Diamond)
- [x] Tích điểm tự động (1 điểm / 10,000đ)

### Nhân sự & Chấm công
- [x] Quản lý tài khoản nhân viên
- [x] Check-in / Check-out
- [x] Lịch sử chấm công

### Báo cáo
- [x] Dashboard tổng quan
- [x] Biểu đồ xu hướng doanh thu
- [x] Xuất báo cáo Excel
- [x] Báo cáo hàng bán chạy/chậm
- [x] Báo cáo tồn kho, công nợ NCC

### Hệ thống
- [x] Đăng nhập / Đổi mật khẩu (JWT + bcrypt)
- [x] Phân quyền theo vai trò
- [x] Ghi log hoạt động
- [x] Sao lưu & Phục hồi dữ liệu

---

## Công nghệ

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Recharts** - Biểu đồ
- **XLSX** - Export Excel
- **Lucide React** - Icons
- **CSS Variables** - Styling

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **JSON Web Token (JWT)** - Authentication
- **Bcryptjs** - Password hashing
- **MSSQL** - SQL Server driver

### Database
- **SQL Server** - Database

---

## Cài đặt

### Yêu cầu
- Node.js 16+
- SQL Server 2019+
- npm hoặc yarn

### 1. Clone dự án
```bash
git clone https://github.com/yourusername/ConvinientStoreDemo.git
cd ConvinientStoreDemo
```

### 2. Cài đặt dependencies
```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

### 3. Cấu hình Database
Tạo database từ file schema:
```bash
# SQL Server Management Studio
# Mở file server/schema.sql và chạy
```

### 4. Cấu hình Environment
```bash
# Backend - server/.env
DB_SERVER=localhost
DB_NAME=ConvenientStoreDB
DB_USER=sa
DB_PASSWORD=your_password
JWT_SECRET=your_jwt_secret
PORT=5000
```

### 5. Chạy ứng dụng
```bash
# Terminal 1: Backend
cd server
node index.js

# Terminal 2: Frontend
npm run dev
```

### 6. Truy cập
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## Cấu hình

### Tài khoản mặc định

| Username | Mật khẩu | Vai trò |
|----------|----------|---------|
| admin | 123456 | Quản trị hệ thống |
| manager1 | 123456 | Quản lý cửa hàng |
| cashier1 | 123456 | Thu ngân |
| stocker1 | 123456 | Nhân viên kho |
| accountant1 | 123456 | Kế toán |

---

## Database Schema

### Tables chính

```sql
-- 0. Nhân viên
Employees (
  EmployeeID INT PRIMARY KEY,
  Username NVARCHAR(50) UNIQUE,
  PasswordHash NVARCHAR(MAX),
  FullName NVARCHAR(255),
  Role NVARCHAR(50),  -- admin, manager, cashier, stocker, accountant
  Status NVARCHAR(20),
  CreatedAt DATETIME
)

-- 1. Danh mục
Categories (CategoryID, Name, Description)

-- 2. Nhà cung cấp
Suppliers (SupplierID, Name, Phone, Address, TaxCode, Status)

-- 3. Sản phẩm
Products (
  SKU NVARCHAR(50) PRIMARY KEY,
  Name NVARCHAR(255),
  CategoryID INT,
  Price DECIMAL(18,2),
  Stock INT,
  Threshold INT,
  Status NVARCHAR(20),
  IsActive BIT
)

-- 4. Khách hàng
Customers (
  CustomerID NVARCHAR(50) PRIMARY KEY,
  Name NVARCHAR(255),
  Phone NVARCHAR(20) UNIQUE,
  Points INT,
  Tier NVARCHAR(20),  -- Silver, Gold, Diamond
  CreatedAt DATETIME
)

-- 5. Khuyến mãi
Promotions (
  PromotionID INT PRIMARY KEY,
  Name NVARCHAR(255),
  Type NVARCHAR(50),  -- Percentage, FixedAmount
  Value DECIMAL(18,2),
  StartDate DATETIME,
  EndDate DATETIME,
  MinOrderAmount DECIMAL(18,2),
  IsActive BIT
)

-- 6. Đơn hàng
Orders (
  OrderID INT PRIMARY KEY,
  CustomerID NVARCHAR(50),
  EmployeeID INT,
  PromotionID INT,
  Subtotal DECIMAL(18,2),
  Discount DECIMAL(18,2),
  Tax DECIMAL(18,2),
  Total DECIMAL(18,2),
  PaymentMethod NVARCHAR(50),
  OrderDate DATETIME
)

-- 7. Chi tiết đơn hàng
OrderItems (OrderItemID, OrderID, ProductSKU, Quantity, Price)

-- 8. Đơn nhập hàng
PurchaseOrders (POID, SupplierID, EmployeeID, OrderDate, TotalAmount, Status)

-- 9. Chi tiết đơn nhập
PurchaseOrderItems (POI_ID, POID, ProductSKU, Quantity, UnitPrice)

-- 10. Đổi/Trả hàng
Returns (ReturnID, OrderID, EmployeeID, ReturnDate, RefundAmount, Reason)

-- 11. Chi tiết đổi trả
ReturnItems (RIID, ReturnID, ProductSKU, Quantity)

-- 12. Ca làm việc
Shifts (ShiftID, Name, StartTime, EndTime)

-- 13. Chấm công
Attendance (AttendID, EmployeeID, ShiftID, WorkDate, CheckIn, CheckOut)

-- 14. System Logs
SystemLogs (LogID, EmployeeID, Action, TargetTable, TargetID, Details, Timestamp)
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/auth/login` | Đăng nhập |
| POST | `/api/auth/change-password` | Đổi mật khẩu |

### Employees
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/employees` | Danh sách nhân viên |
| POST | `/api/employees` | Tạo nhân viên |
| PUT | `/api/employees/:id` | Cập nhật nhân viên |
| DELETE | `/api/employees/:id` | Xóa nhân viên |

### Products
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/products` | Danh sách sản phẩm |
| POST | `/api/products` | Tạo sản phẩm |
| PUT | `/api/products/:sku` | Cập nhật sản phẩm |
| DELETE | `/api/products/:sku` | Xóa sản phẩm |
| POST | `/api/products/bulk` | Import Excel |

### Customers
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/customers` | Danh sách khách hàng |
| POST | `/api/customers` | Tạo khách hàng |
| PUT | `/api/customers/:id` | Cập nhật khách hàng |
| DELETE | `/api/customers/:id` | Xóa khách hàng |

### Suppliers
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/suppliers` | Danh sách NCC |
| POST | `/api/suppliers` | Tạo NCC |
| PUT | `/api/suppliers/:id` | Cập nhật NCC |
| DELETE | `/api/suppliers/:id` | Xóa NCC |
| GET | `/api/suppliers/debt` | Công nợ NCC |

### Promotions
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/promotions` | Danh sách KM |
| POST | `/api/promotions` | Tạo KM |
| PUT | `/api/promotions/:id` | Cập nhật KM |
| DELETE | `/api/promotions/:id` | Xóa KM |

### Orders
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/orders` | Danh sách đơn hàng |
| POST | `/api/orders` | Tạo đơn hàng |

### Purchase Orders
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/purchase-orders` | Tạo đơn nhập hàng |

### Returns
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/returns` | Danh sách đổi trả |
| POST | `/api/returns` | Tạo đổi trả |

### Attendance
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/shifts/active` | Ca đang hoạt động |
| POST | `/api/attendance/check-in` | Check-in |
| POST | `/api/attendance/check-out` | Check-out |
| GET | `/api/attendance/history/:id` | Lịch sử chấm công |

### Analytics
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/analytics/summary` | Tổng quan Dashboard |
| GET | `/api/analytics/revenue-trend` | Xu hướng doanh thu |
| GET | `/api/analytics/top-products` | Top sản phẩm |
| GET | `/api/analytics/recent-activity` | Hoạt động gần đây |

### Backup
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/backup` | Sao lưu dữ liệu |
| POST | `/api/backup/restore` | Phục hồi dữ liệu |

### Master Data
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/categories` | Danh mục |
| GET | `/api/shifts` | Ca làm việc |

---

## Phân quyền người dùng

| Chức năng | Admin | Manager | Cashier | Stocker | Accountant |
|-----------|-------|---------|---------|---------|------------|
| Quản lý tài khoản NV | ✓ | R | ✗ | ✗ | ✗ |
| Phân quyền hệ thống | ✓ | ✗ | ✗ | ✗ | ✗ |
| Bán hàng (POS) | R | R | ✓ | ✗ | ✗ |
| Đổi / Trả hàng | ✗ | ✓ | ✓ | ✗ | ✗ |
| Quản lý sản phẩm | ✓ | ✓ | R | R | R |
| Nhập hàng từ NCC | ✗ | ✓ | ✗ | ✓ | R |
| Kiểm kho | ✗ | ✓ | ✗ | ✓ | ✗ |
| Quản lý NCC | ✗ | ✓ | ✗ | ✓ | R |
| Quản lý khuyến mãi | ✗ | ✓ | R | R | ✗ |
| Quản lý KH thân thiết | ✗ | ✓ | ✓ | R | R |
| Chấm công | ✓ | ✓ | ✓ | ✓ | ✓ |
| Xem báo cáo doanh thu | ✓ | ✓ | ✗ | ✗ | ✓ |
| Cấu hình hệ thống | ✓ | R | ✗ | ✗ | ✗ |
| Sao lưu & Phục hồi | ✓ | ✗ | ✗ | ✗ | ✗ |

> ✓ = Có quyền | R = Chỉ đọc | ✗ = Không có quyền

---

## Hướng dẫn sử dụng

### 1. Đăng nhập
- Truy cập http://localhost:5173
- Sử dụng tài khoản mặc định (admin/123456)

### 2. Bán hàng POS
1. Chọn sản phẩm từ danh sách hoặc tìm kiếm
2. Điều chỉnh số lượng nếu cần
3. Nhập số điện thoại khách hàng để tích điểm (tùy chọn)
4. Chọn phương thức thanh toán
5. Nhấn "Thanh toán"
6. Nh���n "In hóa đơn" để xuất bill

### 3. Quản lý kho
1. Xem danh sách sản phẩm với bộ lọc
2. Nhấn "Nhập hàng NCC" để tạo đơn nhập
3. Nhấn "Thêm sản phẩm" để tạo sản phẩm mới
4. Export/Import Excel để cập nhật hàng loạt

### 4. Kiểm kho
1. Vào "Kiểm kho" từ sidebar
2. Đếm số lượng thực tế và nhập vào cột "Thực tế"
3. Hệ thống tự động tính chênh lệch

### 5. Đổi/Trả hàng
1. Vào "Đổi/Trả hàng"
2. Nhập mã đơn hàng cần đổi trả
3. Chọn sản phẩm và số lượng muốn đổi trả
4. Nhập lý do và xác nhận

### 6. Xuất báo cáo
1. Vào "Bảng điều khiển"
2. Chọn khoảng thời gian (Tháng/Quý/Năm)
3. Nhấn "Xuất báo cáo" để tải Excel

---

## Đóng góp

1. Fork dự án
2. Tạo branch cho tính năng (`git checkout -b feature/amazing-feature`)
3. Commit thay đổi (`git commit -m 'Add amazing feature'`)
4. Push lên branch (`git push origin feature/amazing-feature`)
5. Tạo Pull Request

---

## Giấy phép

Dự án này được tạo cho mục đích học tập và demo. Vui lòng liên hệ tác giả nếu muốn sử dụng cho mục đích thương mại.

---

## Liên hệ

- **Email**: quy@email.com
- **GitHub**: https://github.com/yourusername

---

*© 2024 ConvinientStore - Hệ thống Quản lý Cửa hàng Tiện lợi*