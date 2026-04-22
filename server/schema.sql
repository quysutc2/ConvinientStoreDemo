-- SQL Server Schema for Convenience Store Demo

CREATE DATABASE ConvenientStoreDB;
GO

USE ConvenientStoreDB;
GO

-- 0. Employees Table (Authentication & Roles)
CREATE TABLE Employees (
    EmployeeID INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(50) UNIQUE NOT NULL,
    PasswordHash NVARCHAR(MAX) NOT NULL, -- Mat khau mac dinh: 123456 (se hash linh hoat o backend)
    FullName NVARCHAR(255) NOT NULL,
    Role NVARCHAR(50) NOT NULL, -- manager, cashier, stocker, admin, accountant
    Status NVARCHAR(20) DEFAULT 'Active',
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- Insert Initial Accounts
INSERT INTO Employees (Username, PasswordHash, FullName, Role) VALUES
('admin', '$2a$10$90hDZAFsDuTJ/uDCy6EDFOOOjWVUF8l3V7Y3yQlpTzDLkYKHTYzie', N'Hệ thống Quản trị', 'admin'),
('manager1', '$2a$10$90hDZAFsDuTJ/uDCy6EDFOOOjWVUF8l3V7Y3yQlpTzDLkYKHTYzie', N'Quản lý Cửa hàng', 'manager'),
('cashier1', '$2a$10$90hDZAFsDuTJ/uDCy6EDFOOOjWVUF8l3V7Y3yQlpTzDLkYKHTYzie', N'Thu ngân 01', 'cashier'),
('stocker1', '$2a$10$90hDZAFsDuTJ/uDCy6EDFOOOjWVUF8l3V7Y3yQlpTzDLkYKHTYzie', N'Nhân viên Kho', 'stocker'),
('accountant1', '$2a$10$90hDZAFsDuTJ/uDCy6EDFOOOjWVUF8l3V7Y3yQlpTzDLkYKHTYzie', N'Kế toán trưởng', 'accountant');

-- 1. Categories Table
CREATE TABLE Categories (
    CategoryID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Description NVARCHAR(MAX)
);

-- 2. Suppliers Table
CREATE TABLE Suppliers (
    SupplierID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    Phone NVARCHAR(20),
    Address NVARCHAR(MAX),
    TaxCode NVARCHAR(50),
    Status NVARCHAR(20) DEFAULT 'Active'
);

-- 3. Products Table
CREATE TABLE Products (
    SKU NVARCHAR(50) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    CategoryID INT FOREIGN KEY REFERENCES Categories(CategoryID),
    Price DECIMAL(18, 2) NOT NULL,
    Stock INT NOT NULL DEFAULT 0,
    Threshold INT NOT NULL DEFAULT 10,
    Status NVARCHAR(20) DEFAULT 'In Stock', -- In Stock, Low Stock, Out of Stock
    IsActive BIT DEFAULT 1
);

-- 4. Customers Table (Loyalty Program)
CREATE TABLE Customers (
    CustomerID NVARCHAR(50) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    Phone NVARCHAR(20) UNIQUE,
    Points INT DEFAULT 0,
    Tier NVARCHAR(20) DEFAULT 'Silver',
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- 5. Promotions Table
CREATE TABLE Promotions (
    PromotionID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,
    Type NVARCHAR(50) NOT NULL, -- Percentage, FixedAmount
    Value DECIMAL(18, 2) NOT NULL,
    StartDate DATETIME NOT NULL,
    EndDate DATETIME NOT NULL,
    MinOrderAmount DECIMAL(18, 2) DEFAULT 0,
    IsActive BIT DEFAULT 1
);

-- 6. Orders Table (Sales)
CREATE TABLE Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    CustomerID NVARCHAR(50) FOREIGN KEY REFERENCES Customers(CustomerID),
    EmployeeID INT FOREIGN KEY REFERENCES Employees(EmployeeID),
    PromotionID INT FOREIGN KEY REFERENCES Promotions(PromotionID),
    Subtotal DECIMAL(18, 2) NOT NULL,
    Discount DECIMAL(18, 2) DEFAULT 0,
    Tax DECIMAL(18, 2) DEFAULT 0,
    Total DECIMAL(18, 2) NOT NULL,
    PaymentMethod NVARCHAR(50) DEFAULT N'Tiền mặt',
    OrderDate DATETIME DEFAULT GETDATE()
);

-- 7. OrderItems Table
CREATE TABLE OrderItems (
    OrderItemID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT FOREIGN KEY REFERENCES Orders(OrderID),
    ProductSKU NVARCHAR(50) FOREIGN KEY REFERENCES Products(SKU),
    Quantity INT NOT NULL,
    Price DECIMAL(18, 2) NOT NULL
);

-- 8. PurchaseOrders (Inventory Inbound)
CREATE TABLE PurchaseOrders (
    POID INT IDENTITY(1,1) PRIMARY KEY,
    SupplierID INT FOREIGN KEY REFERENCES Suppliers(SupplierID),
    EmployeeID INT FOREIGN KEY REFERENCES Employees(EmployeeID),
    OrderDate DATETIME DEFAULT GETDATE(),
    TotalAmount DECIMAL(18, 2) NOT NULL,
    Status NVARCHAR(50) DEFAULT 'Pending' -- Pending, Received, Cancelled
);

-- 9. PurchaseOrderItems
CREATE TABLE PurchaseOrderItems (
    POI_ID INT IDENTITY(1,1) PRIMARY KEY,
    POID INT FOREIGN KEY REFERENCES PurchaseOrders(POID),
    ProductSKU NVARCHAR(50) FOREIGN KEY REFERENCES Products(SKU),
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(18, 2) NOT NULL
);

-- 10. Returns (Customer Returns)
CREATE TABLE Returns (
    ReturnID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT FOREIGN KEY REFERENCES Orders(OrderID),
    EmployeeID INT FOREIGN KEY REFERENCES Employees(EmployeeID),
    ReturnDate DATETIME DEFAULT GETDATE(),
    RefundAmount DECIMAL(18, 2) NOT NULL,
    Reason NVARCHAR(MAX)
);

-- 11. ReturnItems
CREATE TABLE ReturnItems (
    RIID INT IDENTITY(1,1) PRIMARY KEY,
    ReturnID INT FOREIGN KEY REFERENCES Returns(ReturnID),
    ProductSKU NVARCHAR(50) FOREIGN KEY REFERENCES Products(SKU),
    Quantity INT NOT NULL
);

-- 12. Human Resources (Shifts & Attendance)
CREATE TABLE Shifts (
    ShiftID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL
);

CREATE TABLE Attendance (
    AttendID INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeID INT FOREIGN KEY REFERENCES Employees(EmployeeID),
    ShiftID INT FOREIGN KEY REFERENCES Shifts(ShiftID),
    WorkDate DATE DEFAULT GETDATE(),
    CheckIn DATETIME,
    CheckOut DATETIME
);

-- 13. System Logs
CREATE TABLE SystemLogs (
    LogID BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeID INT FOREIGN KEY REFERENCES Employees(EmployeeID),
    Action NVARCHAR(100) NOT NULL,
    TargetTable NVARCHAR(100),
    TargetID NVARCHAR(100),
    Details NVARCHAR(MAX),
    Timestamp DATETIME DEFAULT GETDATE()
);

-- --- Mock Data for New Tables ---
INSERT INTO Categories (Name) VALUES (N'Thực phẩm'), (N'Đồ uống'), (N'Đồ gia dụng'), (N'Hóa mỹ phẩm');

INSERT INTO Suppliers (Name, Phone, Address) VALUES 
(N'Vinamilk Việt Nam', '19001234', N'Hà Nội'),
(N'P&G Global', '028123456', N'TP.HCM');

-- Seed Products with Category IDs
INSERT INTO Products (SKU, Name, CategoryID, Price, Stock, Threshold, Status) VALUES
('SKU-001', N'Sữa tươi Vinamilk 1L', 1, 32000, 45, 10, N'Còn hàng'),
('SKU-002', N'Bánh mì sandwich', 1, 15000, 12, 15, N'Sắp hết'),
('SKU-003', N'Nước suối Aquafina 500ml', 2, 6000, 120, 20, N'Còn hàng'),
('SKU-004', N'Mì ly Omachi xốt tôm chua cay', 1, 12000, 5, 10, N'Cảnh báo'),
('SKU-005', N'Khăn giấy Bless You', 3, 25000, 30, 10, N'Còn hàng'),
('SKU-006', N'Bia Heineken lon 330ml', 2, 20000, 85, 20, N'Còn hàng');

-- Seed Promotions
INSERT INTO Promotions (Name, Type, Value, StartDate, EndDate, IsActive) VALUES
(N'Khuyến mãi Thành viên', 'Percentage', 5, '2024-01-01', '2026-12-31', 1),
(N'Giảm giá khai trương', 'FixedAmount', 10000, '2024-01-01', '2026-12-31', 1);

-- Seed Shifts
INSERT INTO Shifts (Name, StartTime, EndTime) VALUES
(N'Ca Đêm', '00:00:00', '06:00:00'),
(N'Ca Sáng', '06:00:00', '12:00:00'),
(N'Ca Chiều', '12:00:00', '18:00:00'),
(N'Ca Tối', '18:00:00', '00:00:00');

INSERT INTO Customers (CustomerID, Name, Phone, Points, Tier) VALUES
('C001', N'Nguyễn Văn A', '0901234567', 450, 'Gold'),
('C002', N'Trần Thị B', '0987654321', 120, 'Silver');
