import React from 'react';
import { Link } from 'react-router-dom';

const Error404 = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4">
      <div className="text-center">
        {/* Animated 404 */}
        <div className="mb-8">
          <div className="relative">
            <h1 className="text-9xl font-bold text-gray-300">404</h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-bounce">
                <svg className="w-24 h-24 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-4">Trang không tồn tại</h2>
        
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
          Xin lỗi, trang bạn đang tìm kiếm không tồn tại. Có thể trang đã bị di chuyển hoặc bạn đã nhập sai địa chỉ.
        </p>

        <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
          <Link
            to="/"
            className="inline-block bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Về trang chủ
          </Link>
          
          <Link
            to="/menu"
            className="inline-block bg-white text-orange-500 border border-orange-500 px-8 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
          >
            Khám phá menu
          </Link>

          <button
            onClick={() => window.history.back()}
            className="inline-block bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Quay lại
          </button>
        </div>

        {/* Additional Help */}
        <div className="mt-12 p-6 bg-white rounded-lg shadow-md max-w-md mx-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Bạn cần hỗ trợ?</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• Kiểm tra lại đường dẫn URL</p>
            <p>• Sử dụng thanh tìm kiếm để tìm món ăn</p>
            <p>• Truy cập trang <Link to="/menu" className="text-orange-500 hover:underline">thực đơn</Link></p>
            <p>• Liên hệ <Link to="/chat" className="text-orange-500 hover:underline">hỗ trợ</Link> nếu cần giúp đỡ</p>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="mt-12 flex justify-center space-x-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"
              style={{ animationDelay: `${i * 0.2}s` }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Error404;