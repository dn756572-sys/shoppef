import React, { useState, useEffect } from 'react';

const MapDeliveryTracker = ({ order }) => {
  const [deliveryProgress, setDeliveryProgress] = useState(0);
  const [driverPosition, setDriverPosition] = useState({
    lat: 10.7769,
    lng: 106.7009
  });

  const deliveryStages = [
    { status: 'Pending', label: 'Đã đặt hàng', progress: 0 },
    { status: 'Confirmed', label: 'Đã xác nhận', progress: 25 },
    { status: 'Preparing', label: 'Đang chuẩn bị', progress: 50 },
    { status: 'Shipping', label: 'Đang giao hàng', progress: 75 },
    { status: 'Delivered', label: 'Đã giao hàng', progress: 100 }
  ];

  useEffect(() => {
    // Simulate delivery progress
    const currentStage = deliveryStages.find(stage => stage.status === order.Status);
    if (currentStage) {
      setDeliveryProgress(currentStage.progress);
    }

    // Simulate driver movement
    if (order.Status === 'Shipping') {
      const interval = setInterval(() => {
        setDriverPosition(prev => ({
          lat: prev.lat + 0.001,
          lng: prev.lng + 0.001
        }));
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [order.Status]);

  const getCurrentStageIndex = () => {
    return deliveryStages.findIndex(stage => stage.status === order.Status);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Theo dõi đơn hàng</h3>
      
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Đã đặt hàng</span>
          <span>Đang giao</span>
          <span>Hoàn thành</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-orange-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${deliveryProgress}%` }}
          ></div>
        </div>
      </div>

      {/* Delivery Stages */}
      <div className="relative">
        <div className="flex justify-between mb-8">
          {deliveryStages.map((stage, index) => (
            <div key={stage.status} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                index <= getCurrentStageIndex() 
                  ? 'bg-orange-500 text-white' 
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {index < getCurrentStageIndex() ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <span className="text-xs font-semibold">{index + 1}</span>
                )}
              </div>
              <span className={`text-xs mt-2 text-center ${
                index <= getCurrentStageIndex() ? 'text-orange-600 font-semibold' : 'text-gray-500'
              }`}>
                {stage.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Estimated Time */}
      {order.Status === 'Shipping' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-blue-900">Tài xế đang đến</h4>
              <p className="text-sm text-blue-700">Ước tính: 15-20 phút</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-blue-700">Khoảng cách</p>
              <p className="font-semibold text-blue-900">2.5 km</p>
            </div>
          </div>
        </div>
      )}

      {/* Simple Map Visualization */}
      <div className="mt-4 bg-gray-100 rounded-lg p-4">
        <div className="relative h-48 bg-gradient-to-br from-blue-100 to-green-100 rounded border">
          {/* Customer Location */}
          <div className="absolute bottom-4 left-4 bg-green-500 text-white px-2 py-1 rounded text-sm">
            📍 Bạn
          </div>
          
          {/* Driver Location */}
          {order.Status === 'Shipping' && (
            <div 
              className="absolute bg-orange-500 text-white px-2 py-1 rounded text-sm transition-all duration-1000"
              style={{
                bottom: `${driverPosition.lat * 1000 % 80}%`,
                left: `${driverPosition.lng * 1000 % 80}%`
              }}
            >
              🚗 Tài xế
            </div>
          )}
          
          {/* Restaurant Location */}
          <div className="absolute top-4 right-4 bg-red-500 text-white px-2 py-1 rounded text-sm">
            🏪 Nhà hàng
          </div>
        </div>
      </div>

      {/* Status Message */}
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          {order.Status === 'Pending' && 'Đơn hàng của bạn đang chờ xác nhận...'}
          {order.Status === 'Confirmed' && 'Đơn hàng đã được xác nhận và đang được chuẩn bị...'}
          {order.Status === 'Preparing' && 'Đơn hàng đang được chuẩn bị...'}
          {order.Status === 'Shipping' && 'Tài xế đang trên đường giao hàng...'}
          {order.Status === 'Delivered' && 'Đơn hàng đã được giao thành công!'}
        </p>
      </div>
    </div>
  );
};

export default MapDeliveryTracker;