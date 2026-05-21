import React, { useState } from 'react';
import { Clock, UserCheck, UserX, Calendar, List, Users, Shield, Plus, Edit2, Trash2, X, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useStore } from '../context/StoreContext';

const Personnel = () => {
  const { user, shifts, currentRole, fetchData, employees } = useStore();
  const [activeTab, setActiveTab] = useState('attendance'); // 'attendance' | 'accounts'
  
  // Attendance State
  const [selectedShift, setSelectedShift] = useState(shifts[0]?.ShiftID || '');
  const [status, setStatus] = useState('');
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [currentStatus, setCurrentStatus] = useState(null);
  const [activeShiftServer, setActiveShiftServer] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Account Management State
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [accountForm, setAccountForm] = useState({ username: '', fullName: '', role: 'cashier', status: 'Active' });

  React.useEffect(() => {
    if (user?.id) {
      fetchAttendanceData();
    }
  }, [user]);

  const fetchAttendanceData = async () => {
    try {
      setLoadingHistory(true);
      const [historyRes, statusRes, activeShiftRes] = await Promise.all([
        fetch(`http://localhost:5000/api/attendance/history/${user.id}`),
        fetch(`http://localhost:5000/api/attendance/status/${user.id}`),
        fetch(`http://localhost:5000/api/shifts/active`)
      ]);

      const historyData = await historyRes.json();
      const statusData = await statusRes.json();
      const activeShift = await activeShiftRes.json();

      setAttendanceHistory(historyData);
      setCurrentStatus(statusData);
      setActiveShiftServer(activeShift);

      if (activeShift && !statusData) {
        setSelectedShift(activeShift.ShiftID);
      }
    } catch (err) {
      console.error('Error fetching attendance:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id, shiftId: selectedShift })
      });
      const data = await response.json();
      if (response.ok) {
        setStatus('✅ ' + data.message);
        fetchAttendanceData();
      } else {
        setStatus('❌ ' + (data.message || 'Lỗi điểm danh'));
      }
    } catch (err) {
      setStatus('❌ Lỗi kết nối');
    }
  };

  const handleCheckOut = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/attendance/check-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: user.id })
      });
      const data = await response.json();
      if (response.ok) {
        setStatus('✅ ' + data.message);
        fetchAttendanceData();
      } else {
        setStatus('❌ ' + (data.message || 'Lỗi điểm danh'));
      }
    } catch (err) {
      setStatus('❌ Lỗi kết nối');
    }
  };
  const handleExportTimesheet = async () => {
    try {
      const endpoint = (currentRole === 'admin' || currentRole === 'manager') 
        ? 'http://localhost:5000/api/attendance/all'
        : `http://localhost:5000/api/attendance/history/${user.id}`;
        
      const response = await fetch(endpoint);
      const data = await response.json();
      
      const dataToExport = data.map(record => ({
        'Mã NV': record.EmployeeID,
        'Tên nhân viên': record.FullName || user.fullName,
        'Ngày làm việc': new Date(record.WorkDate).toLocaleDateString('vi-VN'),
        'Ca làm việc': record.ShiftName,
        'Giờ Check-in': new Date(record.CheckIn).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        'Giờ Check-out': record.CheckOut ? new Date(record.CheckOut).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : 'Chưa Check-out',
        'Trạng thái': record.CheckOut ? 'Hoàn thành' : 'Đang làm'
      }));

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'ChamCong');
      XLSX.writeFile(workbook, `Bang_Cham_Cong_${new Date().toLocaleDateString('vi-VN')}.xlsx`);
    } catch (error) {
      console.error('Error exporting timesheet:', error);
      alert('Có lỗi xảy ra khi xuất file Excel');
    }
  };

  // --- Account Management Logic ---
  const handleSaveAccount = async (e) => {
    e.preventDefault();
    try {
      const url = editingAccount 
        ? `http://localhost:5000/api/employees/${editingAccount.EmployeeID}` 
        : `http://localhost:5000/api/employees`;
      const method = editingAccount ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(accountForm)
      });
      
      if (response.ok) {
        setShowAccountModal(false);
        fetchData(); // Refresh global employees list
        alert(editingAccount ? 'Cập nhật tài khoản thành công!' : 'Tạo tài khoản thành công! Mật khẩu mặc định là 123456');
      } else {
        const data = await response.json();
        alert(data.message || 'Có lỗi xảy ra');
      }
    } catch (err) {
      alert('Lỗi kết nối');
    }
  };

  const handleDeleteAccount = async (id) => {
    if (id === user.id) {
      alert('Không thể khóa/xóa tài khoản của chính mình!');
      return;
    }
    if (!window.confirm('Bạn có chắc muốn khóa/xóa tài khoản này?')) return;

    try {
      const response = await fetch(`http://localhost:5000/api/employees/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchData();
      } else {
        alert('Có lỗi xảy ra khi khóa tài khoản');
      }
    } catch (err) {
      alert('Lỗi kết nối');
    }
  };

  const roleLabels = {
    admin: 'Quản trị (Admin)',
    manager: 'Quản lý (Manager)',
    cashier: 'Thu ngân (Cashier)',
    stocker: 'Thủ kho (Stock Keeper)',
    accountant: 'Kế toán (Accountant)'
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Nhân sự & Chấm công</h1>
          <p>Quản lý giờ làm việc và tài khoản nhân viên.</p>
        </div>
        
        {currentRole === 'admin' && (
          <div style={{ display: 'flex', gap: '8px', backgroundColor: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px' }}>
            <button 
              className={`btn ${activeTab === 'attendance' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab('attendance')}
              style={{ border: 'none' }}
            >
              <Clock size={18} />
              Chấm công
            </button>
            <button 
              className={`btn ${activeTab === 'accounts' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setActiveTab('accounts')}
              style={{ border: 'none' }}
            >
              <Users size={18} />
              Tài khoản
            </button>
          </div>
        )}
      </div>

      {activeTab === 'attendance' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-lg)' }}>
          {/* Attendance Card */}
          <div className="glass-card" style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', margin: '0 auto var(--spacing-lg)', backgroundColor: 'var(--accent-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Clock size={40} />
            </div>

            <h2 style={{ marginBottom: 'var(--spacing-sm)' }}>Điểm danh hôm nay</h2>

            {currentStatus ? (
              <div style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)', padding: '12px', borderRadius: '12px', marginBottom: '20px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <UserCheck size={18} />
                Đang làm việc: {currentStatus.ShiftName}
              </div>
            ) : activeShiftServer && (
              <div style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', padding: '12px', borderRadius: '12px', marginBottom: '20px', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
                <Clock size={18} />
                Ca đang diễn ra: {activeShiftServer.Name}
              </div>
            )}

            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
              {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>

            <div style={{ marginBottom: 'var(--spacing-lg)', textAlign: 'left' }}>
              <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Chọn ca làm việc</label>
              <select
                value={selectedShift}
                disabled={!!currentStatus}
                onChange={(e) => setSelectedShift(e.target.value)}
                style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'var(--text-primary)', opacity: currentStatus ? 0.5 : 1 }}
              >
                {shifts.map(s => {
                  const formatShiftTime = (time) => {
                    if (!time) return '--:--';
                    return new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
                  };
                  return (
                    <option key={s.ShiftID} value={s.ShiftID} style={{ backgroundColor: 'var(--bg-secondary)' }}>
                      {s.Name} ({formatShiftTime(s.StartTime)} - {formatShiftTime(s.EndTime)})
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
              <button onClick={handleCheckIn} disabled={!!currentStatus} className="btn btn-primary" style={{ flex: 1, backgroundColor: 'var(--success)', opacity: currentStatus ? 0.5 : 1 }}>
                <UserCheck size={20} /> Check-in
              </button>
              <button onClick={handleCheckOut} disabled={!currentStatus} className="btn btn-ghost" style={{ flex: 1, border: '1px solid var(--danger)', color: 'var(--danger)', opacity: !currentStatus ? 0.5 : 1 }}>
                <UserX size={20} /> Check-out
              </button>
            </div>

            {status && <p style={{ marginTop: 'var(--spacing-md)', fontWeight: 600 }}>{status}</p>}
          </div>

          {/* Schedule / Logs */}
          <div className="glass-card" style={{ padding: 'var(--spacing-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
              <h2 style={{ margin: 0 }}>Lịch sử ca làm</h2>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-ghost" onClick={handleExportTimesheet} style={{ color: 'var(--accent-secondary)', border: '1px solid var(--accent-secondary)' }}>
                  <FileSpreadsheet size={18} /> Xuất Excel
                </button>
                <button className="btn-icon" onClick={fetchAttendanceData} title="Làm mới"><Calendar size={20} /></button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto', paddingRight: '4px' }}>
              {loadingHistory ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Đang tải...</p>
              ) : attendanceHistory.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Chưa có lịch sử điểm danh.</p>
              ) : (
                attendanceHistory.map((record) => (
                  <div key={record.AttendID} style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border)' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem' }}>{record.ShiftName} - {new Date(record.WorkDate).toLocaleDateString('vi-VN')}</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {new Date(record.CheckIn).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        {record.CheckOut ? ` - ${new Date(record.CheckOut).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}` : ' (Đang làm)'}
                      </p>
                    </div>
                    <span style={{ color: record.CheckOut ? 'var(--success)' : 'var(--warning)', fontSize: '0.75rem', fontWeight: 600, padding: '4px 8px', backgroundColor: record.CheckOut ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)', borderRadius: '6px' }}>
                      {record.CheckOut ? 'Hoàn thành' : 'Đang làm'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card fade-in" style={{ padding: 'var(--spacing-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
            <h2>Danh sách Tài khoản</h2>
            <button className="btn btn-primary" onClick={() => {
              setEditingAccount(null);
              setAccountForm({ username: '', fullName: '', role: 'cashier', status: 'Active' });
              setShowAccountModal(true);
            }}>
              <Plus size={20} /> Thêm tài khoản
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                  <th style={{ padding: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>TÊN ĐĂNG NHẬP</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>HỌ TÊN</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>VAI TRÒ</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>TRẠNG THÁI</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.EmployeeID} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                    <td style={{ padding: '16px', fontWeight: 600 }}>{emp.Username}</td>
                    <td style={{ padding: '16px' }}>{emp.FullName}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '20px', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 600 }}>
                        {roleLabels[emp.Role] || emp.Role}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '20px', backgroundColor: emp.Status === 'Active' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: emp.Status === 'Active' ? 'var(--success)' : 'var(--danger)', fontSize: '0.8rem' }}>
                        {emp.Status === 'Active' ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn-icon" title="Chỉnh sửa" onClick={() => {
                          setEditingAccount(emp);
                          setAccountForm({ username: emp.Username, fullName: emp.FullName, role: emp.Role, status: emp.Status });
                          setShowAccountModal(true);
                        }}>
                          <Edit2 size={18} />
                        </button>
                        <button
                          className="btn-icon danger"
                          title={emp.EmployeeID === user.id ? 'Không thể xóa chính mình' : 'Khóa tài khoản'}
                          onClick={() => handleDeleteAccount(emp.EmployeeID)}
                          disabled={emp.EmployeeID === user.id}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Account Modal */}
      {showAccountModal && (
        <div className="modal-overlay fade-in" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card scale-in" style={{ width: '100%', maxWidth: '500px', padding: 'var(--spacing-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
              <h2>{editingAccount ? 'Sửa thông tin tài khoản' : 'Tạo tài khoản mới'}</h2>
              <button onClick={() => setShowAccountModal(false)} className="btn-icon"><X /></button>
            </div>

            <form onSubmit={handleSaveAccount} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Tên đăng nhập {editingAccount && '(Không thể đổi)'}</label>
                <input type="text" required value={accountForm.username} onChange={e => setAccountForm({...accountForm, username: e.target.value})} disabled={!!editingAccount} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Họ và tên</label>
                <input type="text" required value={accountForm.fullName} onChange={e => setAccountForm({...accountForm, fullName: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Vai trò</label>
                <select value={accountForm.role} onChange={e => setAccountForm({...accountForm, role: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}>
                  <option value="cashier" style={{ color: 'black' }}>Thu ngân (Cashier)</option>
                  <option value="stocker" style={{ color: 'black' }}>Thủ kho (Stock Keeper)</option>
                  <option value="accountant" style={{ color: 'black' }}>Kế toán (Accountant)</option>
                  <option value="manager" style={{ color: 'black' }}>Quản lý (Manager)</option>
                  <option value="admin" style={{ color: 'black' }}>Quản trị hệ thống (Admin)</option>
                </select>
              </div>

              {editingAccount && (
                <div>
                  <label style={{ display: 'block', marginBottom: '8px' }}>Trạng thái</label>
                  <select value={accountForm.status} onChange={e => setAccountForm({...accountForm, status: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}>
                    <option value="Active" style={{ color: 'black' }}>Hoạt động</option>
                    <option value="Inactive" style={{ color: 'black' }}>Khóa tạm thời</option>
                  </select>
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ marginTop: 'var(--spacing-md)' }}>
                {editingAccount ? 'Lưu thay đổi' : 'Tạo tài khoản'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Personnel;
