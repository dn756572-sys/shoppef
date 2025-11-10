import React, { useState, useEffect } from 'react';
import { adminEndpoints, apiCall } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

const ManageFoods = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [formData, setFormData] = useState({
    FoodName: '',
    Description: '',
    Price: '',
    CategoryID: '',
    ImageUrl: '',
    IsAvailable: true
  });
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    fetchFoods();
    fetchCategories();
  }, []);

  const fetchFoods = async () => {
    try {
      setLoading(true);
      const result = await apiCall(adminEndpoints.getFoods);
      
      if (result.success) {
        const foodsData = result.data?.foods || result.data || [];
        setFoods(Array.isArray(foodsData) ? foodsData : []);
      } else {
        setError(result.message || 'Lỗi khi tải danh sách món ăn');
        setFoods([]);
      }
    } catch (error) {
      console.error('Error fetching foods:', error);
      setError('Có lỗi xảy ra khi tải danh sách món ăn');
      setFoods([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const result = await apiCall(adminEndpoints.getCategories);
      if (result.success) {
        setCategories(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      let result;
      if (editingFood) {
        result = await apiCall(adminEndpoints.updateFood, editingFood.FoodID, formData);
      } else {
        result = await apiCall(adminEndpoints.createFood, formData);
      }
      
      if (result.success) {
        setShowForm(false);
        setEditingFood(null);
        resetForm();
        fetchFoods();
      } else {
        setError(result.message || 'Có lỗi xảy ra khi lưu món ăn');
      }
    } catch (error) {
      console.error('Error saving food:', error);
      setError('Có lỗi xảy ra khi lưu món ăn');
    }
  };

  const resetForm = () => {
    setFormData({
      FoodName: '',
      Description: '',
      Price: '',
      CategoryID: '',
      ImageUrl: '',
      IsAvailable: true
    });
  };

  const handleEdit = (food) => {
    setEditingFood(food);
    setFormData({
      FoodName: food.FoodName || '',
      Description: food.Description || '',
      Price: food.Price || '',
      CategoryID: food.CategoryID || '',
      ImageUrl: food.ImageUrl || '',
      IsAvailable: food.IsAvailable !== undefined ? food.IsAvailable : true
    });
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (foodId) => {
    if (!window.confirm('Bạn có chắc muốn xóa món ăn này?')) return;

    try {
      const result = await apiCall(adminEndpoints.deleteFood, foodId);
      if (result.success) {
        fetchFoods();
      } else {
        alert(result.message || 'Có lỗi xảy ra khi xóa món ăn');
      }
    } catch (error) {
      console.error('Error deleting food:', error);
      alert('Có lỗi xảy ra khi xóa món ăn');
    }
  };

  const toggleAvailability = async (food) => {
    try {
      const result = await apiCall(adminEndpoints.updateFood, food.FoodID, {
        ...food,
        IsAvailable: !food.IsAvailable
      });
      
      if (result.success) {
        fetchFoods();
      } else {
        alert(result.message || 'Có lỗi xảy ra khi cập nhật trạng thái');
      }
    } catch (error) {
      console.error('Error updating food:', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái');
    }
  };

  // Filter foods based on search and category
  const filteredFoods = foods.filter(food => {
    const matchesSearch = food.FoodName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         food.Description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || food.CategoryID?.toString() === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const LoadingSkeleton = () => (
    <div className="p-6">
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-lg h-64"></div>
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
          <h1 className="text-3xl font-bold text-gray-900">Quản lý món ăn</h1>
          <p className="text-gray-600 mt-2">
            Tổng số: {foods.length} món ăn • Đang hiển thị: {filteredFoods.length}
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingFood(null);
            resetForm();
            setError('');
          }}
          className="bg-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Thêm món ăn
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tìm kiếm món ăn
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tên món ăn hoặc mô tả..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lọc theo danh mục
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map(category => (
                <option key={category.CategoryID} value={category.CategoryID}>
                  {category.CategoryName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('');
              }}
              className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Food Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingFood ? 'Chỉnh sửa món ăn' : 'Thêm món ăn mới'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingFood(null);
                  resetForm();
                  setError('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên món ăn *
                </label>
                <input
                  type="text"
                  required
                  value={formData.FoodName}
                  onChange={(e) => setFormData({ ...formData, FoodName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Nhập tên món ăn"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả
                </label>
                <textarea
                  value={formData.Description}
                  onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Mô tả về món ăn..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Giá (VND) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1000"
                    value={formData.Price}
                    onChange={(e) => setFormData({ ...formData, Price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="50000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Danh mục *
                  </label>
                  <select
                    required
                    value={formData.CategoryID}
                    onChange={(e) => setFormData({ ...formData, CategoryID: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">Chọn danh mục</option>
                    {categories.map(category => (
                      <option key={category.CategoryID} value={category.CategoryID}>
                        {category.CategoryName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL hình ảnh
                </label>
                <input
                  type="url"
                  value={formData.ImageUrl}
                  onChange={(e) => setFormData({ ...formData, ImageUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="https://example.com/image.jpg"
                />
                {formData.ImageUrl && (
                  <div className="mt-2">
                    <img 
                      src={formData.ImageUrl} 
                      alt="Preview" 
                      className="h-20 w-20 object-cover rounded border"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.IsAvailable}
                  onChange={(e) => setFormData({ ...formData, IsAvailable: e.target.checked })}
                  className="text-orange-500 focus:ring-orange-500 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">Hiển thị trên menu</label>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingFood(null);
                    resetForm();
                    setError('');
                  }}
                  className="px-6 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors"
                >
                  {editingFood ? 'Cập nhật' : 'Thêm món ăn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Foods Grid */}
      {filteredFoods.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFoods.map(food => (
            <div key={food.FoodID} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <img 
                  src={food.ImageUrl || '/api/placeholder/300/200'} 
                  alt={food.FoodName}
                  className="w-full h-48 object-cover bg-gray-200"
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5YzljOWMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
                  }}
                />
                <div className="absolute top-2 right-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    food.IsAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {food.IsAvailable ? 'Có sẵn' : 'Hết hàng'}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">{food.FoodName}</h3>
                  <span className="text-lg font-bold text-orange-500 whitespace-nowrap">
                    {formatCurrency(food.Price || 0)}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2 h-10">
                  {food.Description || 'Không có mô tả'}
                </p>
                
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {food.CategoryName || 'Chưa phân loại'}
                  </span>
                  <div className="text-sm text-gray-500">
                    {food.AverageRating ? `⭐ ${food.AverageRating.toFixed(1)}` : 'Chưa có đánh giá'}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEdit(food)}
                    className="flex-1 bg-blue-500 text-white py-2 px-3 rounded text-sm hover:bg-blue-600 transition-colors flex items-center justify-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Sửa
                  </button>
                  <button
                    onClick={() => toggleAvailability(food)}
                    className={`flex-1 py-2 px-3 rounded text-sm transition-colors flex items-center justify-center gap-1 ${
                      food.IsAvailable 
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {food.IsAvailable ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      )}
                    </svg>
                    {food.IsAvailable ? 'Ẩn' : 'Hiện'}
                  </button>
                  <button
                    onClick={() => handleDelete(food.FoodID)}
                    className="flex-1 bg-red-500 text-white py-2 px-3 rounded text-sm hover:bg-red-600 transition-colors flex items-center justify-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <div className="text-gray-400 mb-4">
            <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Không tìm thấy món ăn</h3>
          <p className="text-gray-600 mb-4">Thử điều chỉnh bộ lọc hoặc thêm món ăn mới</p>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingFood(null);
              resetForm();
              setError('');
            }}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Thêm món ăn đầu tiên
          </button>
        </div>
      )}
    </div>
  );
};

export default ManageFoods;