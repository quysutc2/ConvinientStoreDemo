import React, { useState } from 'react';
import { Search, RotateCcw, X, Package, AlertCircle, CheckCircle2, Minus, Plus, Loader } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const Returns = () => {
  const { fetchData, user } = useStore();
  const [orderId, setOrderId] = useState('');
  const [foundOrder, setFoundOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]); // Real items from the order
  const [returnItems, setReturnItems] = useState([]);
  const [reason, setReason] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearchOrder = async () => {
    if (!orderId.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}`);
      if (!res.ok) {
        setError('Không tìm thấy đơn hàng!');
        setFoundOrder(null);
        setOrderItems([]);
        setReturnItems([]);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setFoundOrder(data);
      setOrderItems(data.items || []);
      setReturnItems([]);
    } catch (err) {
      setError('Lỗi kết nối server!');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleReturnItem = (item) => {
    const existing = returnItems.find(i => i.sku === item.sku);
    if (existing) {
      // Remove if already added
      setReturnItems(returnItems.filter(i => i.sku !== item.sku));
    } else {
      setReturnItems([...returnItems, { ...item, returnQty: 1 }]);
    }
  };

  const updateReturnQty = (sku, delta) => {
    const original = orderItems.find(i => i.sku === sku);
    const maxQty = original ? original.quantity : 99;
    setReturnItems(returnItems.map(i =>
      i.sku === sku
        ? { ...i, returnQty: Math.min(maxQty, Math.max(1, i.returnQty + delta)) }
        : i
    ));
  };

  const removeReturnItem = (sku) => {
    setReturnItems(returnItems.filter(i => i.sku !== sku));
  };

  const refundTotal = returnItems.reduce((acc, i) => acc + (i.price * i.returnQty), 0);

  const handleSubmitReturn = async () => {
    if (!foundOrder || returnItems.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: foundOrder.OrderID,
          employeeId: user?.id,
          refundAmount: refundTotal,
          reason,
          items: returnItems.map(i => ({ sku: i.sku, quantity: i.returnQty }))
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Có lỗi xảy ra');
      }

      setShowSuccess(true);
      await fetchData();
      setTimeout(() => {
        setShowSuccess(false);
        setFoundOrder(null);
        setOrderItems([]);
        setReturnItems([]);
        setReason('');
        setOrderId('');
        setError('');
      }, 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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

      {showSuccess ? (
        <div className="glass-card fade-in" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <CheckCircle2 size={72} color="var(--success)" style={{ marginBottom: '20px' }} />
          <h2 style={{ marginBottom: '8px' }}>Đổi/Trả hàng thành công!</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Hoàn tiền <strong style={{ color: 'var(--accent-secondary)' }}>{refundTotal.toLocaleString()}đ</strong> cho khách hàng.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', alignItems: 'start' }}>

          {/* Left: Order Search & Item Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            <div className="glass-card">
              <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Tìm đơn hàng</h3>
              <div style={{ display: 'flex', gap: '12px', marginBottom: 'var(--spacing-sm)' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input
                    type="number"
                    placeholder="Nhập mã đơn hàng..."
                    value={orderId}
                    onChange={(e) => { setOrderId(e.target.value); setError(''); }}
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
                <button className="btn btn-primary" onClick={handleSearchOrder} disabled={loading}>
                  {loading ? <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> : 'Tìm'}
                </button>
              </div>

              {error && (
                <div className="fade-in" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', color: 'var(--danger)', fontSize: '0.85rem' }}>
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              {foundOrder && (
                <div className="fade-in" style={{ padding: '14px', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.2)', marginTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 700 }}>Đơn hàng #{foundOrder.OrderID}</span>
                    <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>{foundOrder.Total?.toLocaleString()}đ</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span>Ngày: {new Date(foundOrder.OrderDate).toLocaleString('vi-VN')}</span>
                    {foundOrder.CustomerName && <span>Khách: {foundOrder.CustomerName}</span>}
                    <span>Thanh toán: {foundOrder.PaymentMethod}</span>
                  </div>
                </div>
              )}
            </div>

            {foundOrder && orderItems.length > 0 && (
              <div className="glass-card">
                <h4 style={{ marginBottom: '14px', fontSize: '0.95rem' }}>Chọn sản phẩm cần trả:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {orderItems.map(item => {
                    const isSelected = returnItems.find(r => r.sku === item.sku);
                    return (
                      <button
                        key={item.sku}
                        onClick={() => handleToggleReturnItem(item)}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px 14px',
                          backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${isSelected ? 'rgba(99, 102, 241, 0.4)' : 'var(--border)'}`,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          color: 'var(--text-primary)',
                          transition: 'all 0.2s',
                          textAlign: 'left'
                        }}
                      >
                        <div>
                          <p style={{ fontSize: '0.85rem', fontWeight: 500, margin: 0 }}>{item.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                            SKU: {item.sku} · SL đặt: {item.quantity} · {item.price?.toLocaleString()}đ/sp
                          </p>
                        </div>
                        <Package size={18} style={{ color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)', flexShrink: 0 }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Return Summary */}
          <div className="glass-card" style={{ position: 'sticky', top: '80px' }}>
            <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Chi tiết đổi trả</h3>

            <div style={{ minHeight: '200px', marginBottom: 'var(--spacing-md)' }}>
              {returnItems.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', opacity: 0.4 }}>
                  <RotateCcw size={40} style={{ marginBottom: '12px' }} />
                  <p style={{ fontSize: '0.85rem' }}>Chưa chọn sản phẩm để đổi trả</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {returnItems.map(item => {
                    const original = orderItems.find(o => o.sku === item.sku);
                    return (
                      <div key={item.sku} style={{ display: 'flex', gap: '10px', alignItems: 'center', padding: '12px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '0.85rem', fontWeight: 500, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)', margin: 0 }}>
                            {(item.price * item.returnQty).toLocaleString()}đ
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: '6px', padding: '4px 8px' }}>
                          <button onClick={() => updateReturnQty(item.sku, -1)} style={{ border: 'none', background: 'none', color: 'var(--text-primary)', cursor: 'pointer', lineHeight: 1 }}>
                            <Minus size={12} />
                          </button>
                          <span style={{ minWidth: '20px', textAlign: 'center', fontSize: '0.85rem', fontWeight: 600 }}>
                            {item.returnQty}
                          </span>
                          <button onClick={() => updateReturnQty(item.sku, 1)} style={{ border: 'none', background: 'none', color: 'var(--text-primary)', cursor: 'pointer', lineHeight: 1 }}>
                            <Plus size={12} />
                          </button>
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', minWidth: '40px', textAlign: 'center' }}>
                          /{original?.quantity}
                        </span>
                        <button onClick={() => removeReturnItem(item.sku)} style={{ border: 'none', background: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px', flexShrink: 0 }}>
                          <X size={16} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem' }}>Lý do đổi trả</label>
              <textarea
                rows="3"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="VD: Hàng bị lỗi, hết hạn sử dụng, sai sản phẩm..."
                style={{ width: '100%', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: '10px', color: 'white', resize: 'vertical', fontFamily: 'inherit', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--spacing-md)', marginTop: 'var(--spacing-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tiền hoàn trả:</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 700, color: returnItems.length > 0 ? 'var(--accent-secondary)' : 'var(--text-secondary)' }}>
                  {refundTotal.toLocaleString()}đ
                </span>
              </div>
              <button
                className="btn btn-primary"
                onClick={handleSubmitReturn}
                disabled={returnItems.length === 0 || !foundOrder || loading}
                style={{ width: '100%', padding: '14px', opacity: (returnItems.length === 0 || !foundOrder) ? 0.5 : 1 }}
              >
                {loading
                  ? <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  : <RotateCcw size={18} />
                }
                Xác nhận đổi trả
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Returns;