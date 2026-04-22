import React, { useState } from 'react';
import { Search, UserPlus, Mail, Phone, MapPin, MoreVertical, Edit2, Trash2, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const Customers = () => {
  const { customers, currentRole, fetchData } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    customerId: '', name: '', phone: '', tier: 'Silver', points: 0
  });

  const filteredCustomers = customers.filter(c => 
    c.Name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.Phone?.includes(searchTerm)
  );

  const getTierColor = (tier) => {
    switch (tier) {
      case 'Diamond': return '#f59e0b';
      case 'Gold': return '#fbbf24';
      case 'Silver': return '#94a3b8';
      default: return '#64748b';
    }
  };

  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    try {
      const url = editingCustomer ? `http://localhost:5000/api/customers/${editingCustomer.CustomerID}` : 'http://localhost:5000/api/customers';
      const method = editingCustomer ? 'PUT' : 'POST';
      
      const payload = {
        customerId: formData.customerId,
        name: formData.name,
        phone: formData.phone,
        tier: formData.tier,
        points: parseInt(formData.points) || 0
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error('Failed to save customer');
      
      await fetchData();
      setShowModal(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/customers/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete customer');
      await fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormData({ customerId: `C${Date.now().toString().slice(-6)}`, name: '', phone: '', tier: 'Silver', points: 0 });
    setShowModal(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setFormData({ 
      customerId: customer.CustomerID, 
      name: customer.Name, 
      phone: customer.Phone || '', 
      tier: customer.Tier || 'Silver', 
      points: customer.Points || 0 
    });
    setShowModal(true);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Quản lý khách hàng</h1>
          <p>Quản lý thông tin và chương trình lòng trung thành của khách hàng.</p>
        </div>
        
        <button className="btn btn-primary" onClick={openAddModal}>
          <UserPlus size={20} />
          Thêm khách hàng
        </button>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ 
          padding: 'var(--spacing-md)', 
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          gap: 'var(--spacing-md)',
          alignItems: 'center'
        }}>
          <div style={{ 
            flex: 1, 
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Tìm tên khách hàng, số điện thoại..." 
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
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>KHÁCH HÀNG</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>LIÊN HỆ</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>HẠNG THÀNH VIÊN</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>ĐIỂM TÍCH LŨY</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>Không tìm thấy khách hàng nào</td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.CustomerID} style={{ borderBottom: '1px solid var(--border)' }} className="table-row-hover">
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ 
                          width: '36px', 
                          height: '36px', 
                          borderRadius: '50%', 
                          backgroundColor: 'rgba(99, 102, 241, 0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--accent-primary)',
                          fontWeight: 600
                        }}>
                          {customer.Name.charAt(0)}
                        </div>
                        <div>
                          <p style={{ fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{customer.Name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>ID: {customer.CustomerID}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                          <Phone size={14} style={{ opacity: 0.6 }} /> {customer.Phone}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 10px', 
                        borderRadius: '20px', 
                        backgroundColor: `${getTierColor(customer.Tier)}20`,
                        color: getTierColor(customer.Tier),
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <Star size={12} fill={getTierColor(customer.Tier)} />
                        {customer.Tier}
                      </span>
                    </td>
                    <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>
                      {customer.Points?.toLocaleString()}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn-icon" title="Chỉnh sửa" onClick={() => openEditModal(customer)}>
                          <Edit2 size={18} />
                        </button>
                        <button className="btn-icon danger" title="Xóa" onClick={() => handleDeleteCustomer(customer.CustomerID)}>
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

      {/* Customer Modal */}
      {showModal && (
        <div className="modal-overlay fade-in" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card scale-in" style={{ width: '100%', maxWidth: '500px', padding: 'var(--spacing-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
              <h2>{editingCustomer ? 'Sửa thông tin khách hàng' : 'Thêm khách hàng mới'}</h2>
              <button onClick={() => setShowModal(false)} className="btn-icon"><X /></button>
            </div>

            <form onSubmit={handleSaveCustomer} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Mã khách hàng {editingCustomer && '(Không thể đổi)'}</label>
                <input type="text" required value={formData.customerId} onChange={e => setFormData({...formData, customerId: e.target.value})} disabled={!!editingCustomer} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Tên khách hàng</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Số điện thoại</label>
                <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px' }}>Hạng thành viên</label>
                <select value={formData.tier} onChange={e => setFormData({...formData, tier: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }}>
                  <option value="Silver" style={{ color: 'black' }}>Silver</option>
                  <option value="Gold" style={{ color: 'black' }}>Gold</option>
                  <option value="Diamond" style={{ color: 'black' }}>Diamond</option>
                </select>
              </div>

              {editingCustomer && (
                <div>
                  <label style={{ display: 'block', marginBottom: '8px' }}>Điểm tích lũy</label>
                  <input type="number" required min="0" value={formData.points} onChange={e => setFormData({...formData, points: e.target.value})} style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white' }} />
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ marginTop: 'var(--spacing-md)' }}>
                {editingCustomer ? 'Lưu thay đổi' : 'Thêm khách hàng'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;

