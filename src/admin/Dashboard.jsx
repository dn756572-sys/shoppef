import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminEndpoints, apiCall } from '../utils/api';
import { formatCurrency, formatNumber } from '../utils/formatCurrency';

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [weeklyRevenue, setWeeklyRevenue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('📊 Fetching admin dashboard data...');
      
      // 🔥 SỬA QUAN TRỌNG: Sử dụng đúng cách truyền tham số cho apiCall
      const [statsResult, ordersResult] = await Promise.all([
        apiCall(adminEndpoints.getDashboard),
        apiCall(adminEndpoints.getOrders, { page: 1, limit: 5 }) // 🔥 Sửa: truyền data object thay vì query string
      ]);

      console.log('📈 Dashboard stats result:', statsResult);
      console.log('📦 Recent orders result:', ordersResult);

      if (statsResult.success) {
        const statsData = statsResult.data || {};
        setStats({
          totalUsers: statsData.totalUsers || 0,
          totalCustomers: statsData.totalCustomers || 0,
          totalFoods: statsData.totalFoods || 0,
          totalOrders: statsData.totalOrders || 0,
          totalRevenue: statsData.totalRevenue || 0,
          pendingOrders: statsData.pendingOrders || 0,
          completedOrders: statsData.completedOrders || 0,
          totalRatings: statsData.totalRatings || 0
        });
        
        // Set weekly revenue data
        if (statsData.weeklyRevenue) {
          setWeeklyRevenue(statsData.weeklyRevenue);
        }
        
        // Set recent orders from dashboard if available
        if (statsData.recentOrders) {
          setRecentOrders(statsData.recentOrders);
        }
      } else {
        setError(statsResult.message || 'Lỗi khi tải thống kê');
        setDefaultStats();
      }

      // If recent orders not set from dashboard, try from orders endpoint
      if (!recentOrders.length && ordersResult.success) {
        const ordersData = ordersResult.data?.orders || ordersResult.data || [];
        setRecentOrders(Array.isArray(ordersData) ? ordersData.slice(0, 5) : []);
      }
    } catch (error) {
      console.error('💥 Error fetching dashboard data:', error);
      setError('Có lỗi xảy ra khi tải dữ liệu dashboard');
      setDefaultStats();
    } finally {
      setLoading(false);
    }
  };

  const setDefaultStats = () => {
    setStats({
      totalUsers: 0,
      totalCustomers: 0,
      totalFoods: 0,
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      completedOrders: 0,
      totalRatings: 0
    });
    setRecentOrders([]);
    setWeeklyRevenue([]);
  };

  const StatCard = ({ title, value, icon, color, link, subtitle }) => (
    <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${color} hover:shadow-lg transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {loading ? '...' : value}
          </p>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className="text-3xl opacity-80">
          {icon}
        </div>
      </div>
      {link && (
        <Link to={link} className="inline-block mt-3 text-sm text-blue-600 hover:text-blue-800 font-medium">
          Xem chi tiết →
        </Link>
      )}
    </div>
  );

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'shipping': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'confirmed': return 'bg-indigo-100 text-indigo-800';
      case 'preparing': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'Đã giao hàng';
      case 'shipping': return 'Đang giao hàng';
      case 'pending': return 'Chờ xử lý';
      case 'cancelled': return 'Đã hủy';
      case 'confirmed': return 'Đã xác nhận';
      case 'preparing': return 'Đang chuẩn bị';
      default: return status || 'Không xác định';
    }
  };

  const LoadingSkeleton = () => (
    <div className="p-6">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-32"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-200 rounded-lg h-96"></div>
          <div className="bg-gray-200 rounded-lg h-96"></div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tổng quan hệ thống</h1>
            <p className="text-gray-600 mt-2">Thống kê và phân tích dữ liệu thời gian thực</p>
          </div>
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Làm mới
          </button>
        </div>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Tổng người dùng"
          value={formatNumber(stats.totalUsers || 0)}
          subtitle={`${stats.totalCustomers || 0} khách hàng`}
          icon="👥"
          color="border-l-blue-500"
          link="/admin/users"
        />
        <StatCard
          title="Tổng món ăn"
          value={formatNumber(stats.totalFoods || 0)}
          icon="🍽️"
          color="border-l-green-500"
          link="/admin/foods"
        />
        <StatCard
          title="Tổng đơn hàng"
          value={formatNumber(stats.totalOrders || 0)}
          subtitle={`${stats.pendingOrders || 0} đang chờ`}
          icon="📦"
          color="border-l-orange-500"
          link="/admin/orders"
        />
        <StatCard
          title="Doanh thu tổng"
          value={formatCurrency(stats.totalRevenue || 0)}
          subtitle={`${stats.completedOrders || 0} đơn hoàn thành`}
          icon="💰"
          color="border-l-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Đơn hàng gần đây</h2>
            <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {recentOrders.length} đơn hàng
            </span>
          </div>
          <div className="p-6">
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map(order => (
                  <div key={order.OrderID} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-semibold text-gray-900">#{order.OrderID}</p>
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${getStatusColor(order.Status)}`}>
                          {getStatusText(order.Status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{order.FullName || order.Email}</p>
                      <p className="text-sm text-gray-500">
                        {order.CreatedAt ? new Date(order.CreatedAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(order.TotalAmount || 0)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {order.ItemCount || order.TotalItems || 0} món
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p className="text-gray-500">Không có đơn hàng nào gần đây</p>
              </div>
            )}
            <div className="mt-4 text-center">
              <Link to="/admin/orders" className="text-orange-500 hover:text-orange-600 font-semibold inline-flex items-center gap-1">
                Xem tất cả đơn hàng
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions & System Info */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Thao tác nhanh</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <Link
                  to="/admin/foods/new"
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-orange-500 hover:bg-orange-50 transition-colors group"
                >
                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">➕</div>
                  <p className="font-semibold text-gray-900">Thêm món ăn</p>
                  <p className="text-xs text-gray-500 mt-1">Món ăn mới</p>
                </Link>
                <Link
                  to="/admin/vouchers"
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-green-500 hover:bg-green-50 transition-colors group"
                >
                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">🎫</div>
                  <p className="font-semibold text-gray-900">Quản lý voucher</p>
                  <p className="text-xs text-gray-500 mt-1">Khuyến mãi</p>
                </Link>
                <Link
                  to="/admin/reports"
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-blue-500 hover:bg-blue-50 transition-colors group"
                >
                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">📊</div>
                  <p className="font-semibold text-gray-900">Xem báo cáo</p>
                  <p className="text-xs text-gray-500 mt-1">Phân tích</p>
                </Link>
                <Link
                  to="/admin/users"
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-purple-500 hover:bg-purple-50 transition-colors group"
                >
                  <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">👥</div>
                  <p className="font-semibold text-gray-900">Người dùng</p>
                  <p className="text-xs text-gray-500 mt-1">Quản lý</p>
                </Link>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Trạng thái hệ thống</h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Tổng đánh giá</span>
                  <span className="font-semibold text-gray-900">{formatNumber(stats.totalRatings || 0)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Đơn hàng thành công</span>
                  <span className="font-semibold text-green-600">{formatNumber(stats.completedOrders || 0)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Đơn hàng đang chờ</span>
                  <span className="font-semibold text-yellow-600">{formatNumber(stats.pendingOrders || 0)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Tỷ lệ hoàn thành</span>
                  <span className="font-semibold text-blue-600">
                    {stats.totalOrders ? `${Math.round(((stats.completedOrders || 0) / stats.totalOrders) * 100)}%` : '0%'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;