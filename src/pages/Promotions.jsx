import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Tag, X, Percent, Banknote, Calendar, TrendingUp } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const Promotions = () => {
  const { promotions, fetchData, currentRole } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [formData, setFormData] = useState({
    name: '', type: 'Percentage', value: '', minOrderAmount: 0, startDate: '', endDate: ''
  });

  const filteredPromos = promotions.filter(p =>
    p.Name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isActive = (promo) => {
    const now = new Date();
    const start = new Date(promo.StartDate);
    const end = new Date(promo.EndDate);
    return promo.IsActive && now >= start && now <= end;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingPromo
        ? `http://localhost:5000/api/promotions/${editingPromo.PromotionID}`
        : 'http://localhost:5000/api/promotions';
      const method = editingPromo ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        value: parseFloat(formData.value) || 0,
        minOrderAmount: parseFloat(formData.minOrderAmount) || 0
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Failed to save');
      await fetchData();
      setShowModal(false);
      setEditingPromo(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa khuyến mãi này?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/promotions/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openEditModal = (promo) => {
    setEditingPromo(promo);
    setFormData({
      name: promo.Name,
      type: promo.Type,
      value: promo.Value,
      minOrderAmount: promo.MinOrderAmount || 0,
      startDate: promo.StartDate?.split('T')[0],
      endDate: promo.EndDate?.split('T')[0]
    });
    setShowModal(true);
  };

  const openAddModal = () => {
    setEditingPromo(null);
    setFormData({ name: '', type: 'Percentage', value: '', minOrderAmount: 0, startDate: '', endDate: '' });
    setShowModal(true);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Quản lý khuyến mãi</h1>
          <p>Tạo và quản lý các chương trình khuyến mãi, giảm giá cho khách hàng.</p>
        </div>
        {(currentRole === 'manager' || currentRole === 'admin') && (
          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={20} />
            Thêm khuyến mãi
          </button>
        )}
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Tìm khuyến mãi..."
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
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TÊN KM</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>LOẠI</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>GIÁ TRỊ</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>ĐƠN TỐI THIỂU</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THỜI GIAN</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TRẠNG THÁI</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {filteredPromos.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>Không tìm thấy khuyến mãi nào</td>
                </tr>
              ) : (
                filteredPromos.map((promo) => (
                  <tr key={promo.PromotionID} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '8px',
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          <Tag size={18} color="var(--accent-primary)" />
                        </div>
                        <p style={{ fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{promo.Name}</p>
                      </div>
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.85rem' }}>
                      <span style={{
                        padding: '4px 10px', borderRadius: '20px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', gap: '4px'
                      }}>
                        {promo.Type === 'Percentage' ? <Percent size={12} /> : <Banknote size={12} />}
                        {promo.Type === 'Percentage' ? '%' : '₫'}
                      </span>
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>
                      {promo.Type === 'Percentage' ? `${promo.Value}%` : `${promo.Value?.toLocaleString()}đ`}
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {promo.MinOrderAmount > 0 ? `${parseFloat(promo.MinOrderAmount).toLocaleString()}đ` : '—'}
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} />
                        {new Date(promo.StartDate).toLocaleDateString('vi-VN')} — {new Date(promo.EndDate).toLocaleDateString('vi-VN')}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        padding: '4px 10px', borderRadius: '20px',
                        backgroundColor: isActive(promo) ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: isActive(promo) ? 'var(--success)' : 'var(--danger)',
                        fontSize: '0.75rem', fontWeight: 600,
                        display: 'inline-flex', alignItems: 'center', gap: '4px'
                      }}>
                        <TrendingUp size={12} />
                        {isActive(promo) ? 'Đang hoạt động' : 'Hết hạn'}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn-icon" title="Sửa" onClick={() => openEditModal(promo)}>
                          <Edit2 size={18} />
                        </button>
                        <button className="btn-icon danger" title="Xóa" onClick={() => handleDelete(promo.PromotionID)}>
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: 'var(--spacing-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
              <h2>{editingPromo ? 'Sửa khuyến mãi' : 'Tạo khuyến mãi mới'}</h2>
              <button onClick={() => setShowModal(false)} className="btn-icon"><X /></button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Tên chương trình</label>
                <input
                  type="text" required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Khuyến mãi thành viên"
                  style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Loại</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                  >
                    <option value="Percentage" style={{ color: 'black' }}>Phần trăm (%)</option>
                    <option value="FixedAmount" style={{ color: 'black' }}>Giảm cố định (₫)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Giá trị</label>
                  <input
                    type="number" required min="0"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Đơn hàng tối thiểu (₫)</label>
                <input
                  type="number" min="0"
                  value={formData.minOrderAmount}
                  onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value === '' ? '' : parseFloat(e.target.value) || 0 })}
                  placeholder="0 = không giới hạn"
                  style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Ngày bắt đầu</label>
                  <input
                    type="date" required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Ngày kết thúc</label>
                  <input
                    type="date" required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: 'var(--spacing-sm)' }}>
                {editingPromo ? 'Lưu thay đổi' : 'Tạo khuyến mãi'}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .table-row-hover:hover { background-color: rgba(255, 255, 255, 0.02); }
      `}</style>
    </div>
  );
};

export default Promotions;