import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  LogOut,
  Store,
  Users,
  X,
  RefreshCcw,
  Tag,
  Building2,
  ClipboardCheck,
  Wallet,
  HardDrive
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const Sidebar = ({ activePage, setActivePage, isOpen, toggle }) => {
  const { currentRole, logout } = useStore();

  const menuItems = [
    { id: 'dashboard', label: 'Bảng điều khiển', icon: LayoutDashboard, roles: ['manager', 'admin', 'stocker', 'accountant'] },
    { id: 'inventory', label: 'Kho hàng', icon: Package, roles: ['manager', 'admin', 'stocker', 'accountant'] },
    { id: 'pos', label: 'Bán hàng (POS)', icon: ShoppingCart, roles: ['cashier', 'manager', 'admin'] },
    { id: 'customers', label: 'Khách hàng', icon: Users, roles: ['manager', 'cashier', 'accountant'] },
    { id: 'returns', label: 'Đổi/Trả hàng', icon: RefreshCcw, roles: ['manager', 'cashier', 'admin'] },
    { id: 'suppliers', label: 'Nhà cung cấp', icon: Building2, roles: ['manager', 'stocker', 'admin'] },
    { id: 'supplier-debt', label: 'Công nợ NCC', icon: Wallet, roles: ['manager', 'accountant', 'admin'] },
    { id: 'promotions', label: 'Khuyến mãi', icon: Tag, roles: ['manager', 'admin'] },
    { id: 'inventory-check', label: 'Kiểm kho', icon: ClipboardCheck, roles: ['manager', 'stocker', 'admin'] },
    { id: 'backup-restore', label: 'Sao lưu & Phục hồi', icon: HardDrive, roles: ['admin'] },
    { id: 'personnel', label: 'Nhân sự & Chấm công', icon: Users, roles: ['manager', 'admin', 'stocker', 'cashier', 'accountant'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(currentRole));

  return (
    <div className="sidebar" style={{
      width: 'var(--sidebar-width)',
      height: '100vh',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      position: 'fixed',
      left: isOpen ? 0 : 'calc(-1 * var(--sidebar-width))',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      padding: 'var(--spacing-md)',
      zIndex: 100,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: isOpen ? '10px 0 30px rgba(0,0,0,0.3)' : 'none'
    }}>
      <div className="logo" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 'var(--spacing-lg)',
        padding: '0 var(--spacing-xs)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
          <div style={{
            backgroundColor: 'var(--accent-primary)',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <Store size={24} color="white" />
          </div>
          <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700, letterSpacing: '-0.5px' }}>
            Convinient<span style={{ color: 'var(--accent-primary)' }}>Store</span>
          </h2>
        </div>
        
        {/* Mobile close button */}
        <button 
          onClick={toggle}
          style={{ 
            display: typeof window !== 'undefined' && window.innerWidth <= 1024 ? 'flex' : 'none',
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer'
          }}
        >
          <X size={24} />
        </button>
      </div>

      <nav style={{ flex: 1 }}>
        <ul style={{ listStyle: 'none' }}>
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            
            return (
              <li key={item.id} style={{ marginBottom: '8px' }}>
                <button
                  onClick={() => setActivePage(item.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                    color: isActive ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    fontSize: '0.95rem',
                    fontWeight: isActive ? 600 : 400
                  }}
                >
                  <Icon size={20} />
                  <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--spacing-md)' }}>
        <button 
          className="btn btn-danger" 
          onClick={logout}
          style={{ width: '100%', justifyContent: 'flex-start' }}
        >
          <LogOut size={20} />
          Đăng xuất
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
