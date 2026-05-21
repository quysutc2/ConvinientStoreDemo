import React, { useState, useRef } from 'react';
import { Search, Plus, Filter, MoreVertical, Edit2, Trash2, ArrowDownCircle, X, ChevronRight, CheckCircle2, AlertCircle, Download, Upload, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useStore } from '../context/StoreContext';

const Inventory = () => {
  const { products, currentRole, categories, suppliers, fetchData, user } = useStore();
  const fileInputRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  
  // Modal States
  const [showPO, setShowPO] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [importing, setImporting] = useState(false);
  
  // PO States
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [poItems, setPoItems] = useState([{ sku: '', quantity: 1, unitPrice: 0 }]);
  const [poSuccess, setPoSuccess] = useState(false);
  const [poPaymentStatus, setPoPaymentStatus] = useState('Paid');

  // Product Form States
  const [productForm, setProductForm] = useState({
    sku: '', name: '', categoryId: '', price: '', stock: 0, threshold: 10
  });

  const getStatusColor = (product) => {
    if (product.Stock <= 0) return 'var(--danger)';
    if (product.Stock <= product.Threshold) return 'var(--warning)';
    return 'var(--success)';
  };

  const getStatusText = (product) => {
    if (product.Stock <= 0) return 'Hết hàng';
    if (product.Stock <= product.Threshold) return 'Sắp hết';
    return 'Còn hàng';
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.Name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.SKU?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.CategoryID?.toString() === selectedCategory;
    const matchesLowStock = !showLowStockOnly || (p.Stock <= p.Threshold);
    return matchesSearch && matchesCategory && matchesLowStock;
  });

  // --- Excel Handlers ---
  const handleExportExcel = () => {
    const dataToExport = filteredProducts.map(p => ({
      'Mã SKU': p.SKU,
      'Tên sản phẩm': p.Name,
      'Danh mục': p.CategoryName,
      'CategoryID': p.CategoryID,
      'Số lượng tồn': p.Stock,
      'Đơn giá bán': p.Price,
      'Ngưỡng cảnh báo': p.Threshold
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, `Kho_Hang_${new Date().toLocaleDateString('vi-VN')}.xlsx`);
  };

  const downloadTemplate = () => {
    const templateData = [
      { 'SKU': 'SKU-NEW-001', 'Name': 'Sản phẩm mới mẫu', 'CategoryID': 1, 'Price': 50000, 'Stock': 100, 'Threshold': 10 },
      ...products.slice(0, 3).map(p => ({
        'SKU': p.SKU,
        'Name': p.Name,
        'CategoryID': p.CategoryID,
        'Price': p.Price,
        'Stock': p.Stock,
        'Threshold': p.Threshold
      }))
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
    XLSX.writeFile(workbook, 'Mau_Nhap_Kho.xlsx');
  };

  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImporting(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Map column names to DB fields if needed
        const formattedData = data.map(item => ({
          SKU: item.SKU || item['Mã SKU'],
          Name: item.Name || item['Tên sản phẩm'],
          CategoryID: item.CategoryID || item['Mã danh mục'] || 1,
          Price: item.Price || item['Giá bán'] || item['Đơn giá bán'],
          Stock: item.Stock || item['Số lượng'] || item['Số lượng tồn'] || 0,
          Threshold: item.Threshold || item['Ngưỡng'] || item['Ngưỡng cảnh báo'] || 10
        }));

        const response = await fetch('http://localhost:5000/api/products/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products: formattedData })
        });

        if (response.ok) {
          alert('Nhập dữ liệu thành công!');
          fetchData();
        } else {
          alert('Có lỗi xảy ra khi nhập dữ liệu.');
        }
      } catch (err) {
        console.error(err);
        alert('File không đúng định dạng.');
      } finally {
        setImporting(false);
        e.target.value = ''; // Reset input
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const url = editingProduct ? `http://localhost:5000/api/products/${editingProduct.SKU}` : 'http://localhost:5000/api/products';
      const method = editingProduct ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productForm)
      });
      
      if (response.ok) {
        setShowProductModal(false);
        setEditingProduct(null);
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteProduct = async (sku) => {
    if (!window.confirm('Bạn có chắc chắn muốn ngừng kinh doanh sản phẩm này?')) return;
    try {
      const response = await fetch(`http://localhost:5000/api/products/${sku}`, { method: 'DELETE' });
      if (response.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const handleSubmitPO = async () => {
    if (!selectedSupplier || poItems.some(i => !i.sku)) return;
    try {
      const response = await fetch('http://localhost:5000/api/purchase-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierId: selectedSupplier,
          employeeId: user.id,
          items: poItems,
          status: poPaymentStatus
        })
      });
      if (response.ok) {
        setPoSuccess(true);
        setTimeout(() => {
          setShowPO(false);
          setPoSuccess(false);
          setPoItems([{ sku: '', quantity: 1, unitPrice: 0 }]);
          fetchData();
        }, 2000);
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="fade-in">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        accept=".xlsx, .xls"
        onChange={handleImportExcel}
      />

      {/* Header Section */}
      <div className="grid-mobile-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1>Quản lý kho hàng</h1>
          <p>Theo dõi tồn kho, nhập hàng và quản lý danh mục sản phẩm.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" onClick={downloadTemplate} title="Tải file mẫu">
              <Download size={18} />
              Mẫu
            </button>
            <button className="btn btn-ghost" onClick={() => fileInputRef.current.click()} disabled={importing}>
              <Upload size={18} />
              {importing ? 'Đang nhập...' : 'Nhập Excel'}
            </button>
            <button className="btn btn-ghost" onClick={handleExportExcel}>
              <FileSpreadsheet size={18} />
              Xuất Excel
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(currentRole === 'manager' || currentRole === 'stocker') && (
              <button className="btn btn-ghost" onClick={() => setShowPO(true)} style={{ border: '1px solid var(--accent-primary)', color: 'var(--accent-secondary)' }}>
                <ArrowDownCircle size={20} />
                Nhập hàng NCC
              </button>
            )}
            {(currentRole === 'manager' || currentRole === 'admin') && (
              <button className="btn btn-primary" onClick={() => {
                setEditingProduct(null);
                setProductForm({ sku: '', name: '', categoryId: '', price: '', stock: 0, threshold: 10 });
                setShowProductModal(true);
              }}>
                <Plus size={20} />
                Thêm sản phẩm
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ 
          padding: 'var(--spacing-md)', 
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          gap: 'var(--spacing-md)',
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
            <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Tìm kiếm sản phẩm, SKU..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 10px 10px 40px',
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
            
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                padding: '10px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                color: 'var(--text-primary)',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all" style={{ backgroundColor: 'var(--bg-secondary)' }}>Tất cả danh mục</option>
              {categories.map(cat => (
                <option key={cat.CategoryID} value={cat.CategoryID} style={{ backgroundColor: 'var(--bg-secondary)' }}>{cat.Name}</option>
              ))}
            </select>
          </div>
          <button 
            className="btn btn-ghost" 
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            style={{ 
              backgroundColor: showLowStockOnly ? 'rgba(245, 158, 11, 0.1)' : 'transparent',
              color: showLowStockOnly ? 'var(--warning)' : 'var(--text-secondary)'
            }}
          >
            <Filter size={18} />
            {showLowStockOnly ? 'Đang lọc sắp hết' : 'Lọc sắp hết'}
          </button>
        </div>

        {/* Table Content */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>MÃ SKU</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TÊN SẢN PHẨM</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>DANH MỤC</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>GIÁ BÁN</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TỒN KHO</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>TRẠNG THÁI</th>
                <th style={{ padding: '16px', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.SKU} style={{ borderBottom: '1px solid var(--border)', transition: 'background-color 0.2s' }} className="table-row-hover">
                  <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>{product.SKU}</td>
                  <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 500 }}>{product.Name}</td>
                  <td style={{ padding: '16px', fontSize: '0.9rem' }}>
                    <span style={{ 
                      padding: '4px 10px', 
                      borderRadius: '20px', 
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      fontSize: '0.8rem',
                      border: '1px solid var(--border)'
                    }}>
                      {product.CategoryName || 'Khác'}
                    </span>
                  </td>
                  <td style={{ padding: '16px', fontSize: '0.9rem' }}>{Math.floor(product.Price).toLocaleString()}đ</td>
                  <td style={{ padding: '16px', fontSize: '0.9rem', fontWeight: 600 }}>{product.Stock}</td>
                  <td style={{ padding: '16px', fontSize: '0.85rem' }}>
                    <div style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: '8px',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      backgroundColor: `${getStatusColor(product)}15`,
                      color: getStatusColor(product),
                      border: `1px solid ${getStatusColor(product)}30`
                    }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: getStatusColor(product) }}></div>
                      {getStatusText(product)}
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    {(currentRole === 'manager' || currentRole === 'admin') && (
                      <div style={{ display: 'flex', gap: '12px' }}>
                        <button 
                          onClick={() => {
                            setEditingProduct(product);
                            setProductForm({ 
                              sku: product.SKU, name: product.Name, categoryId: product.CategoryID, 
                              price: product.Price, stock: product.Stock, threshold: product.Threshold 
                            });
                            setShowProductModal(true);
                          }}
                          className="btn-icon" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product.SKU)}
                          className="btn-icon" style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Nhập hàng NCC */}
      {showPO && (
        <div className="modal-overlay" style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
            {poSuccess ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <CheckCircle2 size={64} className="fade-in" color="var(--success)" style={{ marginBottom: '16px' }} />
                <h2>Nhập hàng thành công!</h2>
                <p>Số lượng tồn kho đang được cập nhật...</p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h2>Lập phiếu nhập hàng</h2>
                  <button onClick={() => setShowPO(false)} className="btn-icon"><X /></button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Nhà cung cấp</label>
                    <select 
                      value={selectedSupplier}
                      onChange={(e) => setSelectedSupplier(e.target.value)}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                    >
                      <option value="">Chọn nhà cung cấp...</option>
                      {suppliers.map(s => <option key={s.SupplierID} value={s.SupplierID}>{s.Name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>Trạng thái thanh toán</label>
                    <select 
                      value={poPaymentStatus}
                      onChange={(e) => setPoPaymentStatus(e.target.value)}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                    >
                      <option value="Paid" style={{ color: 'black' }}>Đã thanh toán</option>
                      <option value="Pending" style={{ color: 'black' }}>Ghi nợ (Chưa thanh toán)</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3>Sản phẩm nhập</h3>
                    <button className="btn btn-ghost" onClick={() => setPoItems([...poItems, { sku: '', quantity: 1, unitPrice: 0 }])}>
                      <Plus size={16} /> Thêm dòng
                    </button>
                  </div>
                  
                  {poItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 50px', gap: '12px', marginBottom: '12px' }}>
                      <select 
                        value={item.sku}
                        onChange={(e) => {
                          const newItems = [...poItems];
                          newItems[idx].sku = e.target.value;
                          setPoItems(newItems);
                        }}
                        style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                      >
                        <option value="">Chọn sản phẩm...</option>
                        {products.map(p => <option key={p.SKU} value={p.SKU}>{p.Name}</option>)}
                      </select>
                      <input 
                        type="number" placeholder="Số lượng" 
                        value={item.quantity === 0 && item.quantity.toString() !== '0' ? '' : item.quantity}
                        onChange={(e) => {
                          const newItems = [...poItems];
                          const val = e.target.value;
                          newItems[idx].quantity = val === '' ? '' : parseInt(val) || 0;
                          setPoItems(newItems);
                        }}
                        style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                      />
                      <input 
                        type="number" placeholder="Giá nhập" 
                        value={item.unitPrice === 0 && item.unitPrice.toString() !== '0' ? '' : item.unitPrice}
                        onChange={(e) => {
                          const newItems = [...poItems];
                          const val = e.target.value;
                          newItems[idx].unitPrice = val === '' ? '' : parseFloat(val) || 0;
                          setPoItems(newItems);
                        }}
                        style={{ padding: '10px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                      />
                      <button className="btn-icon" onClick={() => setPoItems(poItems.filter((_, i) => i !== idx))}><Trash2 size={18} color="var(--danger)" /></button>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: 0, opacity: 0.6, fontSize: '0.8rem' }}>Tổng giá trị nhập</p>
                    <h2 style={{ color: 'var(--accent-secondary)' }}>
                      {poItems.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0).toLocaleString()}đ
                    </h2>
                  </div>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn btn-ghost" onClick={() => setShowPO(false)}>Hủy bỏ</button>
                    <button className="btn btn-primary" onClick={handleSubmitPO}>Xác nhận Nhập kho</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal: Thêm/Sửa sản phẩm */}
      {showProductModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2>{editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}</h2>
              <button onClick={() => setShowProductModal(false)} className="btn-icon"><X /></button>
            </div>

            <form onSubmit={handleCreateProduct}>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Mã SKU</label>
                  <input 
                    type="text" required disabled={!!editingProduct}
                    value={productForm.sku}
                    onChange={(e) => setProductForm({...productForm, sku: e.target.value})}
                    placeholder="VD: SUA-VNM-180"
                    style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white', opacity: editingProduct ? 0.5 : 1 }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Tên sản phẩm</label>
                  <input 
                    type="text" required
                    value={productForm.name}
                    onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                    style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Danh mục</label>
                    <select 
                      required
                      value={productForm.categoryId}
                      onChange={(e) => setProductForm({...productForm, categoryId: e.target.value})}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                    >
                      <option value="">Chọn...</option>
                      {categories.map(c => <option key={c.CategoryID} value={c.CategoryID}>{c.Name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Giá bán</label>
                    <input 
                      type="number" required
                      value={productForm.price}
                      onChange={(e) => setProductForm({...productForm, price: e.target.value === '' ? '' : parseFloat(e.target.value) || 0})}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Tồn ban đầu</label>
                    <input 
                      type="number" disabled={!!editingProduct}
                      value={productForm.stock}
                      onChange={(e) => setProductForm({...productForm, stock: e.target.value === '' ? '' : parseInt(e.target.value) || 0})}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white', opacity: editingProduct ? 0.5 : 1 }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem' }}>Ngưỡng cảnh báo</label>
                    <input 
                      type="number" required
                      value={productForm.threshold}
                      onChange={(e) => setProductForm({...productForm, threshold: e.target.value === '' ? '' : parseInt(e.target.value) || 0})}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)', color: 'white' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowProductModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingProduct ? 'Cập nhật' : 'Tạo sản phẩm'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .table-row-hover:hover {
          background-color: rgba(255, 255, 255, 0.02);
        }
        .modal-overlay {
          animation: fadeIn 0.2s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Inventory;
