import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';

const Home = () => {
  const [featuredFoods, setFeaturedFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFeaturedFoods = async () => {
      try {
        setLoading(true);
        setError('');
        
        const response = await api.get('/foods?limit=6');
        console.log('📊 Home foods API response:', response.data);
        
        // 🔧 SỬA QUAN TRỌNG: Xử lý response structure đa dạng
        let foodsData = [];
        
        if (response.data && response.data.success !== undefined) {
          // Structure: { success: true, data: { foods: [...] } }
          foodsData = response.data.data?.foods || response.data.data || [];
        } else if (response.data && response.data.foods) {
          // Structure: { foods: [...] }
          foodsData = response.data.foods;
        } else if (Array.isArray(response.data)) {
          // Structure: [...]
          foodsData = response.data;
        } else if (response.data && Array.isArray(response.data.data)) {
          // Structure: { data: [...] }
          foodsData = response.data.data;
        } else {
          console.error('❌ Invalid foods response structure:', response.data);
          setError('Không thể tải danh sách món ăn');
          foodsData = [];
        }

        // 🔧 SỬA: Đảm bảo foodsData là mảng
        setFeaturedFoods(Array.isArray(foodsData) ? foodsData : []);
        
      } catch (error) {
        console.error('💥 Error fetching featured foods:', error);
        setError('Có lỗi xảy ra khi tải món ăn');
        setFeaturedFoods([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedFoods();
  }, []);

  // 🔧 SỬA: Hàm xử lý lỗi hình ảnh
  const handleImageError = (e) => {
    console.log('🖼️ Image load error, using fallback');
    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5YzljOWMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
    e.target.alt = 'Image not available';
  };

  // 🔧 SỬA: Hàm lấy image URL an toàn
  const getSafeImageUrl = (food) => {
    if (!food.ImageUrl) {
      return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5YzljOWMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
    }
    
    // Kiểm tra nếu là URL hợp lệ
    if (food.ImageUrl.startsWith('http') || food.ImageUrl.startsWith('/')) {
      return food.ImageUrl;
    }
    
    // Nếu là đường dẫn local, thử từ public folder
    return `/${food.ImageUrl}`;
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">Đồ ăn ngon, giao tận nơi</h1>
          <p className="text-xl mb-8">Khám phá hàng ngàn món ăn đa dạng từ các nhà hàng uy tín</p>
          <Link 
            to="/menu" 
            className="bg-white text-orange-500 px-8 py-3 rounded-full font-semibold text-lg hover:bg-gray-100 transition-colors"
          >
            Đặt ngay
          </Link>
        </div>
      </section>

      {/* Featured Foods Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Món ăn nổi bật</h2>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-center">
              <p className="text-red-800">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-2 text-red-800 hover:text-red-900 font-medium"
              >
                Thử lại
              </button>
            </div>
          )}
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
                  <div className="bg-gray-300 h-48 rounded-lg mb-4"></div>
                  <div className="bg-gray-300 h-4 rounded mb-2"></div>
                  <div className="bg-gray-300 h-4 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : featuredFoods.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredFoods.map(food => (
                <div key={food.FoodID} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <Link to={`/food/${food.FoodID}`}>
                    <img 
                      src={getSafeImageUrl(food)}
                      alt={food.FoodName || 'Food image'}
                      className="w-full h-48 object-cover bg-gray-100"
                      onError={handleImageError}
                      loading="lazy"
                    />
                  </Link>
                  <div className="p-4">
                    <h3 className="text-xl font-semibold mb-2">
                      {food.FoodName || 'Unnamed Food'}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {food.Description || 'Không có mô tả'}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-orange-500">
                        {new Intl.NumberFormat('vi-VN', { 
                          style: 'currency', 
                          currency: 'VND' 
                        }).format(food.Price || 0)}
                      </span>
                      <Link 
                        to={`/food/${food.FoodID}`}
                        className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        Xem chi tiết
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Không có món ăn nào</h3>
              <p className="text-gray-600">Hiện chưa có món ăn nào để hiển thị.</p>
            </div>
          )}

          {featuredFoods.length > 0 && (
            <div className="text-center mt-12">
              <Link 
                to="/menu" 
                className="bg-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
              >
                Xem tất cả món ăn
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Giao hàng nhanh</h3>
              <p className="text-gray-600">Giao hàng trong vòng 30 phút</p>
            </div>
            
            <div className="text-center">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">An toàn thực phẩm</h3>
              <p className="text-gray-600">Đảm bảo vệ sinh an toàn thực phẩm</p>
            </div>
            
            <div className="text-center">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Hỗ trợ 24/7</h3>
              <p className="text-gray-600">Đội ngũ hỗ trợ luôn sẵn sàng</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;