import React, { useState } from 'react';
import { Store, Lock, User, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Đăng nhập thất bại');
      }

      login(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--bg-primary)',
      backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.1) 0%, transparent 50%)'
    }}>
      <div className="glass-card fade-in" style={{
        width: '100%',
        maxWdith: '400px',
        padding: 'var(--spacing-xl)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--spacing-lg)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-flex',
            padding: '16px',
            backgroundColor: 'var(--accent-primary)',
            borderRadius: '20px',
            marginBottom: 'var(--spacing-md)',
            boxShadow: '0 8px 16px rgba(99, 102, 241, 0.3)'
          }}>
            <Store size={40} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '8px', fontWeight: 800 }}>Welcome Back</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Hệ thống quản lý cửa hàng tiện lợi</p>
        </div>

        {error && (
          <div className="fade-in" style={{
            padding: '12px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--danger)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: 'var(--danger)',
            fontSize: '0.875rem'
          }}>
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginLeft: '4px' }}>Username</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Manager / Cashier"
                style={{
                  width: '100%',
                  padding: '14px 14px 14px 44px',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginLeft: '4px' }}>Password</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-secondary)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '14px 44px 14px 44px',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '14px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '16px',
              marginTop: 'var(--spacing-sm)',
              fontSize: '1rem',
              fontWeight: 700,
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Đang xác thực...' : 'Đăng nhập hệ thống'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 'var(--spacing-sm)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            Quên mật khẩu? Vui lòng liên hệ <span style={{ color: 'var(--accent-primary)', cursor: 'pointer' }}>Admin</span>
          </p>
        </div>
      </div>

      <style>{`
        input:focus {
          border-color: var(--accent-primary) !important;
          background-color: rgba(255,255,255,0.05) !important;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
