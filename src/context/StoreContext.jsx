import React, { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

export const useStore = () => useContext(StoreContext);

export const StoreProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [currentRole, setCurrentRole] = useState(user?.role || 'cashier');
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (token) {
      fetchData();
      fetchDashboardData('month');
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchDashboardData = async (range = 'month') => {
    try {
      const [statsRes, trendRes, activityRes] = await Promise.all([
        fetch(`${API_URL}/analytics/summary?range=${range}`),
        fetch(`${API_URL}/analytics/revenue-trend?range=${range}`),
        fetch(`${API_URL}/analytics/recent-activity`)
      ]);
      
      const stats = await statsRes.json();
      const trend = await trendRes.json();
      const activity = await activityRes.json();
      
      setDashboardStats(stats);
      setRevenueTrend(trend);
      setRecentActivity(activity);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  const fetchData = async () => {
    try {
      const endpoints = ['products', 'customers', 'categories', 'suppliers', 'promotions', 'shifts', 'employees', 'orders'];
      const responses = await Promise.all(
        endpoints.map(e => fetch(`${API_URL}/${e}`))
      );

      const [p, c, cat, sup, prom, sh, emp, ord] = await Promise.all(
        responses.map(res => res.json())
      );

      setProducts(p);
      setCustomers(c);
      setCategories(cat);
      setSuppliers(sup);
      setPromotions(prom);
      setShifts(sh);
      setEmployees(emp);
      setOrders(ord);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setCurrentRole(userData.role);
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    fetchDashboardData('month');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const addOrder = async (order) => {
    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'employee-id': user?.id?.toString() || ''
        },
        body: JSON.stringify(order)
      });

      if (response.ok) {
        setOrders(prev => [order, ...prev]);
        fetchData();
      }
    } catch (err) {
      console.error('Error adding order:', err);
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employeeId: user.id,
          oldPassword,
          newPassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Có lỗi xảy ra');
      }
      return data;
    } catch (err) {
      throw err;
    }
  };

  return (
    <StoreContext.Provider value={{
      products,
      customers,
      categories,
      suppliers,
      promotions,
      shifts,
      orders, 
      dashboardStats,
      revenueTrend,
      recentActivity,
      currentRole, 
      setCurrentRole, 
      addOrder, 
      user,
      token,
      login,
      logout,
      loading,
      fetchData,
      fetchDashboardData,
      changePassword,
      employees,
      setEmployees
    }}>
      {children}
    </StoreContext.Provider>
  );
};
