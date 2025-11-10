import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { authEndpoints, apiCall } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        console.log('🔐 Token found, checking profile...');
        await checkProfile();
      } else {
        console.log('🔐 No token found');
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const checkProfile = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await apiCall(authEndpoints.getProfile);
      
      console.log('👤 Profile check result:', result);
      
      if (result.success && result.data) {
        let userData;
        
        // Xử lý các cấu trúc response khác nhau
        if (result.data.user) {
          userData = result.data.user;
        } else if (result.data.data) {
          userData = result.data.data;
        } else {
          userData = result.data;
        }

        // Đảm bảo user có Role và các trường cần thiết
        if (userData) {
          const normalizedUser = {
            UserID: userData.UserID || userData.id || userData.userId,
            FullName: userData.FullName || userData.fullName || userData.name || '',
            Email: userData.Email || userData.email || '',
            Phone: userData.Phone || userData.phone || '',
            Address: userData.Address || userData.address || '',
            Role: userData.Role || userData.role || 'customer',
            IsActive: userData.IsActive !== undefined ? userData.IsActive : true,
            CreatedAt: userData.CreatedAt || userData.createdAt,
            ...userData
          };
          
          setUser(normalizedUser);
          console.log('✅ User set successfully:', normalizedUser);
          setError('');
        } else {
          console.warn('⚠️ Invalid user data structure');
          handleAuthError('Dữ liệu người dùng không hợp lệ');
        }
      } else {
        console.log('❌ Profile check failed:', result.message);
        handleAuthError(result.message || 'Không thể tải thông tin người dùng');
      }
    } catch (error) {
      console.error('💥 Profile check error:', error);
      handleAuthError(error.message || 'Lỗi kết nối khi tải thông tin người dùng');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthError = (errorMessage) => {
    console.log('🔄 Handling auth error:', errorMessage);
    setError(errorMessage);
    localStorage.removeItem('token');
    setUser(null);
  };

  const login = async (email, password) => {
    try {
      setError('');
      setLoading(true);
      
      console.log('🔄 Attempting login with:', { email });
      
      const result = await apiCall(authEndpoints.login, { 
        Email: email,
        Password: password
      });
      
      console.log('📝 Login API response:', result);
      
      if (result.success) {
        let token, userData;
        
        // Xử lý các cấu trúc response khác nhau
        if (result.data && result.data.token) {
          token = result.data.token;
          userData = result.data.user || result.data.data;
        } 
        else if (result.token) {
          token = result.token;
          userData = result.data?.user || result.data;
        }
        else if (result.data && result.data.accessToken) {
          token = result.data.accessToken;
          userData = result.data.user;
        }
        else if (result.data) {
          userData = result.data;
          token = result.data.token || result.data.accessToken;
        }

        console.log('🔑 Extracted token:', !!token);
        console.log('👤 Extracted user data:', userData);

        if (token) {
          localStorage.setItem('token', token);
          console.log('✅ Token saved to localStorage');
        }

        if (userData) {
          // Chuẩn hóa dữ liệu user
          const normalizedUser = {
            UserID: userData.UserID || userData.id || userData.userId,
            FullName: userData.FullName || userData.fullName || userData.name || '',
            Email: userData.Email || userData.email || '',
            Phone: userData.Phone || userData.phone || '',
            Address: userData.Address || userData.address || '',
            Role: userData.Role || userData.role || 'customer',
            IsActive: userData.IsActive !== undefined ? userData.IsActive : true,
            CreatedAt: userData.CreatedAt || userData.createdAt,
            ...userData
          };
          
          setUser(normalizedUser);
          console.log('✅ Login successful, user set:', normalizedUser);
          return { success: true, user: normalizedUser };
        } else {
          console.log('🔄 No user data in login response, fetching profile...');
          await checkProfile();
          return { success: true };
        }
      } else {
        const errorMsg = result.message || 'Đăng nhập thất bại';
        console.log('❌ Login failed:', errorMsg);
        setError(errorMsg);
        return { 
          success: false, 
          message: errorMsg 
        };
      }
    } catch (error) {
      console.error('💥 Login error:', error);
      const errorMsg = error.message || 'Đăng nhập thất bại';
      setError(errorMsg);
      return { 
        success: false, 
        message: errorMsg 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setError('');
      setLoading(true);
      
      console.log('🔄 Attempting registration with:', { 
        email: userData.Email, 
        name: userData.FullName 
      });
      
      const result = await apiCall(authEndpoints.register, userData);
      
      console.log('📝 Register result:', result);
      
      if (result.success) {
        let token, userDataResponse;
        
        // Xử lý các cấu trúc response khác nhau
        if (result.data && result.data.token) {
          token = result.data.token;
          userDataResponse = result.data.user || result.data.data;
        } else if (result.token) {
          token = result.token;
          userDataResponse = result.data?.user || result.data;
        } else if (result.data && result.data.accessToken) {
          token = result.data.accessToken;
          userDataResponse = result.data.user;
        } else if (result.data) {
          userDataResponse = result.data;
          token = result.data.token || result.data.accessToken;
        }

        if (token) {
          localStorage.setItem('token', token);
          console.log('✅ Registration token saved');
        }

        if (userDataResponse) {
          const normalizedUser = {
            UserID: userDataResponse.UserID || userDataResponse.id || userDataResponse.userId,
            FullName: userDataResponse.FullName || userDataResponse.fullName || userDataResponse.name || '',
            Email: userDataResponse.Email || userDataResponse.email || '',
            Phone: userDataResponse.Phone || userDataResponse.phone || '',
            Address: userDataResponse.Address || userDataResponse.address || '',
            Role: userDataResponse.Role || userDataResponse.role || 'customer',
            IsActive: userDataResponse.IsActive !== undefined ? userDataResponse.IsActive : true,
            CreatedAt: userDataResponse.CreatedAt || userDataResponse.createdAt,
            ...userDataResponse
          };
          
          setUser(normalizedUser);
          console.log('✅ Registration successful, user:', normalizedUser);
          return { success: true, user: normalizedUser };
        } else {
          console.log('🔄 No user data in registration response, fetching profile...');
          await checkProfile();
          return { success: true };
        }
      } else {
        const errorMsg = result.message || 'Đăng ký thất bại';
        console.log('❌ Registration failed:', errorMsg);
        setError(errorMsg);
        return { 
          success: false, 
          message: errorMsg 
        };
      }
    } catch (error) {
      console.error('💥 Registration error:', error);
      const errorMsg = error.message || 'Đăng ký thất bại';
      setError(errorMsg);
      return { 
        success: false, 
        message: errorMsg 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      console.log('🚪 Logging out...');
      
      // Gọi API logout nếu có
      if (authEndpoints.logout) {
        await apiCall(authEndpoints.logout).catch(error => {
          console.log('⚠️ Logout API call failed, continuing with client-side logout:', error);
        });
      }
    } catch (error) {
      console.log('⚠️ Logout API error, continuing with client-side logout:', error);
    } finally {
      // Luôn thực hiện logout client-side
      localStorage.removeItem('token');
      setUser(null);
      setError('');
      console.log('✅ Logout completed');
    }
  };

  const updateProfile = async (profileData) => {
    try {
      setError('');
      setLoading(true);
      
      console.log('🔄 Updating profile with:', profileData);
      
      const result = await apiCall(authEndpoints.updateProfile, profileData);
      
      console.log('📝 Update profile result:', result);
      
      if (result.success && result.data) {
        const userData = result.data.user || result.data;
        const normalizedUser = {
          UserID: userData.UserID || userData.id || userData.userId || (user && user.UserID),
          FullName: userData.FullName || userData.fullName || userData.name || (user && user.FullName),
          Email: userData.Email || userData.email || (user && user.Email),
          Phone: userData.Phone || userData.phone || (user && user.Phone),
          Address: userData.Address || userData.address || (user && user.Address),
          Role: userData.Role || userData.role || (user && user.Role) || 'customer',
          IsActive: userData.IsActive !== undefined ? userData.IsActive : (user && user.IsActive) || true,
          CreatedAt: userData.CreatedAt || userData.createdAt || (user && user.CreatedAt),
          ...userData
        };
        
        setUser(normalizedUser);
        console.log('✅ Profile updated successfully:', normalizedUser);
        return { success: true, user: normalizedUser };
      } else {
        const errorMsg = result.message || 'Cập nhật thất bại';
        console.log('❌ Profile update failed:', errorMsg);
        setError(errorMsg);
        return { 
          success: false, 
          message: errorMsg 
        };
      }
    } catch (error) {
      console.error('💥 Update profile error:', error);
      const errorMsg = error.message || 'Cập nhật thất bại';
      setError(errorMsg);
      return { 
        success: false, 
        message: errorMsg 
      };
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError('');
  };

  const refreshAuth = async () => {
    console.log('🔄 Refreshing authentication...');
    await checkProfile();
  };

  // Tính toán isAdmin với useMemo để tối ưu hiệu suất
  const isAdmin = useMemo(() => {
    if (!user) {
      return false;
    }
    
    const userRole = user.Role || user.role;
    const adminCheck = userRole === 'admin' || userRole === 'Admin' || userRole === 'ADMIN';
    
    console.log('🔍 isAdmin check:', { 
      hasUser: !!user, 
      userRole, 
      isAdmin: adminCheck 
    });
    
    return adminCheck;
  }, [user]);

  // Tính toán isAuthenticated
  const isAuthenticated = useMemo(() => {
    return !!user && !!localStorage.getItem('token');
  }, [user]);

  const value = {
    // State
    user,
    loading,
    error,
    isAdmin,
    isAuthenticated,
    
    // Actions
    login,
    register,
    logout,
    updateProfile,
    clearError,
    refreshAuth,
    
    // Utilities
    checkProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;