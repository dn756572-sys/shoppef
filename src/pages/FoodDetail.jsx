import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';

const FoodDetail = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [food, setFood] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [ratingForm, setRatingForm] = useState({
    RatingValue: 5,
    Comment: ''
  });
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    fetchFoodDetail();
    fetchRatings();
  }, [id]);

  const fetchFoodDetail = async () => {
    try {
      const response = await api.get(`/foods/${id}`);
      setFood(response.data);
    } catch (error) {
      console.error('Error fetching food detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await api.get(`/ratings/food/${id}`);
      // SỬA: Đảm bảo ratings luôn là mảng, kể cả khi response.data.ratings là undefined
      setRatings(response.data?.ratings || []);
    } catch (error) {
      console.error('Error fetching ratings:', error);
      // SỬA: Đặt ratings thành mảng rỗng khi có lỗi
      setRatings([]);
    }
  };

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(food);
    }
    alert(`Đã thêm ${quantity} ${food.FoodName} vào giỏ hàng!`);
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Bạn cần đăng nhập để đánh giá');
      return;
    }

    setSubmittingRating(true);
    try {
      await api.post('/ratings', {
        FoodID: parseInt(id),
        ...ratingForm
      });
      
      setRatingForm({ RatingValue: 5, Comment: '' });
      fetchRatings(); // Refresh ratings
      fetchFoodDetail(); // Refresh average rating
      alert('Cảm ơn bạn đã đánh giá!');
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Có lỗi xảy ra khi gửi đánh giá');
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-md p-8 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-300 h-96 rounded-lg"></div>
              <div className="space-y-4">
                <div className="bg-gray-300 h-8 rounded"></div>
                <div className="bg-gray-300 h-6 rounded w-3/4"></div>
                <div className="bg-gray-300 h-20 rounded"></div>
                <div className="bg-gray-300 h-12 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Không tìm thấy món ăn</h1>
          <Link to="/menu" className="text-orange-500 hover:underline">
            Quay lại thực đơn
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex mb-8" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2 text-sm text-gray-600">
            <li>
              <Link to="/" className="hover:text-orange-500">Trang chủ</Link>
            </li>
            <li>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </li>
            <li>
              <Link to="/menu" className="hover:text-orange-500">Thực đơn</Link>
            </li>
            <li>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </li>
            <li className="text-gray-900 font-medium">{food.FoodName}</li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Food Image */}
            <div>
              <img 
                src={food.ImageUrl || '/api/placeholder/500/500'} 
                alt={food.FoodName}
                className="w-full h-96 object-cover rounded-lg"
              />
            </div>

            {/* Food Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{food.FoodName}</h1>
                <div className="flex items-center space-x-4 mb-4">
                  <RatingStars 
                    rating={food.AverageRating || 0} 
                    totalRatings={food.TotalRatings || 0}
                    size="large"
                  />
                  <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {food.CategoryName}
                  </span>
                </div>
                <p className="text-3xl font-bold text-orange-500 mb-4">
                  {new Intl.NumberFormat('vi-VN', { 
                    style: 'currency', 
                    currency: 'VND' 
                  }).format(food.Price)}
                </p>
              </div>

              <p className="text-gray-600 leading-relaxed">{food.Description}</p>

              {/* Quantity and Add to Cart */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </button>
                  
                  <span className="text-xl font-semibold w-8 text-center">{quantity}</span>
                  
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-orange-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>Thêm vào giỏ hàng</span>
                </button>
              </div>

              {/* Additional Info */}
              <div className="border-t border-gray-200 pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Còn hàng</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Giao hàng nhanh</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t border-gray-200">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('description')}
                className={`flex-1 py-4 px-6 text-center font-semibold ${
                  activeTab === 'description'
                    ? 'text-orange-500 border-b-2 border-orange-500'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Mô tả
              </button>
              <button
                onClick={() => setActiveTab('ratings')}
                className={`flex-1 py-4 px-6 text-center font-semibold ${
                  activeTab === 'ratings'
                    ? 'text-orange-500 border-b-2 border-orange-500'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {/* SỬA: Sử dụng ratings?.length để tránh lỗi undefined */}
                Đánh giá ({ratings?.length || 0})
              </button>
            </div>

            <div className="p-6">
              {activeTab === 'description' && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Chi tiết món ăn</h3>
                  <p className="text-gray-600 leading-relaxed">{food.Description}</p>
                </div>
              )}

              {activeTab === 'ratings' && (
                <div className="space-y-6">
                  {/* Rating Form */}
                  {user && (
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold mb-4">Đánh giá của bạn</h3>
                      <form onSubmit={handleSubmitRating} className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-700">Đánh giá:</span>
                          <div className="flex space-x-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRatingForm(prev => ({ ...prev, RatingValue: star }))}
                                className="text-2xl focus:outline-none"
                              >
                                {star <= ratingForm.RatingValue ? '⭐' : '☆'}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <textarea
                            value={ratingForm.Comment}
                            onChange={(e) => setRatingForm(prev => ({ ...prev, Comment: e.target.value }))}
                            placeholder="Chia sẻ cảm nhận của bạn về món ăn này..."
                            rows="4"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            required
                          />
                        </div>
                        
                        <button
                          type="submit"
                          disabled={submittingRating}
                          className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 transition-colors disabled:opacity-50"
                        >
                          {submittingRating ? 'Đang gửi...' : 'Gửi đánh giá'}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Ratings List */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">
                      {/* SỬA: Sử dụng ratings?.length để tránh lỗi undefined */}
                      Đánh giá từ khách hàng ({ratings?.length || 0})
                    </h3>
                    
                    {/* SỬA: Kiểm tra ratings?.length thay vì ratings.length */}
                    {ratings?.length > 0 ? (
                      <div className="space-y-4">
                        {ratings.map(rating => (
                          <div key={rating.RatingID} className="border-b border-gray-200 pb-4 last:border-b-0">
                            <div className="flex items-center space-x-4 mb-2">
                              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                                <span className="text-orange-500 font-semibold">
                                  {rating.FullName?.charAt(0) || 'U'}
                                </span>
                              </div>
                              <div>
                                <p className="font-semibold">{rating.FullName || 'Ẩn danh'}</p>
                                <RatingStars rating={rating.RatingValue} showCount={false} />
                              </div>
                              <span className="text-sm text-gray-500 ml-auto">
                                {new Date(rating.CreatedAt).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                            <p className="text-gray-600">{rating.Comment}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-600 text-center py-8">
                        Chưa có đánh giá nào cho món ăn này.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodDetail;