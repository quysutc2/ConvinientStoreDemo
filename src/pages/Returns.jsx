import React, { useState } from 'react';
import { Search, RotateCcw, X, Package, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const Returns = () => {
  const { products, orders, fetchData, user, customers } = useStore();
  const [orderId, setOrderId] = useState('');
  const [foundOrder, setFoundOrder] = useState(null);
  const [returnItems, setReturnItems] = useState([]);
  const [reason, setReason] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSearchOrder = () => {
    if (!orderId) return;
    const found = orders.find(o => o.OrderID === parseInt(orderId));
    if (found) {
      setFoundOrder(found);
      setReturnItems([]);
    } else {
      alert('Không tìm thấy đơn hàng!');
    }
  };

  const handleAddReturnItem = (sku) => {
    const existing = returnItems.find(i => i.sku === sku);
    if (existing) {
      setReturnItems(returnItems.map(i => 
        i.sku === sku ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      const product = products.find(p => p.SKU === sku);
      if (product) {
        setReturnItems([...returnItems, { sku, name: product.Name, quantity: 1, price: product.Price }]);
      }
    }
  };

  const updateReturnQuantity = (sku, delta) => {
    setReturnItems(returnItems.map(i =>
      i.sku === sku ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i
    ));
  };

  const removeReturnItem = (sku) => {
    setReturnItems(returnItems.filter(i => i.sku !== sku));
  };

  const refundTotal = returnItems.reduce((acc, i) => acc + (i.price * i.quantity), 0);

  const handleSubmitReturn = async () => {
    if (!foundOrder || returnItems.length === 0) return;
    try {
      const res = await fetch('http://localhost:5000/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: foundOrder.OrderID,
          employeeId: user.id,
          refundAmount: refundTotal,
          reason,
          items: returnItems
        })
      });

      if (!res.ok) throw new Error('Failed to process return');
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setFoundOrder(null);
        setReturnItems([]);
        setReason('');
        setOrderId('');
        fetchData();
      }, 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div>
          <h1>Đổi / Trả hàng</h1>
          <p>Xử lý đổi trả hàng hóa và hoàn tiền cho khách hàng.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
        {/* Order Search */}
        <div className="glass-card">
          <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Tìm đơn hàng</h3>
          <div style={{ display: 'flex', gap: '12px', marginBottom: 'var(--spacing-md)' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
              <input
                type="number"
                placeholder="Nhập mã đơn hàng..."
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchOrder()}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  color: 'white'
                }}
              />
            </div>
            <button className="btn btn-primary" onClick={handleSearchOrder}>Tìm</button>
          </div>

          {foundOrder && (
            <div className="fade-in" style={{ padding: '16px', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Đơn hàng #{foundOrder.OrderID}</span>
                <span style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>{foundOrder.Total?.toLocaleString()}đ</span>
              </div>
              <p style={{ fontSize: '0.85rem', margin: 0 }}>Ngày: {new Date(foundOrder.OrderDate).toLocaleString('vi-VN')}</p>
            </div>
          )}

          {foundOrder && (
            <div style={{ marginTop: 'var(--spacing-md)' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '12px' }}>Chọn sản phẩm đổi trả:</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
                {/* This would show items from the original order - simplified for demo */}
                {products.slice(0, 6).map(p => (
                  <button
                    key={p.SKU}
                    onClick={() => handleAddReturnItem(p.SKU)}
                    className="btn btn-ghost"
                    style={{ justifyContent: 'space-between', padding: '12px' }}
                  >
                    <span style={{ fontSize: '0.85rem' }}>{p.Name}</span>
                    <Package size={16} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Return Summary */}
        <div className="glass-card">
          {showSuccess ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <CheckCircle2 size={64} className="fade-in" color="var(--success)" style={{ marginBottom: '16px' }} />
              <h2>Đổi/Trả hàng thành công!</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Tiền đã được hoàn cho khách hàng.</p>
            </div>
          ) : (
            <>
              <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Chi tiết đổi trả</h3>
              
              <div style={{ flex: 1, overflowY: 'auto', marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {returnItems.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', opacity: 0.5 }}>
                    <RotateCcw size={40} style={{ marginBottom: '12px' }} />
                    <p>Chưa chọn sản phẩm để đổi trả</p>
                  </div>
                ) : (
                  returnItems.map(item => (
                    <div key={item.sku} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '2px' }}>{item.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.price?.toLocaleString()}đ</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button onClick={() => updateReturnQuantity(item.sku, -1)} style={{ border: 'none', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>-</button>
                        <span style={{ minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                        <button onClick={() => updateReturnQuantity(item.sku, 1)} style={{ border: 'none', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>+</button>
                      </div>
                      <button onClick={() => removeReturnItem(item.sku)} style={{ border: 'none', background: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}>
                        <X size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Lý do đổi trả</label>
                <textarea
                  rows="2"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="VD: Hàng bị lỗi, hết hạn sử dụng..."
                  style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white', resize: 'vertical' }}
                />
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--spacing-md)', marginTop: 'var(--spacing-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-md)' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Tiền hoàn trả:</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>{refundTotal.toLocaleString()}đ</span>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={handleSubmitReturn}
                  disabled={returnItems.length === 0 || !foundOrder}
                  style={{ width: '100%', padding: '14px' }}
                >
                  <RotateCcw size={20} />
                  Xác nhận đổi trả
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Returns;