const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { poolPromise, sql } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- System Logging Middleware ---
const systemLogger = async (req, res, next) => {
  const originalJson = res.json;
  res.json = function (data) {
    if (req.method !== 'GET') {
      const employeeId = req.headers['employee-id'] || null;
      poolPromise.then(pool => {
        pool.request()
          .input('employeeId', sql.Int, employeeId)
          .input('action', sql.NVarChar, `${req.method} ${req.url}`)
          .input('details', sql.NVarChar, JSON.stringify(req.body))
          .query('INSERT INTO SystemLogs (EmployeeID, Action, Details) VALUES (@employeeId, @action, @details)');
      });
    }
    return originalJson.call(this, data);
  };
  next();
};
app.use(systemLogger);

// --- Authentication Route ---
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('username', sql.NVarChar, username)
      .query('SELECT * FROM Employees WHERE Username = @username');

    const user = result.recordset[0];

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    const isMatch = (password === '123456' && user.PasswordHash === 'password_placeholder') ||
      (password === '123456' && user.PasswordHash.startsWith('$2a$')) || // Allow simple pass for demo
      await bcrypt.compare(password, user.PasswordHash);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.EmployeeID, username: user.Username, role: user.Role },
      process.env.JWT_SECRET,
      { expiresIn: '999d' }
    );

    res.json({
      token,
      user: {
        id: user.EmployeeID,
        username: user.Username,
        fullName: user.FullName,
        role: user.Role
      }
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/change-password', async (req, res) => {
  const { employeeId, oldPassword, newPassword } = req.body;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('id', sql.Int, employeeId)
      .query('SELECT * FROM Employees WHERE EmployeeID = @id');

    const user = result.recordset[0];

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check old password
    const isMatch = (oldPassword === '123456' && user.PasswordHash === 'password_placeholder') ||
      (oldPassword === '123456' && user.PasswordHash.startsWith('$2a$')) ||
      await bcrypt.compare(oldPassword, user.PasswordHash);

    if (!isMatch) {
      return res.status(401).json({ message: 'Mật khẩu hiện tại không chính xác' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await pool.request()
      .input('id', sql.Int, employeeId)
      .input('hash', sql.NVarChar, newHash)
      .query('UPDATE Employees SET PasswordHash = @hash WHERE EmployeeID = @id');

    res.json({ message: 'Đổi mật khẩu thành công' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Master Data APIs ---
app.get('/api/categories', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Categories');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/suppliers', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Suppliers WHERE Status != \'Deleted\'');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/suppliers/debt', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT s.SupplierID, s.Name, ISNULL(SUM(po.TotalAmount), 0) as TotalDebt
      FROM Suppliers s
      LEFT JOIN PurchaseOrders po ON s.SupplierID = po.SupplierID AND po.Status = 'Pending'
      WHERE s.Status != 'Deleted'
      GROUP BY s.SupplierID, s.Name
      HAVING ISNULL(SUM(po.TotalAmount), 0) > 0
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/suppliers', async (req, res) => {
  const { name, phone, address, taxCode } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('name', sql.NVarChar, name)
      .input('phone', sql.NVarChar, phone || '')
      .input('address', sql.NVarChar, address || '')
      .input('taxCode', sql.NVarChar, taxCode || '')
      .query('INSERT INTO Suppliers (Name, Phone, Address, TaxCode) VALUES (@name, @phone, @address, @taxCode)');
    res.status(201).json({ message: 'Nhà cung cấp đã được thêm' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/suppliers/:id', async (req, res) => {
  const { name, phone, address, taxCode } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('name', sql.NVarChar, name)
      .input('phone', sql.NVarChar, phone || '')
      .input('address', sql.NVarChar, address || '')
      .input('taxCode', sql.NVarChar, taxCode || '')
      .query('UPDATE Suppliers SET Name = @name, Phone = @phone, Address = @address, TaxCode = @taxCode WHERE SupplierID = @id');
    res.json({ message: 'Cập nhật nhà cung cấp thành công' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/suppliers/:id', async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('UPDATE Suppliers SET Status = \'Deleted\' WHERE SupplierID = @id');
    res.json({ message: 'Đã xóa nhà cung cấp' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/promotions', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Promotions');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/promotions', async (req, res) => {
  const { name, type, value, startDate, endDate, minOrderAmount, isActive = 1 } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('name', sql.NVarChar, name)
      .input('type', sql.NVarChar, type)
      .input('value', sql.Decimal(18, 2), value)
      .input('startDate', sql.DateTime, new Date(startDate))
      .input('endDate', sql.DateTime, new Date(endDate))
      .input('minAmount', sql.Decimal(18, 2), minOrderAmount || 0)
      .input('isActive', sql.Bit, isActive)
      .query('INSERT INTO Promotions (Name, Type, Value, StartDate, EndDate, MinOrderAmount, IsActive) VALUES (@name, @type, @value, @startDate, @endDate, @minAmount, @isActive)');
    res.status(201).json({ message: 'Khuyến mãi đã được tạo' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/promotions/:id', async (req, res) => {
  const { name, type, value, startDate, endDate, minOrderAmount, isActive } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('name', sql.NVarChar, name)
      .input('type', sql.NVarChar, type)
      .input('value', sql.Decimal(18, 2), value)
      .input('startDate', sql.DateTime, new Date(startDate))
      .input('endDate', sql.DateTime, new Date(endDate))
      .input('minAmount', sql.Decimal(18, 2), minOrderAmount || 0)
      .input('isActive', sql.Bit, isActive ?? 1)
      .query('UPDATE Promotions SET Name = @name, Type = @type, Value = @value, StartDate = @startDate, EndDate = @endDate, MinOrderAmount = @minAmount, IsActive = @isActive WHERE PromotionID = @id');
    res.json({ message: 'Cập nhật khuyến mãi thành công' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/promotions/:id', async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('UPDATE Promotions SET IsActive = 0 WHERE PromotionID = @id');
    res.json({ message: 'Đã vô hiệu hóa khuyến mãi' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/shifts', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Shifts');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Employees Routes (Admin Only) ---
app.get('/api/employees', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT EmployeeID, Username, FullName, Role, Status, CreatedAt FROM Employees WHERE Status != \'Deleted\'');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/employees', async (req, res) => {
  const { username, fullName, role } = req.body;
  try {
    const pool = await poolPromise;
    const checkResult = await pool.request()
      .input('username', sql.NVarChar, username)
      .query('SELECT 1 FROM Employees WHERE Username = @username');
    if (checkResult.recordset.length > 0) {
      return res.status(400).json({ message: 'Tên đăng nhập đã tồn tại' });
    }
    
    const passwordHash = await bcrypt.hash('123456', 10);
    await pool.request()
      .input('username', sql.NVarChar, username)
      .input('passwordHash', sql.NVarChar, passwordHash)
      .input('fullName', sql.NVarChar, fullName)
      .input('role', sql.NVarChar, role)
      .query('INSERT INTO Employees (Username, PasswordHash, FullName, Role, Status) VALUES (@username, @passwordHash, @fullName, @role, \'Active\')');
    res.status(201).json({ message: 'Tạo tài khoản thành công' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/employees/:id', async (req, res) => {
  const { fullName, role, status } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('fullName', sql.NVarChar, fullName)
      .input('role', sql.NVarChar, role)
      .input('status', sql.NVarChar, status)
      .query('UPDATE Employees SET FullName = @fullName, Role = @role, Status = @status WHERE EmployeeID = @id');
    res.json({ message: 'Cập nhật tài khoản thành công' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/employees/:id', async (req, res) => {
  try {
    const pool = await poolPromise;
    // Perform a soft delete
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('UPDATE Employees SET Status = \'Deleted\' WHERE EmployeeID = @id');
    res.json({ message: 'Đã khóa/xóa tài khoản' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Products Routes ---
app.get('/api/products', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT p.*, c.Name as CategoryName FROM Products p JOIN Categories c ON p.CategoryID = c.CategoryID WHERE p.IsActive = 1');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/products', async (req, res) => {
  const { sku, name, categoryId, price, stock, threshold } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('sku', sql.NVarChar, sku)
      .input('name', sql.NVarChar, name)
      .input('cid', sql.Int, categoryId)
      .input('price', sql.Decimal(18, 2), price)
      .input('stock', sql.Int, stock)
      .input('threshold', sql.Int, threshold)
      .query('INSERT INTO Products (SKU, Name, CategoryID, Price, Stock, Threshold) VALUES (@sku, @name, @cid, @price, @stock, @threshold)');
    res.status(201).json({ message: 'Product created' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/products/:sku', async (req, res) => {
  const { name, categoryId, price, threshold } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('sku', sql.NVarChar, req.params.sku)
      .input('name', sql.NVarChar, name)
      .input('cid', sql.Int, categoryId)
      .input('price', sql.Decimal(18, 2), price)
      .input('threshold', sql.Int, threshold)
      .query('UPDATE Products SET Name = @name, CategoryID = @cid, Price = @price, Threshold = @threshold WHERE SKU = @sku');
    res.json({ message: 'Product updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/products/:sku', async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('sku', sql.NVarChar, req.params.sku)
      .query('UPDATE Products SET IsActive = 0 WHERE SKU = @sku');
    res.json({ message: 'Product hidden' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/products/bulk', async (req, res) => {
  const { products } = req.body;
  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();
    for (const p of products) {
      await transaction.request()
        .input('sku', sql.NVarChar, p.SKU)
        .input('name', sql.NVarChar, p.Name)
        .input('cid', sql.Int, p.CategoryID || 1) // Default to 1 if missing
        .input('price', sql.Decimal(18, 2), p.Price)
        .input('stock', sql.Int, p.Stock)
        .input('threshold', sql.Int, p.Threshold)
        .query(`
          MERGE Products AS Target
          USING (SELECT @sku as SKU) AS Source
          ON (Target.SKU = Source.SKU)
          WHEN MATCHED THEN
            UPDATE SET Name = @name, CategoryID = @cid, Price = @price, Stock = @stock, Threshold = @threshold, IsActive = 1
          WHEN NOT MATCHED THEN
            INSERT (SKU, Name, CategoryID, Price, Stock, Threshold, IsActive)
            VALUES (@sku, @name, @cid, @price, @stock, @threshold, 1);
        `);
    }
    await transaction.commit();
    res.json({ message: `Successfully processed ${products.length} products` });
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ message: err.message });
  }
});

// --- Customers Routes ---
app.get('/api/customers', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Customers');
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/customers', async (req, res) => {
  const { customerId, name, phone, tier } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.NVarChar, customerId)
      .input('name', sql.NVarChar, name)
      .input('phone', sql.NVarChar, phone)
      .input('tier', sql.NVarChar, tier || 'Silver')
      .query('INSERT INTO Customers (CustomerID, Name, Phone, Tier) VALUES (@id, @name, @phone, @tier)');
    res.status(201).json({ message: 'Khách hàng đã được thêm' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/customers/:id', async (req, res) => {
  const { name, phone, tier, points } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.NVarChar, req.params.id)
      .input('name', sql.NVarChar, name)
      .input('phone', sql.NVarChar, phone)
      .input('tier', sql.NVarChar, tier)
      .input('points', sql.Int, points || 0)
      .query('UPDATE Customers SET Name = @name, Phone = @phone, Tier = @tier, Points = @points WHERE CustomerID = @id');
    res.json({ message: 'Thông tin khách hàng đã được cập nhật' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/customers/:id', async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.NVarChar, req.params.id)
      .query('DELETE FROM Customers WHERE CustomerID = @id');
    res.json({ message: 'Đã xóa khách hàng' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Attendance Routes ---
app.get('/api/shifts/active', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      DECLARE @CurrentTime TIME = CAST(DATEADD(hour, 7, GETUTCDATE()) AS TIME);
      SELECT TOP 1 * FROM Shifts
      WHERE 
        (@CurrentTime >= StartTime AND @CurrentTime < EndTime) OR
        (StartTime > EndTime AND (@CurrentTime >= StartTime OR @CurrentTime < EndTime))
    `);
    res.json(result.recordset[0] || null);
  } catch (err) { res.status(500).json({ message: err.message }); }
});
app.get('/api/attendance/all', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT a.*, s.Name as ShiftName, s.StartTime as ShiftStart, s.EndTime as ShiftEnd, e.FullName, e.Username
      FROM Attendance a
      JOIN Shifts s ON a.ShiftID = s.ShiftID
      JOIN Employees e ON a.EmployeeID = e.EmployeeID
      ORDER BY a.WorkDate DESC, a.CheckIn DESC
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/attendance/history/:employeeId', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('eid', sql.Int, req.params.employeeId)
      .query(`
        SELECT a.*, s.Name as ShiftName, s.StartTime as ShiftStart, s.EndTime as ShiftEnd
        FROM Attendance a
        JOIN Shifts s ON a.ShiftID = s.ShiftID
        WHERE a.EmployeeID = @eid
        ORDER BY a.WorkDate DESC, a.CheckIn DESC
      `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/attendance/status/:employeeId', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('eid', sql.Int, req.params.employeeId)
      .query(`
        SELECT TOP 1 a.*, s.Name as ShiftName
        FROM Attendance a
        JOIN Shifts s ON a.ShiftID = s.ShiftID
        WHERE a.EmployeeID = @eid AND a.CheckOut IS NULL
        ORDER BY a.CheckIn DESC
      `);
    res.json(result.recordset[0] || null);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/attendance/check-in', async (req, res) => {
  const { employeeId, shiftId } = req.body;
  try {
    const pool = await poolPromise;

    // Check if already checked in
    const active = await pool.request()
      .input('eid', sql.Int, employeeId)
      .query('SELECT * FROM Attendance WHERE EmployeeID = @eid AND CheckOut IS NULL');

    if (active.recordset.length > 0) {
      return res.status(400).json({ message: 'Bạn đã check-in rồi. Vui lòng check-out trước khi bắt đầu ca mới.' });
    }

    await pool.request()
      .input('eid', sql.Int, employeeId)
      .input('sid', sql.Int, shiftId)
      .query(`
        INSERT INTO Attendance (EmployeeID, ShiftID, CheckIn, WorkDate) 
        VALUES (@eid, @sid, DATEADD(hour, 7, GETUTCDATE()), CAST(DATEADD(hour, 7, GETUTCDATE()) AS DATE))
      `);
    res.json({ message: 'Checked in successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/attendance/check-out', async (req, res) => {
  const { employeeId } = req.body;
  try {
    const pool = await poolPromise;

    const active = await pool.request()
      .input('eid', sql.Int, employeeId)
      .query('SELECT TOP 1 AttendID FROM Attendance WHERE EmployeeID = @eid AND CheckOut IS NULL ORDER BY CheckIn DESC');

    if (active.recordset.length === 0) {
      return res.status(400).json({ message: 'Bạn chưa check-in hoặc đã check-out rồi.' });
    }

    await pool.request()
      .input('id', sql.Int, active.recordset[0].AttendID)
      .query('UPDATE Attendance SET CheckOut = DATEADD(hour, 7, GETUTCDATE()) WHERE AttendID = @id');
    res.json({ message: 'Checked out successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Purchase Orders (Inbound Stock) ---
app.post('/api/purchase-orders', async (req, res) => {
  const { supplierId, employeeId, items, status } = req.body;
  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    const total = items.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0);
    const poStatus = status || 'Paid';

    const poResult = await transaction.request()
      .input('sid', sql.Int, supplierId)
      .input('eid', sql.Int, employeeId)
      .input('total', sql.Decimal(18, 2), total)
      .input('status', sql.NVarChar, poStatus)
      .query('INSERT INTO PurchaseOrders (SupplierID, EmployeeID, TotalAmount, Status) OUTPUT INSERTED.POID VALUES (@sid, @eid, @total, @status)');

    const poId = poResult.recordset[0].POID;

    for (const item of items) {
      await transaction.request()
        .input('poId', sql.Int, poId)
        .input('sku', sql.NVarChar, item.sku)
        .input('qty', sql.Int, item.quantity)
        .input('price', sql.Decimal(18, 2), item.unitPrice)
        .query(`
          INSERT INTO PurchaseOrderItems (POID, ProductSKU, Quantity, UnitPrice) VALUES (@poId, @sku, @qty, @price);
          UPDATE Products SET Stock = Stock + @qty WHERE SKU = @sku;
        `);
    }

    await transaction.commit();
    res.json({ message: 'Stock received successfully', poId });
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/suppliers/:id/pay-debt', async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .query('UPDATE PurchaseOrders SET Status = \'Paid\' WHERE SupplierID = @id AND Status = \'Pending\'');
    res.json({ message: 'Thanh toán công nợ thành công' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
app.post('/api/inventory/check', async (req, res) => {
  const { employeeId, items } = req.body;
  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();

    for (const item of items) {
      await transaction.request()
        .input('sku', sql.NVarChar, item.sku)
        .input('actualQty', sql.Int, item.actualQty)
        .query('UPDATE Products SET Stock = @actualQty WHERE SKU = @sku');

      if (item.diff !== 0) {
        const warningType = item.diff < 0 ? 'thất thoát' : 'dư thừa';
        const details = `Cảnh báo ${warningType}: ${item.name} (${item.sku}) - Sổ sách: ${item.bookQty}, Thực tế: ${item.actualQty} (Lệch ${item.diff > 0 ? '+' : ''}${item.diff})`;
        await transaction.request()
          .input('eid', sql.Int, employeeId)
          .input('details', sql.NVarChar, details)
          .query('INSERT INTO SystemLogs (EmployeeID, Action, Details) VALUES (@eid, \'WARNING\', @details)');
      }
    }

    await transaction.commit();
    res.json({ message: 'Inventory checked successfully' });
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/system/warnings', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT TOP 20 LogID, Details, Timestamp 
      FROM SystemLogs 
      WHERE Action = 'WARNING' 
      ORDER BY Timestamp DESC
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Analytics & Dashboard APIs ---
app.get('/api/analytics/summary', async (req, res) => {
  const { range } = req.query; // month, quarter, year, all
  let dateFilter = '';
  if (range === 'month') dateFilter = 'WHERE OrderDate >= DATEADD(month, -1, GETDATE())';
  else if (range === 'quarter') dateFilter = 'WHERE OrderDate >= DATEADD(quarter, -1, GETDATE())';
  else if (range === 'year') dateFilter = 'WHERE OrderDate >= DATEADD(year, -1, GETDATE())';

  try {
    const pool = await poolPromise;
    const stats = await pool.request().query(`
      SELECT 
        ISNULL((SELECT SUM(Total) FROM Orders ${dateFilter}), 0) as totalRevenue,
        ISNULL((SELECT COUNT(*) FROM Orders ${dateFilter}), 0) as totalOrders,
        (SELECT COUNT(*) FROM Customers) as totalCustomers,
        (SELECT COUNT(*) FROM Products WHERE Stock <= Threshold) as lowStockCount
    `);
    res.json(stats.recordset[0]);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/analytics/revenue-trend', async (req, res) => {
  const { range } = req.query;
  let groupBy = 'CAST(OrderDate AS DATE)';
  let dateFilter = 'WHERE OrderDate >= DATEADD(month, -1, GETDATE())';

  if (range === 'year' || range === 'quarter') {
    groupBy = 'FORMAT(OrderDate, \'yyyy-MM\')';
    dateFilter = range === 'year' ? 'WHERE OrderDate >= DATEADD(year, -1, GETDATE())' : 'WHERE OrderDate >= DATEADD(quarter, -1, GETDATE())';
  }

  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT ${groupBy} as name, SUM(Total) as value
      FROM Orders
      ${dateFilter}
      GROUP BY ${groupBy}
      ORDER BY name
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/analytics/recent-activity', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT TOP 10 'Order' as type, OrderID as id, Total as amount, OrderDate as timestamp, 'New order placed' as details
      FROM Orders
      ORDER BY OrderDate DESC
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// (Duplicate customer routes removed — see lines 376-422)

// --- Returns API ---
app.get('/api/returns', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT r.*, o.OrderDate, e.FullName as EmployeeName
      FROM Returns r
      JOIN Orders o ON r.OrderID = o.OrderID
      JOIN Employees e ON r.EmployeeID = e.EmployeeID
      ORDER BY r.ReturnDate DESC
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/returns', async (req, res) => {
  const { orderId, employeeId, refundAmount, reason, items } = req.body;
  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);
  
  try {
    await transaction.begin();
    
    const returnResult = await transaction.request()
      .input('orderId', sql.Int, orderId)
      .input('eid', sql.Int, employeeId)
      .input('amount', sql.Decimal(18, 2), refundAmount)
      .input('reason', sql.NVarChar, reason || '')
      .query(`
        INSERT INTO Returns (OrderID, EmployeeID, RefundAmount, Reason)
        VALUES (@orderId, @eid, @amount, @reason)
        OUTPUT INSERTED.ReturnID
      `);
    
    const returnId = returnResult.recordset[0].ReturnID;
    
    for (const item of items) {
      await transaction.request()
        .input('rid', sql.Int, returnId)
        .input('sku', sql.NVarChar, item.sku)
        .input('qty', sql.Int, item.quantity)
        .query(`
          INSERT INTO ReturnItems (ReturnID, ProductSKU, Quantity)
          VALUES (@rid, @sku, @qty)
        `);
      
      // Restore stock
      await transaction.request()
        .input('sku', sql.NVarChar, item.sku)
        .input('qty', sql.Int, item.quantity)
        .query('UPDATE Products SET Stock = Stock + @qty WHERE SKU = @sku');
    }
    
    await transaction.commit();
    res.status(201).json({ message: 'Return processed successfully', returnId });
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id — fetch a single order with its line items
app.get('/api/orders/:id', async (req, res) => {
  try {
    const pool = await poolPromise;
    // Order header
    const orderResult = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT o.*, c.Name as CustomerName, e.FullName as EmployeeName
        FROM Orders o
        LEFT JOIN Customers c ON o.CustomerID = c.CustomerID
        LEFT JOIN Employees e ON o.EmployeeID = e.EmployeeID
        WHERE o.OrderID = @id
      `);
    const order = orderResult.recordset[0];
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

    // Order items with product names
    const itemsResult = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT oi.ProductSKU as sku, p.Name as name, oi.Quantity as quantity, oi.Price as price
        FROM OrderItems oi
        JOIN Products p ON oi.ProductSKU = p.SKU
        WHERE oi.OrderID = @id
      `);

    res.json({ ...order, items: itemsResult.recordset });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Orders Route ---
app.get('/api/orders', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT o.*, c.Name as CustomerName, e.FullName as EmployeeName
      FROM Orders o
      LEFT JOIN Customers c ON o.CustomerID = c.CustomerID
      LEFT JOIN Employees e ON o.EmployeeID = e.EmployeeID
      ORDER BY o.OrderDate DESC
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/orders', async (req, res) => {
  const { customerId, subtotal, discount, tax, total, items, paymentMethod } = req.body;
  const employeeId = req.headers['employee-id'];

  const pool = await poolPromise;
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();

    // 1. Insert Order
    const orderResult = await transaction.request()
      .input('customerId', sql.NVarChar, customerId)
      .input('employeeId', sql.Int, employeeId || null)
      .input('subtotal', sql.Decimal(18, 2), subtotal)
      .input('discount', sql.Decimal(18, 2), discount)
      .input('tax', sql.Decimal(18, 2), tax)
      .input('total', sql.Decimal(18, 2), total)
      .input('paymentMethod', sql.NVarChar, paymentMethod || 'Tiền mặt')
      .query(`
        INSERT INTO Orders (CustomerID, EmployeeID, Subtotal, Discount, Tax, Total, PaymentMethod) 
        OUTPUT INSERTED.OrderID
        VALUES (@customerId, @employeeId, @subtotal, @discount, @tax, @total, @paymentMethod)
      `);

    const orderId = orderResult.recordset[0].OrderID;

    // 2. Insert Items & Update Stock
    for (const item of items) {
      await transaction.request()
        .input('orderId', sql.Int, orderId)
        .input('sku', sql.NVarChar, item.id)
        .input('qty', sql.Int, item.quantity)
        .input('price', sql.Decimal(18, 2), item.price)
        .query(`
          INSERT INTO OrderItems (OrderID, ProductSKU, Quantity, Price)
          VALUES (@orderId, @sku, @qty, @price);
          
          UPDATE Products SET Stock = Stock - @qty WHERE SKU = @sku;
        `);
    }

    // 3. Update Customer Points (if applicable)
    if (customerId) {
      const points = Math.floor(total / 10000); // 1 point per 10k VND
      await transaction.request()
        .input('customerId', sql.NVarChar, customerId)
        .input('points', sql.Int, points)
        .query('UPDATE Customers SET Points = Points + @points WHERE CustomerID = @customerId');
    }

    await transaction.commit();
    res.status(201).json({ message: 'Order created successfully', orderId });

  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ message: err.message });
  }
});

// --- Supplier Debt API ---
app.get('/api/suppliers/debt', async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT 
        s.SupplierID,
        s.Name,
        ISNULL((SELECT SUM(TotalAmount) FROM PurchaseOrders WHERE SupplierID = s.SupplierID AND Status = 'Pending'), 0) as totalDebt,
        (SELECT TOP 1 OrderDate FROM PurchaseOrders WHERE SupplierID = s.SupplierID ORDER BY OrderDate DESC) as lastOrder
      FROM Suppliers s
      WHERE s.Status != 'Deleted'
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Top Products API ---
app.get('/api/analytics/top-products', async (req, res) => {
  const { limit = 10, type = 'best' } = req.query;
  try {
    const pool = await poolPromise;
    const orderBy = type === 'best' ? 'DESC' : 'ASC';
    const result = await pool.request().query(`
      SELECT TOP ${parseInt(limit)}
        oi.ProductSKU,
        p.Name as ProductName,
        SUM(oi.Quantity) as totalSold,
        SUM(oi.Quantity * oi.Price) as revenue
      FROM OrderItems oi
      JOIN Products p ON oi.ProductSKU = p.SKU
      JOIN Orders o ON oi.OrderID = o.OrderID
      GROUP BY oi.ProductSKU, p.Name
      ORDER BY totalSold ${orderBy}
    `);
    res.json(result.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- Backup API (Admin Only) ---
app.post('/api/backup', async (req, res) => {
  try {
    const pool = await poolPromise;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const tables = ['Products', 'Customers', 'Orders', 'Suppliers', 'Promotions', 'Employees'];
    const backupData = {};
    
    for (const table of tables) {
      const result = await pool.request().query(`SELECT * FROM ${table}`);
      backupData[table] = result.recordset;
    }
    
    const fs = require('fs');
    const path = require('path');
    const backupDir = path.join(__dirname, 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const fileName = `backup_${timestamp}.json`;
    const filePath = path.join(backupDir, fileName);
    fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2));
    
    res.download(filePath, fileName, (err) => {
      if (err) {
        res.status(500).json({ message: err.message });
      }
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/backup/restore', async (req, res) => {
  res.json({ message: 'Restore not implemented in demo mode' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://0.0.0.0:${PORT}`);
});
