import React, { useState } from 'react';
import {
  TrendingUp,
  Users,
  Package,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  Calendar,
  Download
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import * as XLSX from 'xlsx';
import { useStore } from '../context/StoreContext';

const Dashboard = () => {
  const { dashboardStats, revenueTrend, recentActivity, user, fetchDashboardData } = useStore();
  const [range, setRange] = useState('month');

  const handleRangeChange = (newRange) => {
    setRange(newRange);
    fetchDashboardData(newRange);
  };

  const stats = [
    {
      label: 'Tổng doanh thu',
      value: dashboardStats ? (dashboardStats.totalRevenue?.toLocaleString() + 'đ') : '0đ',
      icon: DollarSign,
      trend: '+12.5%',
      isUp: true
    },
    {
      label: 'Khách hàng',
      value: dashboardStats?.totalCustomers || 0,
      icon: Users,
      trend: '+5.2%',
      isUp: true
    },
    {
      label: 'Đơn hàng',
      value: dashboardStats?.totalOrders || 0,
      icon: TrendingUp,
      trend: '-2.4%',
      isUp: false
    },
    {
      label: 'Tồn kho thấp',
      value: dashboardStats?.lowStockCount || 0,
      icon: Package,
      trend: 'Cần chú ý',
      isUp: false,
      color: (dashboardStats?.lowStockCount || 0) > 0 ? 'var(--warning)' : 'var(--success)'
    },
  ];

  const handleExport = () => {
    const exportData = [
      { 'Báo cáo': 'Tổng doanh thu', 'Giá trị': dashboardStats?.totalRevenue || 0 },
      { 'Báo cáo': 'Tổng đơn hàng', 'Giá trị': dashboardStats?.totalOrders || 0 },
      { 'Báo cáo': 'Tổng khách hàng', 'Giá trị': dashboardStats?.totalCustomers || 0 },
      { 'Báo cáo': 'Sản phẩm tồn kho thấp', 'Giá trị': dashboardStats?.lowStockCount || 0 },
    ];

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Báo cáo');
    XLSX.writeFile(workbook, `BaoCao_Dashboard_${new Date().toLocaleDateString('vi-VN')}.xlsx`);
  };

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Calendar size={18} style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)', zIndex: 1 }} />
            <select
              value={range}
              onChange={(e) => handleRangeChange(e.target.value)}
              style={{
                padding: '10px 16px 10px 40px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                color: 'var(--text-primary)',
                outline: 'none',
                cursor: 'pointer',
                appearance: 'none',
                minWidth: '140px'
              }}
            >
              <option value="month" style={{ backgroundColor: 'var(--bg-secondary)' }}>Tháng này</option>
              <option value="quarter" style={{ backgroundColor: 'var(--bg-secondary)' }}>Quý này</option>
              <option value="year" style={{ backgroundColor: 'var(--bg-secondary)' }}>Năm nay</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleExport}>
            <Download size={18} />
            Xuất báo cáo
          </button>
        </div>
      </div>

      <div className="grid-responsive" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: 'var(--spacing-md)',
        marginBottom: 'var(--spacing-lg)'
      }}>
        {stats.map((stat, idx) => (
          <div key={idx} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{
                padding: '10px',
                borderRadius: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: stat.color || 'var(--accent-primary)'
              }}>
                <stat.icon size={22} />
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.875rem',
                color: stat.isUp ? 'var(--success)' : (stat.color || 'var(--danger)')
              }}>
                {stat.trend}
                {stat.isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              </div>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', marginBottom: '4px' }}>{stat.label}</p>
              <h2 style={{ margin: 0, fontSize: '1.75rem' }}>{stat.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-mobile-1" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--spacing-md)' }}>
        <div className="glass-card" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Xu hướng doanh thu</h3>
          <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="var(--text-secondary)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => {
                    const date = new Date(val);
                    return range === 'month'
                      ? date.getDate()
                      : (date.getMonth() + 1) + '/' + date.getFullYear().toString().slice(-2);
                  }}
                />
                <YAxis
                  stroke="var(--text-secondary)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--accent-secondary)' }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--accent-primary)"
                  fillOpacity={1}
                  fill="url(#colorValue)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Hoạt động gần đây</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {!recentActivity || recentActivity.length === 0 ? (
              <p style={{ textAlign: 'center', opacity: 0.5, marginTop: '40px' }}>Chưa có giao dịch mới</p>
            ) : (
              recentActivity.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--bg-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <ShoppingCart size={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '2px' }}>{item.details}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {new Date(item.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--success)' }}>
                    +{(item.amount / 1000).toFixed(0)}k
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
