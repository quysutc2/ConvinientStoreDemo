import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import POS from './pages/POS'
import Personnel from './pages/Personnel'
import Customers from './pages/Customers'
import Suppliers from './pages/Suppliers'
import Promotions from './pages/Promotions'
import Returns from './pages/Returns'
import InventoryCheck from './pages/InventoryCheck'
import SupplierDebt from './pages/SupplierDebt'
import BackupRestore from './pages/BackupRestore'
import LoginPage from './pages/LoginPage'
import { Bell, Search, User, LogOut, Key, Menu, X } from 'lucide-react'
import { useStore } from './context/StoreContext'
import ChangePasswordModal from './components/ChangePasswordModal'

function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 1024)
  const { token, user, logout, currentRole, loading } = useStore();

  React.useEffect(() => {
    if (currentRole === 'cashier' && activePage === 'dashboard') {
      setActivePage('pos');
    }
  }, [currentRole]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen)

  // Close sidebar on mobile when navigating
  const navigate = (page) => {
    setActivePage(page)
    if (window.innerWidth <= 1024) setSidebarOpen(false)
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': 
        return ['manager', 'admin', 'stocker', 'accountant'].includes(currentRole) ? <Dashboard /> : <POS />;
      case 'inventory': 
        return ['manager', 'admin', 'stocker', 'accountant'].includes(currentRole) ? <Inventory /> : <POS />;
      case 'pos': 
        return ['cashier', 'manager', 'admin'].includes(currentRole) ? <POS /> : <Dashboard />;
      case 'personnel': 
        return ['manager', 'admin', 'stocker', 'cashier', 'accountant'].includes(currentRole) ? <Personnel /> : <Dashboard />;
      case 'customers': 
        return ['manager', 'cashier', 'accountant'].includes(currentRole) ? <Customers /> : <Dashboard />;
      case 'suppliers': 
        return ['manager', 'stocker', 'admin'].includes(currentRole) ? <Suppliers /> : <Dashboard />;
      case 'promotions': 
        return ['manager', 'admin'].includes(currentRole) ? <Promotions /> : <Dashboard />;
      case 'returns': 
        return ['manager', 'cashier', 'admin'].includes(currentRole) ? <Returns /> : <Dashboard />;
      case 'inventory-check': 
        return ['manager', 'stocker', 'admin'].includes(currentRole) ? <InventoryCheck /> : <Dashboard />;
      case 'supplier-debt': 
        return ['manager', 'accountant', 'admin'].includes(currentRole) ? <SupplierDebt /> : <Dashboard />;
      case 'backup-restore': 
        return ['admin'].includes(currentRole) ? <BackupRestore /> : <Dashboard />;
      default: 
        return ['cashier'].includes(currentRole) ? <POS /> : <Dashboard />;
    }
  }

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard': return 'Bảng điều khiển'
      case 'inventory': return 'Quản lý kho'
      case 'pos': return 'Bán hàng (Point of Sale)'
      case 'personnel': return 'Nhân sự & Chấm công'
      case 'customers': return 'Quản lý khách hàng'
      case 'suppliers': return 'Nhà cung cấp'
      case 'promotions': return 'Quản lý khuyến mãi'
      case 'returns': return 'Đổi / Trả hàng'
      case 'inventory-check': return 'Kiểm kho'
      case 'supplier-debt': return 'Công nợ NCC'
      case 'backup-restore': return 'Sao lưu & Phục hồi'
      default: return 'Cửa hàng tiện lợi'
    }
  }

  const roleLabels = {
    manager: 'Quản lý',
    cashier: 'Thu ngân',
    stocker: 'Nhân viên kho',
    admin: 'Quản trị hệ thống',
    accountant: 'Kế toán'
  };

  if (!token) {
    return <LoginPage />;
  }

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-primary)', color: 'white' }}>
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar 
        activePage={activePage} 
        setActivePage={navigate} 
        isOpen={sidebarOpen} 
        toggle={toggleSidebar} 
      />
      
      {/* Mobile Overlay */}
      {sidebarOpen && typeof window !== 'undefined' && window.innerWidth <= 1024 && (
        <div 
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 95,
            backdropFilter: 'blur(4px)'
          }}
        />
      )}
      
      <main className="main-content" style={{ 
        marginLeft: sidebarOpen && typeof window !== 'undefined' && window.innerWidth > 1024 ? 'var(--sidebar-width)' : '0',
        padding: 'var(--spacing-md)',
        flex: 1,
        width: '100%',
        minHeight: '100vh',
        overflowY: 'auto',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}>
        {/* Unified Header */}
        <header style={{
          backgroundColor: 'var(--bg-secondary)',
          padding: 'var(--spacing-md) var(--spacing-lg)',
          borderRadius: '16px',
          border: '1px solid var(--border)',
          marginBottom: 'var(--spacing-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button 
              onClick={toggleSidebar}
              className="btn-icon"
              style={{ border: 'none', background: 'rgba(255,255,255,0.05)', color: 'white', cursor: 'pointer', padding: '8px', borderRadius: '10px', display: 'flex', alignItems: 'center' }}
            >
              <Menu size={22} />
            </button>
            
            <div style={{ display: typeof window !== 'undefined' && window.innerWidth < 640 ? 'none' : 'block' }}>
              <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Chào {user?.fullName?.split(' ').pop() || 'bạn'}!
              </h1>
              <div style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{getPageTitle()}</span>
                <span style={{ opacity: 0.5 }}>•</span>
                <span>{new Date().toLocaleDateString('vi-VN')}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ position: 'relative', display: typeof window !== 'undefined' && window.innerWidth < 1024 ? 'none' : 'flex', alignItems: 'center' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                placeholder="Tìm kiếm..."
                style={{
                  padding: '8px 12px 8px 36px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  width: '180px',
                  fontSize: '0.8rem'
                }}
              />
            </div>

            <button className="btn-icon" style={{ position: 'relative', border: 'none', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <Bell size={20} />
            </button>

            <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border)', margin: '0 4px' }}></div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ textAlign: 'right', display: typeof window !== 'undefined' && window.innerWidth < 768 ? 'none' : 'block' }}>
                <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.fullName || 'User'}</p>
                <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{roleLabels[currentRole]}</p>
              </div>
              
              <div style={{ 
                width: '38px', 
                height: '38px', 
                borderRadius: '10px', 
                backgroundColor: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 4px 10px rgba(99, 102, 241, 0.2)'
              }}>
                <User size={20} />
              </div>

              <div style={{ display: 'flex', gap: '6px', marginLeft: '4px' }}>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  title="Đổi mật khẩu"
                  style={{
                    padding: '8px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'rgba(99, 102, 241, 0.1)',
                    color: 'var(--accent-primary)',
                    cursor: 'pointer'
                  }}
                >
                  <Key size={16} />
                </button>
                <button
                  onClick={logout}
                  title="Đăng xuất"
                  style={{
                    padding: '8px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: 'var(--danger)',
                    cursor: 'pointer'
                  }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="page-container">
          {renderPage()}
        </div>

        {/* Modals */}
        <ChangePasswordModal
          isOpen={showPasswordModal}
          onClose={() => setShowPasswordModal(false)}
        />
      </main>
    </div>
  )
}

export default App
