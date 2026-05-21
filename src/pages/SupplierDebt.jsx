import React, { useState, useEffect } from 'react';
import { Building2, DollarSign, TrendingUp, TrendingDown, Calendar, FileText, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const SupplierDebt = () => {
  const { suppliers, fetchData, currentRole } = useStore();
  const [debts, setDebts] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchDebts();
  }, []);

  const fetchDebts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/suppliers/debt');
      const data = await res.json();
      if (Array.isArray(data)) {
        setDebts(data);
      } else {
        setDebts(suppliers.map(s => ({ supplierId: s.SupplierID, name: s.Name, totalDebt: 0, lastOrder: null })));
      }
    } catch (err) {
      setDebts(suppliers.map(s => ({ supplierId: s.SupplierID, name: s.Name, totalDebt: 0, lastOrder: null })));
    }
  };

  const handlePayDebt = async (supplierId) => {
    if (!window.confirm('Xác nhận thanh toán toàn bộ công nợ cho nhà cung cấp này?')) return;
    try {
      const response = await fetch(`http://localhost:5000/api/suppliers/${supplierId}/pay-debt`, {
        method: 'PUT'
      });
      if (response.ok) {
        alert('Thanh toán công nợ thành công');
        fetchDebts();
      } else {
        alert('Có lỗi xảy ra');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi kết nối');
    }
  };

  const filteredDebts = debts.filter(d => 
    selectedSupplier === '' || d.supplierId?.toString() === selectedSupplier
  );

  const totalDebt = filteredDebts.reduce((acc, d) => acc + (d.totalDebt || 0), 0);

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Công nợ nhà cung cấp</h1>
          <p>Theo dõi công nợ và lịch sử giao dịch với NCC.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
            <DollarSign size={24} color="var(--danger)" />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>Tổng công nợ</p>
            <h2 style={{ margin: 0, color: 'var(--danger)' }}>{totalDebt.toLocaleString()}đ</h2>
          </div>
        </div>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(99, 102, 241, 0.1)' }}>
            <Building2 size={24} color="var(--accent-primary)" />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>Số NCC</p>
            <h2 style={{ margin: 0 }}>{suppliers.length}</h2>
          </div>
        </div>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
            <TrendingDown size={24} color="var(--warning)" />
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '2px' }}>NCC có công nợ</p>
            <h2 style={{ margin: 0 }}>{debts.filter(d => d.totalDebt > 0).length}</h2>
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border)', display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
          <select
            value={selectedSupplier}
            onChange={(e) => setSelectedSupplier(e.target.value)}
            style={{
              padding: '10px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              color: 'var(--text-primary)',
              outline: 'none',
              cursor: 'pointer',
              minWidth: '200px'
            }}
          >
            <option value="">Tất cả NCC</option>
            {suppliers.map(s => (
              <option key={s.SupplierID} value={s.SupplierID} style={{ backgroundColor: 'var(--bg-secondary)' }}>{s.Name}</option>
            ))}
          </select>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>NHÀ CUNG CẤP</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>CÔNG NỢ</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>GIAO DỊCH CUỐI</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TRẠNG THÁI</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {filteredDebts.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>Không có dữ liệu công nợ</td>
                </tr>
              ) : (
                filteredDebts.map((debt) => (
                  <tr key={debt.supplierId} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Building2 size={20} color="var(--accent-primary)" />
                        </div>
                        <div>
                          <p style={{ fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{debt.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>ID: {debt.supplierId}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 600, color: (debt.totalDebt || 0) > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>
                        {debt.totalDebt ? debt.totalDebt.toLocaleString() : '0'}đ
                      </span>
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {debt.lastOrder ? new Date(debt.lastOrder).toLocaleDateString('vi-VN') : '—'}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        backgroundColor: (debt.totalDebt || 0) > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                        color: (debt.totalDebt || 0) > 0 ? 'var(--danger)' : 'var(--success)',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}>
                        {(debt.totalDebt || 0) > 0 ? 'Còn nợ' : 'Đã thanh toán'}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      {(debt.totalDebt || 0) > 0 && (
                        <button 
                          className="btn btn-primary" 
                          onClick={() => handlePayDebt(debt.supplierId)}
                          style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                        >
                          Thanh toán nợ
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .table-row-hover:hover { background-color: rgba(255, 255, 255, 0.02); }
      `}</style>
    </div>
  );
};

export default SupplierDebt;