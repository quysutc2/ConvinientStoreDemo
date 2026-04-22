import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Phone, MapPin, FileText, X, Building2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const Suppliers = () => {
  const { suppliers, fetchData, currentRole } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({
    name: '', phone: '', address: '', taxCode: ''
  });

  const filteredSuppliers = suppliers.filter(s =>
    s.Name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.Phone?.includes(searchTerm)
  );

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingSupplier
        ? `http://localhost:5000/api/suppliers/${editingSupplier.SupplierID}`
        : 'http://localhost:5000/api/suppliers';
      const method = editingSupplier ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Failed to save');
      await fetchData();
      setShowModal(false);
      setEditingSupplier(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa nhà cung cấp này?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/suppliers/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openEditModal = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.Name,
      phone: supplier.Phone || '',
      address: supplier.Address || '',
      taxCode: supplier.TaxCode || ''
    });
    setShowModal(true);
  };

  const openAddModal = () => {
    setEditingSupplier(null);
    setFormData({ name: '', phone: '', address: '', taxCode: '' });
    setShowModal(true);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Quản lý nhà cung cấp</h1>
          <p>Quản lý thông tin và theo dõi công nợ nhà cung cấp.</p>
        </div>
        {(currentRole === 'manager' || currentRole === 'stocker' || currentRole === 'admin') && (
          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={20} />
            Thêm NCC
          </button>
        )}
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Tìm nhà cung cấp..."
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
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>NHÀ CUNG CẤP</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>LIÊN HỆ</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>ĐỊA CHỈ</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>MÃ SỐ THUẾ</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>Không tìm thấy nhà cung cấp</td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <tr key={supplier.SupplierID} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '10px',
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Building2 size={20} color="var(--accent-primary)" />
                        </div>
                        <div>
                          <p style={{ fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{supplier.Name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>ID: {supplier.SupplierID}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                        <Phone size={14} style={{ opacity: 0.6 }} /> {supplier.Phone || '—'}
                      </div>
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.85rem', maxWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <MapPin size={14} style={{ opacity: 0.6, flexShrink: 0 }} />
                        {supplier.Address || '—'}
                      </div>
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                      {supplier.TaxCode || '—'}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn-icon" title="Sửa" onClick={() => openEditModal(supplier)}>
                          <Edit2 size={18} />
                        </button>
                        <button className="btn-icon danger" title="Xóa" onClick={() => handleDelete(supplier.SupplierID)}>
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
              <h2>{editingSupplier ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp mới'}</h2>
              <button onClick={() => setShowModal(false)} className="btn-icon"><X /></button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Tên nhà cung cấp</label>
                <input
                  type="text" required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Số điện thoại</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Mã số thuế</label>
                  <input
                    type="text"
                    value={formData.taxCode}
                    onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
                    style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Địa chỉ</label>
                <textarea
                  rows="3"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white', resize: 'vertical' }}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: 'var(--spacing-sm)' }}>
                {editingSupplier ? 'Lưu thay đổi' : 'Thêm nhà cung cấp'}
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

export default Suppliers;