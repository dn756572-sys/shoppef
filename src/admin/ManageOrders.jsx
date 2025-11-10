import React, { useState, useEffect } from 'react';
import { adminEndpoints, apiCall } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      
      let params = '';
      if (statusFilter) {
        params = `?status=${statusFilter}`;
      }
      
      const result = await apiCall(adminEndpoints.getOrders + params);
      
      if (result.success) {
        const ordersData = result.data?.orders || result.data || [];
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } else {
        setError(result.message || 'Lỗi khi tải danh sách đơn hàng');
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Có lỗi xảy ra khi tải danh sách đơn hàng');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    try {
      const result = await apiCall(adminEndpoints.getOrderById, orderId);
      if (result.success) {
        setSelectedOrder(result.data);
      } else {
        console.error('Error fetching order details:', result.message);
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(orderId);
      const result = await apiCall(adminEndpoints.updateOrderStatus, orderId, { status: newStatus });
      
      if (result.success) {
        // Update local state
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.OrderID === orderId 
              ? { ...order, Status: newStatus, UpdatedAt: new Date().toISOString() }
              : order
          )
        );
        
        if (selectedOrder?.OrderID === orderId) {
          setSelectedOrder(prev => prev ? { ...prev, Status: newStatus } : null);
        }
      } else {
        alert(result.message || 'Có lỗi xảy ra khi cập nhật trạng thái đơn hàng');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái đơn hàng');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'shipping': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'confirmed': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'preparing': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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

  const statusOptions = [
    { value: '', label: 'Tất cả trạng thái' },
    { value: 'Pending', label: 'Chờ xử lý' },
    { value: 'Confirmed', label: 'Đã xác nhận' },
    { value: 'Preparing', label: 'Đang chuẩn bị' },
    { value: 'Shipping', label: 'Đang giao hàng' },
    { value: 'Delivered', label: 'Đã giao hàng' },
    { value: 'Cancelled', label: 'Đã hủy' }
  ];

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'Pending': ['Confirmed', 'Cancelled'],
      'Confirmed': ['Preparing', 'Cancelled'],
      'Preparing': ['Shipping', 'Cancelled'],
      'Shipping': ['Delivered', 'Cancelled'],
      'Delivered': [],
      'Cancelled': []
    };
    return statusFlow[currentStatus] || [];
  };

  // Filter orders based on search
  const filteredOrders = orders.filter(order => 
    order.OrderID?.toString().includes(searchTerm) ||
    order.FullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.Email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.Phone?.includes(searchTerm)
  );

  const LoadingSkeleton = () => (
    <div className="p-6">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-20"></div>
          ))}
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý đơn hàng</h1>
          <p className="text-gray-600 mt-2">
            Tổng số: {orders.length} đơn hàng • Đang hiển thị: {filteredOrders.length}
          </p>
        </div>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Tìm kiếm theo ID, tên, email, SĐT..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 w-64"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-red-800">{error}</span>
            <button 
              onClick={fetchOrders}
              className="ml-auto text-red-800 hover:text-red-900 font-medium"
            >
              Thử lại
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Danh sách đơn hàng</h2>
              <button 
                onClick={fetchOrders}
                className="text-sm text-orange-500 hover:text-orange-600 font-medium"
              >
                Làm mới
              </button>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredOrders.map(order => (
                <div
                  key={order.OrderID}
                  className={`p-6 hover:bg-gray-50 cursor-pointer transition-colors ${
                    selectedOrder?.OrderID === order.OrderID ? 'bg-orange-50 border-l-4 border-orange-500' : ''
                  }`}
                  onClick={() => fetchOrderDetails(order.OrderID)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900">#{order.OrderID}</h3>
                        <span className={`inline-block px-2 py-1 text-xs rounded-full border ${getStatusColor(order.Status)}`}>
                          {getStatusText(order.Status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{order.FullName || order.Email}</p>
                      <p className="text-sm text-gray-500">
                        {order.Phone && `• ${order.Phone}`}
                      </p>
                      <p className="text-sm text-gray-500">
                        {order.CreatedAt ? new Date(order.CreatedAt).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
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
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      {order.VoucherCode && (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                          Voucher: {order.VoucherCode}
                        </span>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <select
                        value={order.Status || 'Pending'}
                        onChange={(e) => updateOrderStatus(order.OrderID, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        disabled={updatingStatus === order.OrderID}
                        className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:opacity-50"
                      >
                        <option value="Pending">Chờ xử lý</option>
                        <option value="Confirmed">Đã xác nhận</option>
                        <option value="Preparing">Đang chuẩn bị</option>
                        <option value="Shipping">Đang giao hàng</option>
                        <option value="Delivered">Đã giao hàng</option>
                        <option value="Cancelled">Đã hủy</option>
                      </select>
                      {updatingStatus === order.OrderID && (
                        <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredOrders.length === 0 && (
              <div className="p-8 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <p className="text-gray-500">Không tìm thấy đơn hàng nào</p>
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="mt-2 text-orange-500 hover:text-orange-600"
                  >
                    Xóa bộ lọc tìm kiếm
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Order Details */}
        <div className="lg:col-span-1">
          {selectedOrder ? (
            <div className="bg-white rounded-lg shadow-md sticky top-6">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Chi tiết đơn hàng</h2>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Thông tin khách hàng
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Họ tên:</span> {selectedOrder.FullName || 'N/A'}</p>
                    <p><span className="font-medium">Email:</span> {selectedOrder.Email || 'N/A'}</p>
                    <p><span className="font-medium">SĐT:</span> {selectedOrder.Phone || 'N/A'}</p>
                    <p><span className="font-medium">Địa chỉ:</span> {selectedOrder.Address || 'N/A'}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Món đã đặt
                  </h3>
                  <div className="space-y-3">
                    {selectedOrder.items?.map(item => (
                      <div key={item.OrderDetailID} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded">
                        <div>
                          <span className="font-medium">{item.FoodName}</span>
                          <span className="text-gray-500 ml-2">× {item.Quantity}</span>
                        </div>
                        <span className="font-semibold">
                          {formatCurrency((item.Price || 0) * (item.Quantity || 0))}
                        </span>
                      </div>
                    )) || (
                      <p className="text-sm text-gray-500 text-center py-2">Không có thông tin chi tiết</p>
                    )}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Tổng kết đơn hàng</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Tạm tính:</span>
                      <span>{formatCurrency(selectedOrder.TotalAmount || 0)}</span>
                    </div>
                    {selectedOrder.VoucherCode && (
                      <div className="flex justify-between text-green-600">
                        <span>Giảm giá ({selectedOrder.VoucherCode}):</span>
                        <span>-{formatCurrency(selectedOrder.DiscountAmount || 0)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold border-t border-gray-200 pt-2 mt-2">
                      <span>Tổng cộng:</span>
                      <span className="text-orange-500">
                        {formatCurrency(selectedOrder.FinalAmount || selectedOrder.TotalAmount || 0)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Update */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Cập nhật trạng thái</h3>
                  <select
                    value={selectedOrder.Status || 'Pending'}
                    onChange={(e) => updateOrderStatus(selectedOrder.OrderID, e.target.value)}
                    disabled={updatingStatus === selectedOrder.OrderID}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50"
                  >
                    <option value="Pending">Chờ xử lý</option>
                    <option value="Confirmed">Đã xác nhận</option>
                    <option value="Preparing">Đang chuẩn bị</option>
                    <option value="Shipping">Đang giao hàng</option>
                    <option value="Delivered">Đã giao hàng</option>
                    <option value="Cancelled">Đã hủy</option>
                  </select>
                  {updatingStatus === selectedOrder.OrderID && (
                    <p className="text-sm text-orange-500 mt-2">Đang cập nhật...</p>
                  )}
                </div>

                {/* Timeline */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Lịch sử đơn hàng</h3>
                  <div className="text-sm space-y-2">
                    <p>
                      <span className="font-medium">Tạo lúc:</span>{' '}
                      {selectedOrder.CreatedAt ? new Date(selectedOrder.CreatedAt).toLocaleString('vi-VN') : 'N/A'}
                    </p>
                    <p>
                      <span className="font-medium">Cập nhật:</span>{' '}
                      {selectedOrder.UpdatedAt ? new Date(selectedOrder.UpdatedAt).toLocaleString('vi-VN') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-500">Chọn một đơn hàng để xem chi tiết</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageOrders;