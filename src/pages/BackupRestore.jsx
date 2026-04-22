import React, { useState } from 'react';
import { Save, RotateCcw, Database, Download, Upload, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const BackupRestore = () => {
  const { currentRole } = useStore();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [status, setStatus] = useState('');

  const handleBackup = async () => {
    setStatus('Đang sao lưu...');
    try {
      const response = await fetch('http://localhost:5000/api/backup', { method: 'POST' });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        a.download = `backup_${timestamp}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        setShowSuccess(true);
        setStatus('Sao lưu thành công!');
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        throw new Error('Backup failed');
      }
    } catch (err) {
      setShowError(true);
      setStatus('Sao lưu thất bại');
      setTimeout(() => setShowError(false), 3000);
    }
  };

  const handleRestore = async () => {
    if (!window.confirm('Khôi phục dữ liệu sẽ ghi đè lên dữ liệu hiện tại. Tiếp tục?')) return;
    setStatus('Đang khôi phục...');
    try {
      const res = await fetch('http://localhost:5000/api/backup/restore', { method: 'POST' });
      if (res.ok) {
        setShowSuccess(true);
        setStatus('Khôi phục thành công!');
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        throw new Error('Restore failed');
      }
    } catch (err) {
      setShowError(true);
      setStatus('Khôi phục thất bại');
      setTimeout(() => setShowError(false), 3000);
    }
  };

  const isAdmin = currentRole === 'admin';

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Sao lưu & Phục hồi dữ liệu</h1>
          <p>Sao lưu dữ liệu hệ thống và khôi phục khi cần thiết.</p>
        </div>
      </div>

      {!isAdmin ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <AlertCircle size={48} color="var(--warning)" style={{ marginBottom: '16px' }} />
          <h2>Quyền truy cập bị hạn chế</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Chỉ có Quản trị viên mới có thể truy cập tính năng này.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
          <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            {showSuccess ? (
              <div>
                <CheckCircle2 size={64} className="fade-in" color="var(--success)" style={{ marginBottom: '16px' }} />
                <h2 style={{ marginBottom: '8px' }}>{status}</h2>
              </div>
            ) : showError ? (
              <div>
                <AlertCircle size={64} className="fade-in" color="var(--danger)" style={{ marginBottom: '16px' }} />
                <h2 style={{ marginBottom: '8px', color: 'var(--danger)' }}>{status}</h2>
              </div>
            ) : (
              <>
                <div style={{ padding: '20px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'inline-flex', marginBottom: '20px' }}>
                  <Save size={48} color="var(--accent-primary)" />
                </div>
                <h2 style={{ marginBottom: '12px' }}>Sao lưu dữ liệu</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  Tạo bản sao lưu của toàn b��� dữ liệu hiện tại.
                </p>
                <button className="btn btn-primary" onClick={handleBackup} style={{ width: '100%' }}>
                  <Download size={20} />
                  Sao lưu ngay
                </button>
              </>
            )}
            <div style={{ marginTop: '20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <Clock size={14} /> Lần cuối: {new Date().toLocaleString('vi-VN')}
            </div>
          </div>

          <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{ padding: '20px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.1)', display: 'inline-flex', marginBottom: '20px' }}>
              <RotateCcw size={48} color="var(--warning)" />
            </div>
            <h2 style={{ marginBottom: '12px' }}>Phục hồi dữ liệu</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Khôi phục từ bản sao lưu trước đó.
            </p>
            <button className="btn btn-ghost" onClick={handleRestore} style={{ width: '100%', borderColor: 'var(--warning)', color: 'var(--warning)' }}>
              <Upload size={20} />
              Chọn file khôi phục
            </button>
            <div style={{ marginTop: '20px', fontSize: '0.8rem', color: 'var(--danger)' }}>
              ⚠️ Cảnh báo: Thao tác này sẽ ghi đè dữ liệu hiện tại!
            </div>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ marginTop: 'var(--spacing-lg)', padding: '20px' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Lịch sử sao lưu</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ padding: '12px', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>NGÀY</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>NỘI DUNG</th>
              <th style={{ padding: '12px', textAlign: 'left', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>TRẠNG THÁI</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '12px', fontSize: '0.9rem' }}>{new Date().toLocaleString('vi-VN')}</td>
              <td style={{ padding: '12px', fontSize: '0.9rem' }}>Sao lưu thủ công</td>
              <td style={{ padding: '12px' }}>
                <span style={{ padding: '4px 10px', borderRadius: '20px', backgroundColor: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)', fontSize: '0.75rem', fontWeight: 600 }}>Hoàn tất</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BackupRestore;