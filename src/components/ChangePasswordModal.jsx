import React, { useState } from 'react';
import { X, Lock, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const { changePassword } = useStore();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới không khớp');
      return;
    }

    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    try {
      await changePassword(oldPassword, newPassword);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra khi đổi mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
    }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
        {success ? (
          <div style={{ textAlign: 'center', padding: '30px' }} className="fade-in">
            <CheckCircle2 size={60} color="var(--success)" style={{ marginBottom: '16px' }} />
            <h2 style={{ marginBottom: '8px' }}>Thành công!</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Mật khẩu của bạn đã được cập nhật.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', padding: '8px', borderRadius: '10px', color: 'var(--accent-primary)' }}>
                  <ShieldCheck size={20} />
                </div>
                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Đổi mật khẩu</h2>
              </div>
              <button onClick={onClose} className="btn-icon" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Mật khẩu hiện tại</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', color: 'rgba(255,255,255,0.3)' }} />
                  <input
                    type="password"
                    required
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{
                      width: '100%', padding: '12px 12px 12px 40px', backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border)', borderRadius: '10px', color: 'white', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '4px 0' }}></div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Mật khẩu mới</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', color: 'rgba(255,255,255,0.3)' }} />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    style={{
                      width: '100%', padding: '12px 12px 12px 40px', backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border)', borderRadius: '10px', color: 'white', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Xác nhận mật khẩu mới</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', color: 'rgba(255,255,255,0.3)' }} />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu mới"
                    style={{
                      width: '100%', padding: '12px 12px 12px 40px', backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border)', borderRadius: '10px', color: 'white', outline: 'none'
                    }}
                  />
                </div>
              </div>

              {error && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px', padding: '10px',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)',
                  borderRadius: '8px', fontSize: '0.85rem'
                }}>
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div style={{ marginTop: '10px', display: 'flex', gap: '12px' }}>
                <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex: 1 }}>Hủy</button>
                <button type="submit" disabled={loading} className="btn btn-primary" style={{ flex: 1 }}>
                  {loading ? 'Đang xử lý...' : 'Cập nhật'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
      <style>{`
        .modal-overlay {
          animation: fadeIn 0.2s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .fade-in {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ChangePasswordModal;
