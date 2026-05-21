import React, { useState } from 'react';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Wallet, User, Receipt, ShoppingCart, CheckCircle2, Printer } from 'lucide-react';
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

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const newOrder = {
      customerId: selectedCustomer?.CustomerID || null,
      customerName: selectedCustomer?.Name || null,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod,
      items: cart.map(item => ({
        id: item.SKU,
        name: item.Name,       // ← tên sản phẩm cho in hóa đơn
        quantity: item.quantity,
        price: item.Price
      })),
      timestamp: new Date().toISOString()
    };

    setLastOrder(newOrder);
    addOrder(newOrder);        // gửi lên server
    setCart([]);
    setSelectedCustomer(null);
    setCustomerPhone('');
    setPaymentMethod('Tiền mặt');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 4000);
  };

  const printReceipt = () => {
    if (!lastOrder) return;

    const printWindow = window.open('', '_blank', 'width=420,height=650');
    if (!printWindow) return;

    const itemsList = lastOrder.items.map(item =>
      `<tr>
        <td style="text-align:left;padding:4px 2px">${item.name || item.id}</td>
        <td style="text-align:center;padding:4px 2px">${item.quantity}</td>
        <td style="text-align:right;padding:4px 2px">${item.price.toLocaleString()}đ</td>
        <td style="text-align:right;padding:4px 2px;font-weight:600">${(item.price * item.quantity).toLocaleString()}đ</td>
      </tr>`
    ).join('');

    const now = new Date();
    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Hóa đơn - ${now.getTime()}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Courier New', monospace; font-size: 12px; padding: 16px; max-width: 380px; margin: auto; }
          .header { text-align: center; border-bottom: 2px dashed #000; padding-bottom: 12px; margin-bottom: 12px; }
          .store-name { font-size: 18px; font-weight: bold; margin-bottom: 4px; }
          .meta { margin-bottom: 10px; font-size: 11px; }
          .meta p { margin: 2px 0; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
          thead tr { border-bottom: 1px dashed #000; }
          th { padding: 4px 2px; font-size: 11px; text-align: left; }
          th:nth-child(2) { text-align: center; }
          th:nth-child(3), th:nth-child(4) { text-align: right; }
          .totals { border-top: 1px dashed #000; padding-top: 8px; margin-bottom: 10px; }
          .totals p { display: flex; justify-content: space-between; margin: 3px 0; }
          .grand-total { font-size: 14px; font-weight: bold; border-top: 1px dashed #000; padding-top: 6px; margin-top: 6px; }
          .payment { margin-bottom: 12px; font-size: 11px; }
          .footer { text-align: center; font-size: 10px; border-top: 1px dashed #000; padding-top: 10px; line-height: 1.8; }
          .discount { color: #16a34a; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="store-name">CỬA HÀNG TIỆN LỢI</div>
          <div>123 Đường ABC, Quận 1, TP.HCM</div>
          <div>ĐT: 1900 xxxx | MST: 0312345678</div>
        </div>
        <div class="meta">
          <p><strong>Ngày:</strong> ${now.toLocaleString('vi-VN')}</p>
          ${lastOrder.customerName ? `<p><strong>Khách hàng:</strong> ${lastOrder.customerName}</p>` : '<p><strong>Khách hàng:</strong> Khách lẻ</p>'}
        </div>
        <table>
          <thead>
            <tr><th>Tên sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr>
          </thead>
          <tbody>${itemsList}</tbody>
        </table>
        <div class="totals">
          <p><span>Tạm tính:</span><span>${lastOrder.subtotal.toLocaleString()}đ</span></p>
          ${lastOrder.discount > 0 ? `<p class="discount"><span>Giảm giá:</span><span>-${lastOrder.discount.toLocaleString()}đ</span></p>` : ''}
          <p><span>Thuế (8%):</span><span>${lastOrder.tax.toLocaleString()}đ</span></p>
          <p class="grand-total"><span>TỔNG CỘNG:</span><span>${lastOrder.total.toLocaleString()}đ</span></p>
        </div>
        <div class="payment">
          <p><strong>Hình thức thanh toán:</strong> ${lastOrder.paymentMethod}</p>
        </div>
        <div class="footer">
          <p>*** CẢM ƠN QUÝ KHÁCH! ***</p>
          <p>Hàng đã mua không đổi trả trừ lỗi nhà sản xuất</p>
          <p>Hẹn gặp lại quý khách</p>
        </div>
        <script>window.onload = function() { window.print(); window.close(); }<\/script>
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

  const [showCart, setShowCart] = useState(false);

  return (
    <div className="fade-in pos-layout" style={{ 
      height: 'calc(100vh - 160px)', 
      display: 'grid', 
      gridTemplateColumns: window.innerWidth > 1024 ? '1fr 400px' : '1fr', 
      gap: 'var(--spacing-md)',
      position: 'relative'
    }}>
      {/* Products Selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)', height: '100%', overflow: 'hidden' }}>
        
        <div className="glass-card" style={{ padding: 'var(--spacing-sm)' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Tìm sản phẩm..." 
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
            
            <button 
              className="btn btn-primary mobile-only" 
              onClick={() => setShowCart(true)}
              style={{ position: 'relative' }}
            >
              <ShoppingCart size={20} />
              {cart.length > 0 && (
                <span style={{ 
                  position: 'absolute', top: '-5px', right: '-5px', 
                  backgroundColor: 'var(--danger)', color: 'white', 
                  borderRadius: '50%', width: '18px', height: '18px', 
                  fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' 
                }}>
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
          gap: 'var(--spacing-md)',
          overflowY: 'auto',
          paddingBottom: '20px',
          flex: 1
        }}>
          {filteredProducts.map(product => (
            <div 
              key={product.SKU} 
              className="glass-card" 
              style={{ cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s', opacity: product.Stock <= 0 ? 0.5 : 1, padding: '12px' }}
              onClick={() => product.Stock > 0 && addToCart(product)}
            >
              <div style={{ 
                height: '60px', 
                backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                borderRadius: '8px',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Receipt size={24} style={{ opacity: 0.2 }} />
              </div>
              <h3 style={{ fontSize: '0.8rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.Name}</h3>
              <p style={{ color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.85rem' }}>{product.Price?.toLocaleString()}đ</p>
              <p style={{ fontSize: '0.65rem', color: product.Stock <= product.Threshold ? 'var(--warning)' : 'var(--text-secondary)' }}>
                Tồn: {product.Stock}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Checkout Sidebar / Mobile Modal */}
      <div className={`glass-card pos-sidebar ${showCart ? 'mobile-open' : ''}`} style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        height: '100%', 
        position: window.innerWidth <= 1024 ? 'fixed' : 'relative',
        top: window.innerWidth <= 1024 ? 0 : 'auto',
        right: window.innerWidth <= 1024 ? (showCart ? 0 : '-100%') : 'auto',
        width: window.innerWidth <= 1024 ? '100%' : 'auto',
        zIndex: 200,
        transition: 'right 0.3s ease',
        borderRadius: window.innerWidth <= 1024 ? 0 : '16px'
      }}>
        {/* Mobile Header for Cart */}
        <div className="mobile-only" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)', paddingBottom: 'var(--spacing-sm)', borderBottom: '1px solid var(--border)' }}>
          <h2>Giỏ hàng ({cart.length})</h2>
          <button className="btn-icon" onClick={() => setShowCart(false)}><X /></button>
        </div>

        {showSuccess && (
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            zIndex: 10,
            borderRadius: window.innerWidth <= 1024 ? 0 : '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px'
          }}>
            <CheckCircle2 size={48} color="var(--success)" className="fade-in" />
            <p style={{ fontWeight: 600 }}>Thanh toán thành công!</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-primary" onClick={printReceipt}>
                <Printer size={18} />
                In hóa đơn
              </button>
              <button className="btn btn-ghost" onClick={() => { setShowSuccess(false); setShowCart(false); }}>
                Đóng
              </button>
            </div>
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
          <h3>Danh sách</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{cart.length} món</span>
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
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Tạm tính</span>
            <span>{subtotal.toLocaleString()}đ</span>
          </div>
          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem', color: 'var(--success)' }}>
              <span>Giảm giá</span>
              <span>-{discount.toLocaleString()}đ</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Thuế (8%)</span>
            <span>{tax.toLocaleString()}đ</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-md)' }}>
            <h2 style={{ fontSize: '1.1rem' }}>Tổng</h2>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--accent-secondary)' }}>{total.toLocaleString()}đ</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
            <button
              className={`btn ${paymentMethod === 'Tiền mặt' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setPaymentMethod('Tiền mặt')}
              style={{ flexDirection: 'column', padding: '8px', height: 'auto', fontSize: '0.7rem', gap: '4px' }}
            >
              <Banknote size={16} />
              Tiền mặt
            </button>
            <button
              className={`btn ${paymentMethod === 'Thẻ/CK' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setPaymentMethod('Thẻ/CK')}
              style={{ flexDirection: 'column', padding: '8px', height: 'auto', fontSize: '0.7rem', gap: '4px' }}
            >
              <CreditCard size={16} />
              Thẻ/CK
            </button>
            <button
              className={`btn ${paymentMethod === 'Ví điện tử' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setPaymentMethod('Ví điện tử')}
              style={{ flexDirection: 'column', padding: '8px', height: 'auto', fontSize: '0.7rem', gap: '4px' }}
            >
              <Wallet size={16} />
              Ví
            </button>
          </div>
          <button 
            onClick={handleCheckout}
            className="btn btn-primary" 
            style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 600 }}
          >
            Xác nhận thanh toán
          </button>
        </div>
      </div>
      
      <style>{`
        @media (max-width: 1024px) {
          .pos-layout { grid-template-columns: 1fr !important; }
          .pos-sidebar {
            position: fixed !important;
            top: 0 !important;
            right: -100% !important;
            width: 100% !important;
            height: 100% !important;
            z-index: 1000 !important;
            background: var(--bg-primary) !important;
            transition: right 0.3s ease !important;
          }
          .pos-sidebar.mobile-open {
            right: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default POS;
