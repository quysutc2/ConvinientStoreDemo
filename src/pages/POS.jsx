import React, { useState } from 'react';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, User, Receipt, ShoppingCart, CheckCircle2, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const POS = () => {
  const { products, customers, addOrder, promotions } = useStore();
  const [cart, setCart] = useState([]);
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tiền mặt');

  // --- Cart Logic ---
  const updateQuantity = (id, delta) => {
    setCart(cart.map(item => 
      item.SKU === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.SKU !== id));
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.SKU === product.SKU);
    if (existing) {
      updateQuantity(product.SKU, 1);
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  // --- Dynamic Promotion Logic ---
  const memberPromo = promotions.find(p => p.Name.includes('Thành viên'));
  const flatPromo = promotions.find(p => p.Type === 'FixedAmount');

  const subtotal = cart.reduce((acc, item) => acc + item.Price * item.quantity, 0);
  const memberDiscount = (selectedCustomer && memberPromo) ? (subtotal * (memberPromo.Value / 100)) : 0;
  const fixedDiscount = (flatPromo && subtotal >= flatPromo.MinOrderAmount) ? flatPromo.Value : 0;
  const discount = memberDiscount + fixedDiscount;
  const tax = Math.max(0, (subtotal - discount) * 0.08); 
  const total = Math.max(0, subtotal - discount + tax);

  const handleCustomerSearch = () => {
    const found = customers.find(c => c.Phone === customerPhone);
    if (found) {
      setSelectedCustomer(found);
    } else {
      alert('Không tìm thấy khách hàng!');
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const newOrder = {
      customerId: selectedCustomer?.CustomerID || null,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod,
      items: cart.map(item => ({
        id: item.SKU,
        quantity: item.quantity,
        price: item.Price
      })),
      timestamp: new Date().toISOString()
    };

    setLastOrder(newOrder);
    addOrder(newOrder);
    setCart([]);
    setSelectedCustomer(null);
    setCustomerPhone('');
    setPaymentMethod('Tiền mặt');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const printReceipt = () => {
    if (!lastOrder) return;
    
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;
    
    const itemsList = lastOrder.items.map(item => 
      `<tr><td style="text-align:left">${item.id}</td><td>${item.quantity}</td><td style="text-align:right">${(item.price * item.quantity).toLocaleString()}đ</td></tr>`
    ).join('');

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Hóa đơn - ${lastOrder.timestamp}</title>
        <style>
          body { font-family: 'Courier New', monospace; font-size: 12px; padding: 20px; }
          h2 { text-align: center; margin-bottom: 5px; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed #000; padding-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; }
          .total { font-weight: bold; font-size: 14px; margin-top: 10px; }
          .footer { margin-top: 30px; text-align: center; font-size: 10px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>CỬA HÀNG TIỆN LỢI</h2>
          <p>Địa chỉ: 123 Đường ABC, Quận 1, TP.HCM</p>
          <p>Điện thoại: 1900xxxx</p>
        </div>
        <p>Mã đơn: #${Date.now()}</p>
        <p>Ngày: ${new Date().toLocaleString('vi-VN')}</p>
        <table>
          <thead><tr><th>Sản phẩm</th><th>SL</th><th>Thành tiền</th></tr></thead>
          <tbody>${itemsList}</tbody>
        </table>
        <div class="total">
          <p>Tạm tính: ${lastOrder.subtotal.toLocaleString()}đ</p>
          ${lastOrder.discount > 0 ? `<p>Giảm giá: -${lastOrder.discount.toLocaleString()}đ</p>` : ''}
          <p>Thuế (8%): ${lastOrder.tax.toLocaleString()}đ</p>
          <p>TỔNG CỘNG: ${lastOrder.total.toLocaleString()}đ</p>
        </div>
        <p>Thanh toán: ${lastOrder.paymentMethod}</p>
        <div class="footer">
          <p>Cảm ơn quý khách!</p>
          <p>Hẹn gặp lại.</p>
        </div>
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `;
    
    printWindow.document.write(receiptHTML);
    printWindow.document.close();
  };

  // Filter products based on searchTerm
  const filteredProducts = products.filter(p => 
    p.Name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.SKU.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 160px)', display: 'grid', gridTemplateColumns: '1fr 400px', gap: 'var(--spacing-md)' }}>
      {/* Products Selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        
        <div className="glass-card" style={{ padding: 'var(--spacing-sm)' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Tìm kiếm sản phẩm theo tên hoặc SKU..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 12px 12px 40px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
          gap: 'var(--spacing-md)',
          overflowY: 'auto',
          paddingBottom: '20px'
        }}>
          {filteredProducts.map(product => (
            <div 
              key={product.SKU} 
              className="glass-card" 
              style={{ cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', opacity: product.Stock <= 0 ? 0.5 : 1 }}
              onClick={() => product.Stock > 0 && addToCart(product)}
            >
              <div style={{ 
                height: '80px', 
                backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                borderRadius: '8px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Receipt size={32} style={{ opacity: 0.2 }} />
              </div>
              <h3 style={{ fontSize: '0.85rem', marginBottom: '4px' }}>{product.Name}</h3>
              <p style={{ color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>{product.Price?.toLocaleString()}đ</p>
              <p style={{ fontSize: '0.7rem', color: product.Stock <= product.Threshold ? 'var(--warning)' : 'var(--text-secondary)' }}>
                Còn lại: {product.Stock}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Sidebar */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
        {showSuccess && (
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            zIndex: 10,
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px'
          }}>
            <CheckCircle2 size={48} color="var(--success)" className="fade-in" />
            <p style={{ fontWeight: 600 }}>Thanh toán thành công!</p>
            <button className="btn btn-primary" onClick={printReceipt} style={{ marginTop: '12px' }}>
              <Printer size={18} />
              In hóa đơn
            </button>
          </div>
        )}

        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <h3 style={{ marginBottom: '12px' }}>Khách hàng</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
             <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
              <User size={16} style={{ position: 'absolute', left: '10px', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Số điện thoại..." 
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 8px 8px 32px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border)',
                  borderRadius: '6px',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>
            <button onClick={handleCustomerSearch} className="btn btn-ghost" style={{ padding: '8px' }}>
              <Search size={16} />
            </button>
          </div>
          {selectedCustomer && (
            <div className="fade-in" style={{ marginTop: '8px', padding: '8px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '6px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{selectedCustomer.Name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>{selectedCustomer.Tier}</span>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
          <h3>Giỏ hàng</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{cart.length} sản phẩm</span>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', marginBottom: 'var(--spacing-md)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {cart.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
              <ShoppingCart size={40} style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '0.85rem' }}>Giỏ hàng đang trống</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.SKU} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '2px' }}>{item.Name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.Price?.toLocaleString()}đ</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '6px', padding: '4px' }}>
                  <button onClick={() => updateQuantity(item.SKU, -1)} style={{ border: 'none', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}><Minus size={12}/></button>
                  <span style={{ minWidth: '15px', textAlign: 'center', fontSize: '0.8rem' }}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.SKU, 1)} style={{ border: 'none', background: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}><Plus size={12}/></button>
                </div>
                <button onClick={() => removeFromCart(item.SKU)} style={{ border: 'none', background: 'none', color: 'var(--danger)', cursor: 'pointer' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Tạm tính</span>
            <span>{subtotal.toLocaleString()}đ</span>
          </div>
          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--success)' }}>
              <span>Giảm giá</span>
              <span>-{discount.toLocaleString()}đ</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Thuế (8%)</span>
            <span>{tax.toLocaleString()}đ</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-lg)' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Tổng cộng</h2>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--accent-secondary)' }}>{total.toLocaleString()}đ</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <button 
              className={`btn ${paymentMethod === 'Tiền mặt' ? 'btn-primary' : 'btn-ghost'}`} 
              onClick={() => setPaymentMethod('Tiền mặt')}
              style={{ flexDirection: 'column', padding: '10px', height: 'auto', fontSize: '0.8rem' }}
            >
              <Banknote size={18} />
              Tiền mặt
            </button>
            <button 
              className={`btn ${paymentMethod === 'Thẻ/CK' ? 'btn-primary' : 'btn-ghost'}`} 
              onClick={() => setPaymentMethod('Thẻ/CK')}
              style={{ flexDirection: 'column', padding: '10px', height: 'auto', fontSize: '0.8rem' }}
            >
              <CreditCard size={18} />
              Thẻ/CK
            </button>
          </div>
          <button 
            onClick={handleCheckout}
            className="btn btn-primary" 
            style={{ width: '100%', padding: '16px', borderRadius: '12px', fontSize: '1rem', fontWeight: 600 }}
          >
            Thanh toán
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
