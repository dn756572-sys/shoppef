import axios from 'axios';

// 🔥 SỬA QUAN TRỌNG: Đổi port từ 3000 thành 5000 để khớp với backend
const BASE_URL = 'http://localhost:5000/api';

export const authAPI = axios.create({
  baseURL: BASE_URL,
});

export const api = axios.create({
  baseURL: BASE_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Redirect to login with return url
      const currentPath = window.location.pathname + window.location.search;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = `/login?returnUrl=${encodeURIComponent(currentPath)}`;
      }
    }
    
    if (error.response?.status === 403) {
      // Redirect to home if not admin trying to access admin routes
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/';
      }
    }
    
    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error);
      // You can show a network error notification here
    }
    
    return Promise.reject(error);
  }
);

// Helper function for API calls với fetch thay vì axios
export const apiCall = async (endpoint, data = null, id = null, method = null) => {
  try {
    let url = typeof endpoint === 'function' ? endpoint(id) : endpoint;
    
    // 🔥 SỬA: Đảm bảo URL đầy đủ với base URL
    if (!url.startsWith('http')) {
      url = `${BASE_URL}${url}`;
    }
    
    let options = {
      method: method || (data ? 'POST' : 'GET'),
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const token = localStorage.getItem('token');
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    // 🔥 SỬA QUAN TRỌNG: Xử lý query parameters đúng cách
    if (data && options.method === 'GET') {
      const params = new URLSearchParams();
      Object.keys(data).forEach(key => {
        // 🔥 Đảm bảo giá trị không phải là null/undefined
        if (data[key] !== null && data[key] !== undefined) {
          params.append(key, data[key].toString());
        }
      });
      url += `?${params.toString()}`;
    } else if (data && options.method !== 'GET') {
      options.body = JSON.stringify(data);
    }

    console.log(`🔄 API Call: ${options.method} ${url}`, data);

    const response = await fetch(url, options);
    
    // 🔥 SỬA QUAN TRỌNG: Kiểm tra response trước khi parse JSON
    if (!response.ok) {
      console.error(`💥 HTTP Error: ${response.status} ${response.statusText}`);
      
      // Nếu là 404, trả về lỗi rõ ràng
      if (response.status === 404) {
        return {
          success: false,
          message: `Endpoint không tồn tại: ${url}`
        };
      }
      
      // Thử đọc response text thay vì JSON
      try {
        const errorText = await response.text();
        console.error('📝 Error response text:', errorText);
        
        if (errorText) {
          try {
            const errorJson = JSON.parse(errorText);
            return {
              success: false,
              message: errorJson.message || `HTTP error! status: ${response.status}`,
              error: errorJson.error
            };
          } catch {
            return {
              success: false,
              message: errorText || `HTTP error! status: ${response.status}`
            };
          }
        }
      } catch (textError) {
        console.error('💥 Error reading error response:', textError);
      }
      
      return {
        success: false,
        message: `HTTP error! status: ${response.status}`
      };
    }

    // Chỉ parse JSON nếu response ok
    const result = await response.json();
    console.log(`📝 API Response:`, result);
    return result;
    
  } catch (error) {
    console.error('💥 API Call Error:', error);
    return {
      success: false,
      message: error.message || 'Network error occurred'
    };
  }
};

// Auth API functions
export const authEndpoints = {
  login: '/auth/login',
  register: '/auth/register',
  getProfile: '/auth/me',
  changePassword: '/auth/change-password',
  updateProfile: '/users/profile'
};

// 🔥 SỬA QUAN TRỌNG: Cập nhật Admin API endpoints cho khớp với backend routes
export const adminEndpoints = {
  // Dashboard - KHỚP VỚI adminRoutes.js
  getDashboard: '/admin/dashboard',
  getDashboardStats: '/admin/dashboard/stats',
  exportReport: '/admin/reports/export',
  
  // Test endpoints
  test: '/admin/test',
  health: '/admin/health',
  
  // Foods - KHỚP VỚI adminFoodsRoutes.js
  getFoods: '/admin/foods',
  createFood: '/admin/foods',
  updateFood: (id) => `/admin/foods/${id}`,
  deleteFood: (id) => `/admin/foods/${id}`,
  
  // Categories
  getCategories: '/admin/foods/categories',
  
  // Orders - KHỚP VỚI adminOrdersRoutes.js
  getOrders: '/admin/orders',
  getOrder: (id) => `/admin/orders/${id}`,
  updateOrderStatus: (id) => `/admin/orders/${id}/status`,
  getOrderStats: '/admin/orders/stats',
  deleteOrder: (id) => `/admin/orders/${id}`,
  
  // Users - KHỚP VỚI adminUsersRoutes.js
  getUsers: '/admin/users',
  getUser: (id) => `/admin/users/${id}`,
  updateUser: (id) => `/admin/users/${id}`,
  deleteUser: (id) => `/admin/users/${id}`,
  toggleUserStatus: (id) => `/admin/users/${id}/status`,
  
  // Vouchers - KHỚP VỚI adminVouchersRoutes.js
  getVouchers: '/admin/vouchers',
  createVoucher: '/admin/vouchers',
  updateVoucher: (id) => `/admin/vouchers/${id}`,
  deleteVoucher: (id) => `/admin/vouchers/${id}`,
  
  // Ratings - KHỚP VỚI adminRatingsRoutes.js
  getRatings: '/admin/ratings',
  deleteRating: (id) => `/admin/ratings/${id}`,
  
  // Reports
  getSalesReport: '/admin/reports/sales',
  getUserReport: '/admin/reports/users'
};

// Food API functions
export const foodEndpoints = {
  getFoods: '/foods',
  getFood: (id) => `/foods/${id}`,
  getFoodRatings: (id) => `/ratings/food/${id}`,
  createRating: '/ratings'
};

// Order API functions
export const orderEndpoints = {
  getOrders: '/orders',
  getOrder: (id) => `/orders/${id}`,
  createOrder: '/orders',
  cancelOrder: (id) => `/orders/${id}/cancel`,
  getOrderHistory: '/orders/history'
};

// User API functions
export const userEndpoints = {
  getProfile: '/users/profile',
  updateProfile: '/users/profile',
  changePassword: '/users/change-password'
};

// Voucher API functions
export const voucherEndpoints = {
  getVouchers: '/vouchers',
  validateVoucher: (code) => `/vouchers/validate/${code}`,
  applyVoucher: '/vouchers/apply'
};

// Rating API functions
export const ratingEndpoints = {
  getRatings: '/ratings',
  createRating: '/ratings',
  updateRating: (id) => `/ratings/${id}`,
  deleteRating: (id) => `/ratings/${id}`
};