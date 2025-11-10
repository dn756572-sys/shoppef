import React, { useState, useEffect } from 'react';
import { adminEndpoints, apiCall } from '../utils/api';

const ManageVouchers = () => {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [formData, setFormData] = useState({
    Code: '',
    DiscountPercent: '',
    ExpiryDate: '',
    IsActive: true
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVouchers();
  }, []);

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await apiCall(adminEndpoints.getVouchers);
      
      if (result.success) {
        const vouchersData = result.data || [];
        setVouchers(Array.isArray(vouchersData) ? vouchersData : []);
      } else {
        setError(result.message || 'Lỗi khi tải danh sách voucher');
        setVouchers([]);
      }
    } catch (error) {
      console.error('Error fetching vouchers:', error);
      setError('Có lỗi xảy ra khi tải danh sách voucher');
      setVouchers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      let result;
      if (editingVoucher) {
        result = await apiCall(
          adminEndpoints.updateVoucher(editingVoucher.VoucherID), 
          formData, 
          null, 
          'PUT'
        );
      } else {
        result = await apiCall(
          adminEndpoints.createVoucher, 
          formData, 
          null, 
          'POST'
        );
      }
      
      if (result.success) {
        setShowForm(false);
        setEditingVoucher(null);
        setFormData({
          Code: '',
          DiscountPercent: '',
          ExpiryDate: '',
          IsActive: true
        });
        fetchVouchers();
      } else {
        setError(result.message || 'Có lỗi xảy ra khi lưu voucher');
      }
    } catch (error) {
      console.error('Error saving voucher:', error);
      setError('Có lỗi xảy ra khi lưu voucher');
    }
  };

  const deleteVoucher = async (voucherId) => {
    if (!window.confirm('Bạn có chắc muốn xóa voucher này?')) return;

    try {
      const result = await apiCall(
        adminEndpoints.deleteVoucher(voucherId), 
        null, 
        null, 
        'DELETE'
      );
      
      if (result.success) {
        fetchVouchers();
      } else {
        alert(result.message || 'Có lỗi xảy ra khi xóa voucher');
      }
    } catch (error) {
      console.error('Error deleting voucher:', error);
      alert('Có lỗi xảy ra khi xóa voucher');
    }
  };

  const toggleVoucherStatus = async (voucher) => {
    try {
      const result = await apiCall(
        adminEndpoints.updateVoucher(voucher.VoucherID), 
        { IsActive: !voucher.IsActive }, 
        null, 
        'PUT'
      );
      
      if (result.success) {
        fetchVouchers();
      } else {
        alert(result.message || 'Có lỗi xảy ra khi cập nhật trạng thái');
      }
    } catch (error) {
      console.error('Error updating voucher status:', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };

  const handleEdit = (voucher) => {
    setEditingVoucher(voucher);
    setFormData({
      Code: voucher.Code,
      DiscountPercent: voucher.DiscountPercent,
      ExpiryDate: voucher.ExpiryDate.split('T')[0],
      IsActive: voucher.IsActive
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVoucher(null);
    setFormData({
      Code: '',
      DiscountPercent: '',
      ExpiryDate: '',
      IsActive: true
    });
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-lg h-40"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý Voucher</h1>
          <p className="text-gray-600 mt-2">Tổng số: {vouchers.length} voucher</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors"
        >
          Thêm Voucher
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-red-800">{error}</span>
            <button 
              onClick={fetchVouchers}
              className="ml-auto text-red-800 hover:text-red-900 font-medium"
            >
              Thử lại
            </button>
          </div>
        </div>
      )}

      {/* Vouchers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vouchers.map(voucher => (
          <div
            key={voucher.VoucherID}
            className={`bg-white rounded-lg shadow-md border-2 ${
              isExpired(voucher.ExpiryDate) 
                ? 'border-red-300' 
                : voucher.IsActive 
                  ? 'border-green-300' 
                  : 'border-gray-300'
            }`}
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{voucher.Code}</h3>
                  <p className="text-2xl font-bold text-orange-500">
                    {voucher.DiscountPercent}%
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    isExpired(voucher.ExpiryDate)
                      ? 'bg-red-100 text-red-800'
                      : voucher.IsActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                  }`}>
                    {isExpired(voucher.ExpiryDate)
                      ? 'Đã hết hạn'
                      : voucher.IsActive
                        ? 'Đang hoạt động'
                        : 'Đã tắt'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Ngày hết hạn:</span>
                  <span className={`font-medium ${
                    isExpired(voucher.ExpiryDate) ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {new Date(voucher.ExpiryDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Ngày tạo:</span>
                  <span>{new Date(voucher.CreatedAt).toLocaleDateString('vi-VN')}</span>
                </div>
              </div>

              <div className="flex justify-between mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleEdit(voucher)}
                  className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                >
                  Sửa
                </button>
                <button
                  onClick={() => toggleVoucherStatus(voucher)}
                  className={`text-sm font-medium ${
                    voucher.IsActive 
                      ? 'text-yellow-600 hover:text-yellow-900' 
                      : 'text-green-600 hover:text-green-900'
                  }`}
                >
                  {voucher.IsActive ? 'Tắt' : 'Bật'}
                </button>
                <button
                  onClick={() => deleteVoucher(voucher.VoucherID)}
                  className="text-red-600 hover:text-red-900 text-sm font-medium"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {vouchers.length === 0 && !loading && (
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
          <p className="text-gray-500">Chưa có voucher nào</p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-4 bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 transition-colors"
          >
            Thêm voucher đầu tiên
          </button>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingVoucher ? 'Chỉnh sửa Voucher' : 'Thêm Voucher Mới'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mã voucher *
                </label>
                <input
                  type="text"
                  required
                  value={formData.Code}
                  onChange={(e) => setFormData({ ...formData, Code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="VD: SUMMER2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phần trăm giảm giá (%) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100"
                  value={formData.DiscountPercent}
                  onChange={(e) => setFormData({ ...formData, DiscountPercent: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="VD: 20"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ngày hết hạn *
                </label>
                <input
                  type="date"
                  required
                  value={formData.ExpiryDate}
                  onChange={(e) => setFormData({ ...formData, ExpiryDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.IsActive}
                    onChange={(e) => setFormData({ ...formData, IsActive: e.target.checked })}
                    className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Kích hoạt ngay</span>
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors"
                >
                  {editingVoucher ? 'Cập nhật' : 'Thêm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageVouchers;