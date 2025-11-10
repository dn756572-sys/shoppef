import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { unreadCount } = useNotification();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-orange-500 rounded-full"></div>
            <span className="text-xl font-bold text-gray-800">FoodApp</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-orange-500 transition-colors">
              Trang chủ
            </Link>
            <Link to="/menu" className="text-gray-600 hover:text-orange-500 transition-colors">
              Thực đơn
            </Link>
            {user && (
              <Link to="/cart" className="text-gray-600 hover:text-orange-500 transition-colors">
                Giỏ hàng
              </Link>
            )}
          </div>

          {/* User Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                {/* Notification Bell */}
                <NotificationBell />
                
                {/* 🔥 THÊM: Debug info để kiểm tra */}
                <div className="text-xs text-gray-500 hidden">
                  Role: {user.Role} | isAdmin: {isAdmin ? 'true' : 'false'}
                </div>
                
                {/* 🔥 SỬA: Sử dụng isAdmin thay vì user.Role */}
                {isAdmin && (
                  <Link 
                    to="/admin" 
                    className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    Quản trị
                  </Link>
                )}
                <Link 
                  to="/profile" 
                  className="text-gray-600 hover:text-orange-500 transition-colors"
                >
                  Xin chào, {user.FullName}
                </Link>
                <button 
                  onClick={handleLogout}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-gray-600 hover:text-orange-500 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link 
                  to="/register" 
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button 
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link to="/" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                Trang chủ
              </Link>
              <Link to="/menu" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                Thực đơn
              </Link>
              {user && (
                <>
                  <Link to="/cart" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                    Giỏ hàng
                  </Link>
                  <Link to="/profile" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                    Hồ sơ
                  </Link>
                  {/* 🔥 SỬA: Sử dụng isAdmin thay vì user.Role */}
                  {isAdmin && (
                    <Link to="/admin" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                      Quản trị
                    </Link>
                  )}
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-left text-gray-600 hover:text-orange-500"
                  >
                    Đăng xuất
                  </button>
                </>
              )}
              {!user && (
                <>
                  <Link to="/login" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                    Đăng nhập
                  </Link>
                  <Link to="/register" className="text-gray-600 hover:text-orange-500" onClick={() => setIsMenuOpen(false)}>
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;