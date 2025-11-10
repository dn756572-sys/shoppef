import React, { useState, useEffect } from 'react';
import { adminEndpoints, apiCall } from '../utils/api';

const ManageRatings = () => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRating, setSelectedRating] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await apiCall(adminEndpoints.getRatings);
      
      console.log('⭐ Ratings result:', result);
      
      if (result.success) {
        const ratingsData = result.data?.ratings || result.data || [];
        setRatings(Array.isArray(ratingsData) ? ratingsData : []);
      } else {
        console.log('🔄 Admin ratings endpoint not available, using fallback...');
        setRatings([]);
        setError(result.message || 'Không thể tải danh sách đánh giá');
      }
    } catch (error) {
      console.error('Error fetching ratings:', error);
      setError('Có lỗi xảy ra khi tải danh sách đánh giá');
      setRatings([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteRating = async (ratingId) => {
    if (!window.confirm('Bạn có chắc muốn xóa đánh giá này?')) return;

    try {
      const result = await apiCall(
        adminEndpoints.deleteRating(ratingId), 
        null, 
        null, 
        'DELETE'
      );
      
      if (result.success) {
        setRatings(ratings.filter(rating => rating.RatingID !== ratingId));
        setSelectedRating(null);
      } else {
        alert(result.message || 'Có lỗi xảy ra khi xóa đánh giá');
      }
    } catch (error) {
      console.error('Error deleting rating:', error);
      alert('Có lỗi xảy ra khi xóa đánh giá');
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.783.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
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
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Quản lý Đánh giá</h1>
        <p className="text-gray-600 mt-2">Tổng số: {ratings.length} đánh giá</p>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-red-800">{error}</span>
              <button 
                onClick={fetchRatings}
                className="ml-auto text-red-800 hover:text-red-900 font-medium"
              >
                Thử lại
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ratings List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Tất cả đánh giá</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {ratings.map(rating => (
                <div
                  key={rating.RatingID}
                  className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setSelectedRating(rating)}
                >
                  <div className="flex items-start space-x-4">
                    <img 
                      src={rating.FoodImage || '/api/placeholder/60/60'} 
                      alt={rating.FoodName}
                      className="w-16 h-16 object-cover rounded-lg bg-gray-200"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iMzAiIHk9IjMwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiM5YzljOWMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5ObyBJbWFnZTwvdGV4dD48L3N2Zz4=';
                      }}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900">{rating.FoodName || 'Unknown Food'}</h3>
                        <div className="flex items-center space-x-2">
                          {renderStars(rating.RatingValue || 0)}
                          <span className="text-sm text-gray-500">({rating.RatingValue || 0}.0)</span>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">
                        {rating.Comment || 'Không có bình luận'}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">
                          Bởi {rating.FullName || rating.UserName || 'Ẩn danh'}
                        </span>
                        <span className="text-sm text-gray-500">
                          {rating.CreatedAt ? new Date(rating.CreatedAt).toLocaleDateString('vi-VN') : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {ratings.length === 0 && !loading && (
              <div className="p-8 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                <p className="text-gray-500">Chưa có đánh giá nào</p>
              </div>
            )}
          </div>
        </div>

        {/* Rating Details */}
        <div className="lg:col-span-1">
          {selectedRating ? (
            <div className="bg-white rounded-lg shadow-md sticky top-6">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Chi tiết đánh giá</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="text-center">
                    <img 
                      src={selectedRating.FoodImage || '/api/placeholder/120/120'} 
                      alt={selectedRating.FoodName}
                      className="w-24 h-24 object-cover rounded-lg mx-auto mb-3 bg-gray-200"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjYwIiB5PSI2MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOWM5YzljIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+';
                      }}
                    />
                    <h3 className="font-semibold text-gray-900">{selectedRating.FoodName || 'Unknown Food'}</h3>
                    <div className="flex justify-center items-center space-x-1 mt-1">
                      {renderStars(selectedRating.RatingValue || 0)}
                      <span className="text-sm text-gray-600 ml-1">
                        ({(selectedRating.RatingValue || 0).toFixed(1)}/5)
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Nội dung đánh giá</h4>
                    <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                      {selectedRating.Comment || 'Không có bình luận'}
                    </p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Người đánh giá:</span>
                      <span className="font-medium">
                        {selectedRating.FullName || selectedRating.UserName || 'Ẩn danh'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Ngày đánh giá:</span>
                      <span>
                        {selectedRating.CreatedAt ? new Date(selectedRating.CreatedAt).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <button
                      onClick={() => deleteRating(selectedRating.RatingID)}
                      className="w-full bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors"
                    >
                      Xóa đánh giá
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <p className="text-gray-500">Chọn một đánh giá để xem chi tiết</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageRatings;