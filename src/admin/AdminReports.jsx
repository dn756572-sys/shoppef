import React, { useState, useEffect } from 'react';
import { adminEndpoints, apiCall } from '../utils/api';
import { formatCurrency, formatNumber } from '../utils/formatCurrency';

const AdminReports = () => {
  const [salesReport, setSalesReport] = useState(null);
  const [userReport, setUserReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [groupBy, setGroupBy] = useState('day');
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchReports();
  }, [dateRange, groupBy]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = `startDate=${dateRange.startDate}&endDate=${dateRange.endDate}&groupBy=${groupBy}`;
      
      const [salesResult, userResult] = await Promise.all([
        apiCall(`${adminEndpoints.getDashboard}?${params}`),
        apiCall(adminEndpoints.getUsers)
      ]);

      console.log('📊 Reports data:', { salesResult, userResult });

      if (salesResult.success) {
        setSalesReport(salesResult.data || {});
      } else {
        setError(salesResult.message || 'Lỗi khi tải báo cáo doanh thu');
        setSalesReport({});
      }

      if (userResult.success) {
        const usersData = userResult.data?.users || userResult.data || [];
        setUserReport({
          totalUsers: usersData.length,
          userStats: usersData
        });
      } else {
        setUserReport({});
      }
    } catch (error) {
      console.error('💥 Error fetching reports:', error);
      setError('Có lỗi xảy ra khi tải báo cáo');
      setSalesReport({});
      setUserReport({});
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    try {
      setExporting(true);
      const result = await apiCall(adminEndpoints.exportReport, {
        type: format,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
      
      if (result.success) {
        alert(`Đã xuất báo cáo ${format.toUpperCase()} thành công!`);
      } else {
        alert(result.message || `Lỗi khi xuất báo cáo ${format.toUpperCase()}`);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert(`Lỗi khi xuất báo cáo ${format.toUpperCase()}`);
    } finally {
      setExporting(false);
    }
  };

  const StatCard = ({ title, value, change, changeType, icon }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
          <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
          {change && (
            <p className={`text-sm ${changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
              {changeType === 'positive' ? '↑' : '↓'} {change}
            </p>
          )}
        </div>
        <div className="text-3xl opacity-80">
          {icon}
        </div>
      </div>
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="p-6">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-32"></div>
          ))}
        </div>
        <div className="bg-gray-200 rounded-lg h-96"></div>
      </div>
    </div>
  );

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Báo cáo & Thống kê</h1>
        <p className="text-gray-600 mt-2">Phân tích dữ liệu hệ thống theo thời gian thực</p>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-red-800">{error}</span>
              <button 
                onClick={fetchReports}
                className="ml-auto text-red-800 hover:text-red-900 font-medium"
              >
                Thử lại
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Khoảng thời gian
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <span className="self-center text-gray-500">đến</span>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nhóm theo
            </label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="day">Theo ngày</option>
              <option value="month">Theo tháng</option>
              <option value="year">Theo năm</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={fetchReports}
              className="w-full bg-orange-500 text-white py-2 px-4 rounded-md hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Tải lại
            </button>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                const today = new Date();
                const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                setDateRange({
                  startDate: firstDay.toISOString().split('T')[0],
                  endDate: today.toISOString().split('T')[0]
                });
              }}
              className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors"
            >
              Tháng này
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Tổng doanh thu"
          value={formatCurrency(salesReport?.totalRevenue || 0)}
          icon="💰"
        />
        <StatCard
          title="Tổng đơn hàng"
          value={formatNumber(salesReport?.totalOrders || 0)}
          icon="📦"
        />
        <StatCard
          title="Giá trị đơn trung bình"
          value={formatCurrency(
            salesReport?.totalRevenue && salesReport?.totalOrders 
              ? salesReport.totalRevenue / salesReport.totalOrders 
              : 0
          )}
          icon="📊"
        />
        <StatCard
          title="Người dùng mới"
          value={formatNumber(userReport?.totalUsers || 0)}
          icon="👥"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Selling Foods */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Món ăn bán chạy</h2>
          </div>
          <div className="p-6">
            {salesReport?.topSellingFoods && salesReport.topSellingFoods.length > 0 ? (
              <div className="space-y-4">
                {salesReport.topSellingFoods.slice(0, 5).map((food, index) => (
                  <div key={food.FoodID || index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-3 flex-1">
                      <span className="w-6 h-6 bg-orange-500 text-white text-sm rounded-full flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 truncate">{food.FoodName || 'Unknown Food'}</p>
                        <p className="text-sm text-gray-500">Đã bán: {food.TotalSold || 0}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(food.TotalRevenue || 0)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
                <p className="text-gray-500">Không có dữ liệu món ăn bán chạy</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Status Distribution */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Phân bố trạng thái đơn hàng</h2>
          </div>
          <div className="p-6">
            {salesReport?.statusStats && salesReport.statusStats.length > 0 ? (
              <div className="space-y-4">
                {salesReport.statusStats.map(status => {
                  const totalOrders = salesReport.statusStats.reduce((sum, s) => sum + (s.OrderCount || 0), 0);
                  const percentage = totalOrders > 0 ? ((status.OrderCount || 0) / totalOrders) * 100 : 0;
                  
                  return (
                    <div key={status.Status} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 w-24">
                        {status.Status === 'Delivered' ? 'Đã giao hàng' :
                         status.Status === 'Shipping' ? 'Đang giao hàng' :
                         status.Status === 'Pending' ? 'Chờ xử lý' :
                         status.Status === 'Confirmed' ? 'Đã xác nhận' :
                         status.Status === 'Preparing' ? 'Đang chuẩn bị' :
                         status.Status === 'Cancelled' ? 'Đã hủy' : status.Status}
                      </span>
                      <div className="flex items-center space-x-3 flex-1 max-w-md">
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className="bg-orange-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="text-right w-16">
                          <span className="text-sm text-gray-600">{status.OrderCount || 0}</span>
                          <span className="text-xs text-gray-500 ml-1">({percentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-gray-500">Không có dữ liệu trạng thái đơn hàng</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Revenue Chart Placeholder */}
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Biểu đồ doanh thu</h2>
          <span className="text-sm text-gray-500">
            {dateRange.startDate} đến {dateRange.endDate}
          </span>
        </div>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-gray-500">Biểu đồ sẽ được tích hợp với thư viện chart</p>
            <p className="text-sm text-gray-400 mt-1">Dữ liệu có sẵn để tích hợp</p>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Xuất báo cáo</h2>
            <p className="text-gray-600 mt-1">Tải xuống báo cáo dưới nhiều định dạng</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={() => handleExport('excel')}
              disabled={exporting}
              className="bg-green-500 text-white px-6 py-2 rounded-md hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {exporting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              Excel
            </button>
            <button 
              onClick={() => handleExport('pdf')}
              disabled={exporting}
              className="bg-red-500 text-white px-6 py-2 rounded-md hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {exporting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              PDF
            </button>
            <button 
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {exporting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}
              CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;