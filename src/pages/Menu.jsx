import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import FoodCard from '../components/FoodCard';

const Menu = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]); // ĐÃ SỬA: KHỞI TẠO MẢNG RỖNG
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    search: '',
    page: 1,
    limit: 12
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchCategories();
    fetchFoods();
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/foods/categories');
      console.log('📊 Categories API response:', response.data); // THÊM LOG ĐỂ DEBUG
      
      // 🔧 SỬA: XỬ LÝ RESPONSE ĐÚNG CÁCH
      if (response.data && response.data.data) {
        setCategories(response.data.data); // Lấy data từ response.data.data
      } else if (Array.isArray(response.data)) {
        setCategories(response.data); // Nếu response.data là array trực tiếp
      } else {
        console.error('❌ Invalid categories response:', response.data);
        setCategories([]); // Đảm bảo luôn là array
      }
    } catch (error) {
      console.error('💥 Error fetching categories:', error);
      setCategories([]); // ĐẢM BẢO LUÔN LÀ ARRAY
    }
  };

  const fetchFoods = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.search) params.append('search', filters.search);
      params.append('page', filters.page);
      params.append('limit', filters.limit);

      const response = await api.get(`/foods?${params}`);
      console.log('📊 Foods API response:', response.data); // THÊM LOG
      
      // 🔧 SỬA: XỬ LÝ RESPONSE ĐÚNG CÁCH
      if (response.data && response.data.data) {
        setFoods(response.data.data.foods || []); // Lấy foods từ data.foods
        setPagination({
          totalCount: response.data.data.total || 0,
          currentPage: response.data.data.page || 1,
          totalPages: Math.ceil((response.data.data.total || 0) / filters.limit)
        });
      } else {
        console.error('❌ Invalid foods response:', response.data);
        setFoods([]);
        setPagination({});
      }
    } catch (error) {
      console.error('💥 Error fetching foods:', error);
      setFoods([]);
      setPagination({});
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Thực Đơn</h1>
          <p className="text-lg text-gray-600">Khám phá các món ăn đa dạng và hấp dẫn</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tìm kiếm
              </label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Tìm món ăn..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Danh mục
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Tất cả danh mục</option>
                {/* 🔧 SỬA: THÊM KIỂM TRA categories LÀ ARRAY */}
                {Array.isArray(categories) && categories.map(category => (
                  <option key={category.CategoryID} value={category.CategoryName}>
                    {category.CategoryName}
                  </option>
                ))}
              </select>
            </div>

            {/* Results Count */}
            <div className="flex items-end">
              <p className="text-gray-600">
                Tìm thấy {pagination.totalCount || 0} món ăn
              </p>
            </div>
          </div>
        </div>

        {/* Food Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
                <div className="bg-gray-300 h-48 rounded-lg mb-4"></div>
                <div className="bg-gray-300 h-4 rounded mb-2"></div>
                <div className="bg-gray-300 h-4 rounded w-2/3 mb-4"></div>
                <div className="flex justify-between items-center">
                  <div className="bg-gray-300 h-6 w-20 rounded"></div>
                  <div className="bg-gray-300 h-8 w-20 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : foods.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {foods.map(food => (
                <FoodCard key={food.FoodID} food={food} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center space-x-2">
                <button
                  onClick={() => handlePageChange(filters.page - 1)}
                  disabled={filters.page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Trước
                </button>
                
                {[...Array(pagination.totalPages)].map((_, index) => {
                  const pageNumber = index + 1;
                  // Show first page, last page, and pages around current page
                  if (
                    pageNumber === 1 ||
                    pageNumber === pagination.totalPages ||
                    (pageNumber >= filters.page - 1 && pageNumber <= filters.page + 1)
                  ) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => handlePageChange(pageNumber)}
                        className={`px-4 py-2 border rounded-md ${
                          filters.page === pageNumber
                            ? 'bg-orange-500 text-white border-orange-500'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  } else if (
                    pageNumber === filters.page - 2 ||
                    pageNumber === filters.page + 2
                  ) {
                    return <span key={pageNumber} className="px-2 py-2">...</span>;
                  }
                  return null;
                })}
                
                <button
                  onClick={() => handlePageChange(filters.page + 1)}
                  disabled={filters.page === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sau
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Không tìm thấy món ăn</h3>
            <p className="text-gray-600">Hãy thử thay đổi bộ lọc tìm kiếm</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;