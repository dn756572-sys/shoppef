import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminSidebar from './AdminSidebar';

const AdminLayout = () => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Đóng mobile menu khi chuyển route
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  // Redirect nếu không phải admin
  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      console.warn('🚫 Non-admin user accessing admin layout, redirecting...', {
        hasUser: !!user,
        isAdmin,
        userRole: user?.Role
      });
      navigate('/');
    }
  }, [user, isAdmin, loading, navigate]);

  // Hiển thị loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải trang quản trị...</p>
        </div>
      </div>
    );
  }

  // Kiểm tra quyền admin
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-white rounded-lg shadow-md p-8 max-w-md mx-auto">
            <div className="text-red-500 text-6xl mb-4">🚫</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Truy Cập Bị Từ Chối</h2>
            <p className="text-gray-600 mb-6">
              Bạn không có quyền truy cập trang quản trị. Vui lòng đăng nhập với tài khoản admin.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-orange-500 text-white py-2 px-4 rounded-md hover:bg-orange-600 transition-colors"
              >
                Đăng nhập
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors"
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar for desktop */}
      <div className={`hidden lg:block transition-all duration-300 ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}>
        <AdminSidebar 
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar for mobile */}
      <div className={`lg:hidden fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <AdminSidebar 
          collapsed={false}
          onToggleCollapse={() => setMobileMenuOpen(false)}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="bg-white shadow-sm border-b border-gray-200 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            {/* Left section */}
            <div className="flex items-center space-x-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Desktop toggle sidebar button */}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="hidden lg:block p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Breadcrumb */}
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <span className="font-medium text-gray-900">Admin</span>
                <span>/</span>
                <span className="capitalize">
                  {getPageTitle(location.pathname)}
                </span>
              </div>
            </div>

            {/* Right section */}
            <div className="flex items-center space-x-4">
              {/* User info */}
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.FullName || user?.Email || 'Admin User'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isAdmin ? 'Quản trị viên' : 'Người dùng'}
                  </p>
                </div>
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.FullName?.charAt(0) || user?.Email?.charAt(0) || 'A'}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-auto bg-gray-50">
          <div className="container mx-auto p-4 lg:p-6">
            {/* Page title */}
            <div className="mb-6">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                {getPageTitle(location.pathname)}
              </h1>
              <p className="text-gray-600 mt-2">
                {getPageDescription(location.pathname)}
              </p>
            </div>

            {/* Page content */}
            <div className="min-h-[calc(100vh-200px)]">
              <Outlet />
            </div>

            {/* Footer */}
            <footer className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} FoodApp Admin. All rights reserved.
              </p>
            </footer>
          </div>
        </main>
      </div>

      {/* Mobile menu toggle FAB */}
      {!mobileMenuOpen && (
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-orange-500 text-white rounded-full shadow-lg flex items-center justify-center z-40 hover:bg-orange-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}
    </div>
  );
};

// Helper function to get page title
const getPageTitle = (pathname) => {
  const titles = {
    '/admin/dashboard': 'Tổng quan',
    '/admin/foods': 'Quản lý món ăn',
    '/admin/orders': 'Quản lý đơn hàng',
    '/admin/users': 'Quản lý người dùng',
    '/admin/vouchers': 'Quản lý voucher',
    '/admin/ratings': 'Quản lý đánh giá',
    '/admin/reports': 'Báo cáo & Thống kê'
  };

  for (const [path, title] of Object.entries(titles)) {
    if (pathname.includes(path)) {
      return title;
    }
  }

  return 'Trang quản trị';
};

// Helper function to get page description
const getPageDescription = (pathname) => {
  const descriptions = {
    '/admin/dashboard': 'Tổng quan và thống kê hệ thống',
    '/admin/foods': 'Quản lý menu và món ăn',
    '/admin/orders': 'Theo dõi và xử lý đơn hàng',
    '/admin/users': 'Quản lý người dùng và phân quyền',
    '/admin/vouchers': 'Tạo và quản lý mã giảm giá',
    '/admin/ratings': 'Xem và quản lý đánh giá từ khách hàng',
    '/admin/reports': 'Báo cáo và phân tích dữ liệu'
  };

  for (const [path, description] of Object.entries(descriptions)) {
    if (pathname.includes(path)) {
      return description;
    }
  }

  return 'Trang quản trị hệ thống';
};

export default AdminLayout;