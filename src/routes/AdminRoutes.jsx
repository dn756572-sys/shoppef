import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import Dashboard from '../admin/Dashboard';
import ManageFoods from '../admin/ManageFoods';
import ManageOrders from '../admin/ManageOrders';
import ManageUsers from '../admin/ManageUsers';
import ManageVouchers from '../admin/ManageVouchers';
import ManageRatings from '../admin/ManageRatings';
import AdminReports from '../admin/AdminReports';
import ProtectedRoute from './ProtectedRoute';

const AdminRoutes = () => {
  return (
    <Routes>
      {/* 🔥 SỬA QUAN TRỌNG: Đặt tất cả admin routes ở đây */}
      <Route 
        path="/admin/*"
        element={
          <ProtectedRoute adminOnly={true}>
            <AdminLayout />
          </ProtectedRoute>
        } 
      >
        {/* Redirect mặc định */}
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        
        {/* Admin pages */}
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="foods" element={<ManageFoods />} />
        <Route path="orders" element={<ManageOrders />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="vouchers" element={<ManageVouchers />} />
        <Route path="ratings" element={<ManageRatings />} />
        <Route path="reports" element={<AdminReports />} />
        
        {/* Admin 404 */}
        <Route path="*" element={<Admin404 />} />
      </Route>
    </Routes>
  );
};

// Component cho trang 404 admin
const Admin404 = () => (
  <div className="p-6">
    <div className="text-center py-12">
      <div className="text-gray-400 text-6xl mb-4">404</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Trang không tồn tại</h2>
      <p className="text-gray-600 mb-6">Trang quản trị bạn đang tìm kiếm không tồn tại.</p>
      <button 
        onClick={() => window.history.back()}
        className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 transition-colors"
      >
        Quay lại
      </button>
    </div>
  </div>
);

export default AdminRoutes;