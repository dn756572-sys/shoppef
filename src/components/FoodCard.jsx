import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import RatingStars from './RatingStars';

const FoodCard = ({ food }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(food);
  };

  // 🔧 SỬA: Hàm xử lý lỗi hình ảnh
  const handleImageError = (e) => {
    console.log('🖼️ FoodCard: Image load error, using fallback');
    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5YzljOWMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
    e.target.alt = 'Image not available';
  };

  // 🔧 SỬA: Hàm lấy image URL an toàn
  const getSafeImageUrl = () => {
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
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <Link to={`/food/${food.FoodID}`}>
        <img 
          src={getSafeImageUrl()}
          alt={food.FoodName || 'Food image'}
          className="w-full h-48 object-cover bg-gray-100 hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
          loading="lazy"
        />
      </Link>
      
      <div className="p-4">
        <Link to={`/food/${food.FoodID}`}>
          <h3 className="text-lg font-semibold text-gray-800 mb-2 hover:text-orange-500 transition-colors">
            {food.FoodName || 'Unnamed Food'}
          </h3>
        </Link>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {food.Description || 'Không có mô tả'}
        </p>
        
        <div className="flex items-center justify-between mb-3">
          <RatingStars 
            rating={food.AverageRating || 0} 
            totalRatings={food.TotalRatings || 0}
            size="small"
          />
          <span className="text-sm text-gray-500">
            {food.CategoryName || 'Uncategorized'}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-orange-500">
            {new Intl.NumberFormat('vi-VN', { 
              style: 'currency', 
              currency: 'VND' 
            }).format(food.Price || 0)}
          </span>
          
          <button
            onClick={handleAddToCart}
            disabled={!food.IsAvailable}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-1 ${
              food.IsAvailable 
                ? 'bg-orange-500 text-white hover:bg-orange-600' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span>{food.IsAvailable ? 'Thêm' : 'Hết hàng'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;