import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/my-orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'Shipping':
        return 'bg-blue-100 text-blue-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'Delivered':
        return 'Đã giao hàng';
      case 'Shipping':
        return 'Đang giao hàng';
      case 'Pending':
        return 'Chờ xử lý';
      case 'Cancelled':
        return 'Đã hủy';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
            <div className="flex justify-between items-center mb-4">
              <div className="bg-gray-300 h-6 w-32 rounded"></div>
              <div className="bg-gray-300 h-6 w-24 rounded"></div>
            </div>
            <div className="bg-gray-300 h-4 rounded mb-2"></div>
            <div className="bg-gray-300 h-4 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Chưa có đơn hàng</h3>
        <p className="text-gray-600 mb-6">Hãy đặt món ngay để trải nghiệm dịch vụ của chúng tôi!</p>
        <Link 
          to="/menu" 
          className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
        >
          Đặt món ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Lịch sử đơn hàng</h2>
      
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.OrderID} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Đơn hàng #{order.OrderID}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {new Date(order.CreatedAt).toLocaleDateString('vi-VN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div className="flex items-center space-x-4 mt-2 md:mt-0">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.Status)}`}>
                    {getStatusText(order.Status)}
                  </span>
                  <span className="text-xl font-bold text-orange-500">
                    {new Intl.NumberFormat('vi-VN', { 
                      style: 'currency', 
                      currency: 'VND' 
                    }).format(order.TotalAmount)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-gray-600">
                  {order.ItemCount} món • {order.TotalItems} sản phẩm
                </p>
                <button
                  onClick={() => setSelectedOrder(selectedOrder?.OrderID === order.OrderID ? null : order)}
                  className="text-orange-500 hover:text-orange-600 font-semibold flex items-center space-x-1"
                >
                  <span>{selectedOrder?.OrderID === order.OrderID ? 'Ẩn chi tiết' : 'Xem chi tiết'}</span>
                  <svg 
                    className={`w-4 h-4 transform transition-transform ${
                      selectedOrder?.OrderID === order.OrderID ? 'rotate-180' : ''
                    }`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>

              {selectedOrder?.OrderID === order.OrderID && (
                <OrderDetail orderId={order.OrderID} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const OrderDetail = ({ orderId }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetail();
  }, [orderId]);

  const fetchOrderDetail = async () => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order detail:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mt-4 border-t border-gray-200 pt-4 animate-pulse">
        {[...Array(2)].map((_, index) => (
          <div key={index} className="flex items-center space-x-4 mb-4">
            <div className="bg-gray-300 w-16 h-16 rounded"></div>
            <div className="flex-1">
              <div className="bg-gray-300 h-4 rounded mb-2"></div>
              <div className="bg-gray-300 h-4 rounded w-1/3"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mt-4 border-t border-gray-200 pt-4 text-center text-gray-600">
        Không thể tải chi tiết đơn hàng.
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      <h4 className="font-semibold text-gray-900 mb-3">Chi tiết đơn hàng:</h4>
      <div className="space-y-3">
        {order.items?.map(item => (
          <div key={item.OrderDetailID} className="flex items-center space-x-4 bg-gray-50 rounded-lg p-3">
            <img 
              src={item.ImageUrl || '/api/placeholder/60/60'} 
              alt={item.FoodName}
              className="w-16 h-16 object-cover rounded"
            />
            <div className="flex-1">
              <h5 className="font-semibold text-gray-900">{item.FoodName}</h5>
              <p className="text-gray-600">
                {new Intl.NumberFormat('vi-VN', { 
                  style: 'currency', 
                  currency: 'VND' 
                }).format(item.Price)} × {item.Quantity}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-gray-900">
                {new Intl.NumberFormat('vi-VN', { 
                  style: 'currency', 
                  currency: 'VND' 
                }).format(item.Price * item.Quantity)}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      {order.VoucherCode && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg">
          <p className="text-green-700 text-sm">
            Đã áp dụng voucher: <strong>{order.VoucherCode}</strong> 
            ({order.DiscountPercent}% giảm giá)
          </p>
        </div>
      )}

      <div className="mt-4 flex justify-between items-center border-t border-gray-200 pt-4">
        <span className="text-lg font-semibold">Tổng cộng:</span>
        <span className="text-xl font-bold text-orange-500">
          {new Intl.NumberFormat('vi-VN', { 
            style: 'currency', 
            currency: 'VND' 
          }).format(order.TotalAmount)}
        </span>
      </div>
    </div>
  );
};

export default OrderHistory;