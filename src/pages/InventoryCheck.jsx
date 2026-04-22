import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Package, BarChart3, Search, Calendar } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const InventoryCheck = () => {
  const { products, fetchData, currentRole } = useStore();
  const [checkDate, setCheckDate] = useState(new Date().toISOString().split('T')[0]);
  const [checkResults, setCheckResults] = useState([]);
  const [showDiffOnly, setShowDiffOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Initialize with current stock as "book" quantity
    setCheckResults(products.map(p => ({
      sku: p.SKU,
      name: p.Name,
      bookQty: p.Stock,
      actualQty: p.Stock,
      diff: 0
    })));
  }, [products]);

  const updateActualQty = (sku, qty) => {
    setCheckResults(results => results.map(r => {
      if (r.sku === sku) {
        return { ...r, actualQty: qty, diff: qty - r.bookQty };
      }
      return r;
    }));
  };

  const filteredResults = checkResults.filter(r => {
    const matchesSearch = r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || r.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDiff = !showDiffOnly || r.diff !== 0;
    return matchesSearch && matchesDiff;
  });

  const totalBook = checkResults.reduce((acc, r) => acc + r.bookQty, 0);
  const totalActual = checkResults.reduce((acc, r) => acc + r.actualQty, 0);
  const totalDiff = totalActual - totalBook;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Kiểm kho định kỳ</h1>
          <p>Đối chiếu tồn kho thực tế với sổ sách.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 'var(--spacing-md)' }}>
        <div className="glass-card">
          <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Thông tin phiếu</h3>
          <div style={{ marginBottom: 'var(--spacing-md)' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Ngày kiểm kho</label>
            <input
              type="date"
              value={checkDate}
              onChange={(e) => setCheckDate(e.target.value)}
              style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
            />
          </div>
          <div style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', marginBottom: '12px' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Tổng sổ sách</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{totalBook}</p>
          </div>
          <div style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '10px', marginBottom: '12px' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>Tổng thực tế</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{totalActual}</p>
          </div>
          <div style={{ padding: '16px', backgroundColor: totalDiff >= 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: '10px' }}>
            <p style={{ fontSize: '0.8rem', marginBottom: '4px' }}>Chênh lệch</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: totalDiff >= 0 ? 'var(--success)' : 'var(--danger)' }}>
              {totalDiff > 0 ? '+' : ''}{totalDiff}
            </p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border)', display: 'flex', gap: 'var(--spacing-md)', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                placeholder="Tìm sản phẩm..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 10px 10px 40px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
            <button 
              className="btn btn-ghost" 
              onClick={() => setShowDiffOnly(!showDiffOnly)}
              style={{ backgroundColor: showDiffOnly ? 'rgba(245, 158, 11, 0.1)' : 'transparent', color: showDiffOnly ? 'var(--warning)' : 'var(--text-secondary)' }}
            >
              <AlertTriangle size={18} />
              Chỉ hiện chênh lệch
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                  <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>SẢN PHẨM</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>SỔ SÁCH</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THỰC TẾ</th>
                  <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>CHÊNH LỆCH</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((item) => (
                  <tr key={item.sku} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                    <td style={{ padding: '16px' }}>
                      <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.sku}</p>
                    </td>
                    <td style={{ padding: '16px' }}>{item.bookQty}</td>
                    <td style={{ padding: '16px' }}>
                      <input
                        type="number"
                        value={item.actualQty}
                        onChange={(e) => updateActualQty(item.sku, parseInt(e.target.value) || 0)}
                        style={{
                          width: '80px',
                          padding: '8px',
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          border: '1px solid var(--border)',
                          borderRadius: '8px',
                          color: 'white',
                          textAlign: 'center'
                        }}
                      />
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        backgroundColor: item.diff === 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                        color: item.diff === 0 ? 'var(--success)' : 'var(--danger)',
                        fontWeight: 600
                      }}>
                        {item.diff > 0 ? '+' : ''}{item.diff}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        .table-row-hover:hover { background-color: rgba(255, 255, 255, 0.02); }
      `}</style>
    </div>
  );
};

export default InventoryCheck;