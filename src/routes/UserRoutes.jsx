import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import Menu from '../pages/Menu';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import ProtectedRoute from './ProtectedRoute';

// Component placeholder cho các trang chưa có
const About = () => (
  <div className="min-h-screen bg-gray-50 py-12">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Về Chúng Tôi</h1>
        <p className="text-gray-600 text-lg mb-6">
          FoodApp - Nền tảng đặt đồ ăn trực tuyến hàng đầu Việt Nam
        </p>
        <div className="bg-white rounded-lg shadow-md p-8">
          <p className="text-gray-700 mb-4">
            Chúng tôi cam kết mang đến cho bạn những trải nghiệm ẩm thực tuyệt vời nhất 
            với dịch vụ giao hàng nhanh chóng và chất lượng.
          </p>
          <p className="text-gray-700">
            Đội ngũ của chúng tôi luôn nỗ lực không ngừng để cải thiện dịch vụ 
            và mang đến sự hài lòng cho khách hàng.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const Contact = () => (
  <div className="min-h-screen bg-gray-50 py-12">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Liên Hệ</h1>
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-left">
              <h3 className="text-xl font-semibold mb-4">Thông Tin Liên Hệ</h3>
              <p className="text-gray-700 mb-2">📞 Hotline: 1900 1234</p>
              <p className="text-gray-700 mb-2">📧 Email: support@foodapp.com</p>
              <p className="text-gray-700 mb-2">🏢 Địa chỉ: 123 Nguyễn Văn Linh, Quận 7, TP.HCM</p>
            </div>
            <div className="text-left">
              <h3 className="text-xl font-semibold mb-4">Thời Gian Làm Việc</h3>
              <p className="text-gray-700 mb-2">Thứ 2 - Thứ 6: 8:00 - 22:00</p>
              <p className="text-gray-700 mb-2">Thứ 7 - Chủ Nhật: 8:00 - 23:00</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const OrderSuccess = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full mx-4">
      <div className="text-center">
        <div className="text-green-500 text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Đặt Hàng Thành Công!</h1>
        <p className="text-gray-600 mb-6">
          Cảm ơn bạn đã đặt hàng. Đơn hàng của bạn đang được xử lý và sẽ được giao trong thời gian sớm nhất.
        </p>
        <div className="space-y-3">
          <a
            href="/menu"
            className="block w-full bg-orange-500 text-white py-2 px-4 rounded-md hover:bg-orange-600 transition-colors text-center"
          >
            Tiếp Tục Mua Sắm
          </a>
          <a
            href="/profile"
            className="block w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors text-center"
          >
            Xem Đơn Hàng
          </a>
        </div>
      </div>
    </div>
  </div>
);

const UserRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Protected Routes */}
      <Route 
        path="/profile" 
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cart" 
        element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/checkout" 
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/order-success" 
        element={
          <ProtectedRoute>
            <OrderSuccess />
          </ProtectedRoute>
        } 
      />
      
      {/* 404 Page */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

// Component cho trang 404 user
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-gray-600 mb-8">Trang bạn đang tìm kiếm không tồn tại.</p>
      <a 
        href="/"
        className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 transition-colors"
      >
        Về trang chủ
      </a>
    </div>
  </div>
);

export default UserRoutes;