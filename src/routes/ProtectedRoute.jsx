import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  console.log('🛡️ ProtectedRoute check:', { 
    user: user?.Email, 
    userRole: user?.Role, 
    isAdmin, 
    adminOnly,
    loading,
    currentPath: location.pathname
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('🔐 No user, redirecting to login');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 🔥 QUAN TRỌNG: Kiểm tra admin với giá trị boolean từ context
  if (adminOnly && !isAdmin) {
    console.warn('🚫 Access denied: User is not admin', { 
      userRole: user?.Role, 
      isAdmin,
      user: user 
    });
    
    // Hiển thị thông báo lỗi thay vì redirect ngay lập tức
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
                onClick={() => window.location.href = '/'}
                className="w-full bg-orange-500 text-white py-2 px-4 rounded-md hover:bg-orange-600 transition-colors"
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  console.log('✅ Access granted to protected route');
  return children;
};

export default ProtectedRoute;