import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = ({ collapsed = false, onToggleCollapse }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [activeSubmenu, setActiveSubmenu] = useState(null);

  // Đóng submenu khi chuyển route
  useEffect(() => {
    setActiveSubmenu(null);
  }, [location]);

  // Kiểm tra quyền admin
  if (!isAdmin) {
    return (
      <div className="bg-gray-800 text-white w-64 min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <div className="text-red-400 text-4xl mb-4">🚫</div>
          <h3 className="text-lg font-bold mb-2">Truy Cập Bị Từ Chối</h3>
          <p className="text-gray-300 text-sm mb-4">Bạn không có quyền truy cập trang quản trị</p>
          <button
            onClick={() => navigate('/')}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded text-sm transition-colors"
          >
            Về Trang Chủ
          </button>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      path: '/admin/dashboard',
      label: 'Tổng quan',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      exact: true
    },
    {
      path: '/admin/foods',
      label: 'Quản lý món ăn',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
        </svg>
      )
    },
    {
      path: '/admin/orders',
      label: 'Quản lý đơn hàng',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
      badge: 'new'
    },
    {
      path: '/admin/users',
      label: 'Quản lý người dùng',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      )
    },
    {
      path: '/admin/vouchers',
      label: 'Quản lý voucher',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
      )
    },
    {
      path: '/admin/ratings',
      label: 'Quản lý đánh giá',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      )
    },
    {
      path: '/admin/reports',
      label: 'Báo cáo & Thống kê',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    }
  ];

  const quickActions = [
    {
      label: 'Thêm món ăn',
      path: '/admin/foods?action=create',
      icon: '➕'
    },
    {
      label: 'Tạo voucher',
      path: '/admin/vouchers?action=create',
      icon: '🎫'
    },
    {
      label: 'Xem báo cáo',
      path: '/admin/reports',
      icon: '📊'
    }
  ];

  const toggleSubmenu = (menuKey) => {
    setActiveSubmenu(activeSubmenu === menuKey ? null : menuKey);
  };

  const isActivePath = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleQuickAction = (path) => {
    navigate(path);
    if (onToggleCollapse) {
      onToggleCollapse();
    }
  };

  return (
    <div className={`bg-gray-800 text-white flex flex-col transition-all duration-300 ${
      collapsed ? 'w-20' : 'w-64'
    } min-h-screen`}>
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-700">
        <Link 
          to="/admin/dashboard" 
          className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="font-bold text-white">F</span>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-xl font-bold">FoodApp</span>
              <span className="text-xs text-gray-400">Admin Panel</span>
            </div>
          )}
        </Link>
      </div>

      {/* Quick Actions - Only show when not collapsed */}
      {!collapsed && (
        <div className="p-4 border-b border-gray-700">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Thao tác nhanh
          </h3>
          <div className="space-y-2">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action.path)}
                className="w-full flex items-center space-x-2 p-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition-colors group"
              >
                <span className="text-lg">{action.icon}</span>
                <span className="text-left flex-1">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const isActive = isActivePath(item.path, item.exact);
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg transition-colors group relative ${
                    isActive
                      ? 'bg-orange-500 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                  title={collapsed ? item.label : ''}
                >
                  <div className="flex items-center space-x-3">
                    {item.icon}
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  
                  {/* Badge */}
                  {item.badge && !collapsed && (
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      {item.badge}
                    </span>
                  )}
                  
                  {/* Tooltip for collapsed state */}
                  {collapsed && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 whitespace-nowrap">
                      {item.label}
                      {item.badge && (
                        <span className="ml-1 bg-red-500 text-white text-xs px-1 rounded">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info & Actions */}
      <div className="p-4 border-t border-gray-700">
        {/* User Profile */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="font-semibold text-white">
              {user?.FullName?.charAt(0) || user?.Email?.charAt(0) || 'A'}
            </span>
          </div>
          
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.FullName || user?.Email || 'Admin User'}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {isAdmin ? 'Quản trị viên' : 'Người dùng'}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className={`space-y-2 ${collapsed ? 'flex flex-col items-center' : ''}`}>
          {/* Profile Link */}
          <Link
            to="/profile"
            className={`flex items-center space-x-2 text-gray-300 hover:text-white transition-colors group ${
              collapsed ? 'justify-center p-2' : 'p-2'
            }`}
            title={collapsed ? 'Hồ sơ' : ''}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {!collapsed && <span className="text-sm">Hồ sơ</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                Hồ sơ
              </div>
            )}
          </Link>

          {/* Settings Link */}
          <Link
            to="/admin/settings"
            className={`flex items-center space-x-2 text-gray-300 hover:text-white transition-colors group ${
              collapsed ? 'justify-center p-2' : 'p-2'
            }`}
            title={collapsed ? 'Cài đặt' : ''}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {!collapsed && <span className="text-sm">Cài đặt</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                Cài đặt
              </div>
            )}
          </Link>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className={`flex items-center space-x-2 text-gray-300 hover:text-white transition-colors group w-full ${
              collapsed ? 'justify-center p-2' : 'p-2'
            }`}
            title={collapsed ? 'Đăng xuất' : ''}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {!collapsed && <span className="text-sm">Đăng xuất</span>}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-sm rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                Đăng xuất
              </div>
            )}
          </button>
        </div>

        {/* Collapse Toggle Button - Only show when not in mobile */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="w-full mt-4 p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md transition-colors flex items-center justify-center"
            title={collapsed ? 'Mở rộng' : 'Thu gọn'}
          >
            <svg
              className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
            {!collapsed && <span className="ml-2 text-sm">Thu gọn</span>}
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminSidebar;