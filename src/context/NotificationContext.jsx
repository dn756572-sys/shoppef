import React, { createContext, useContext, useReducer, useRef, useEffect } from 'react';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';

const NotificationContext = createContext();

// Action Types
const NOTIFICATION_ACTIONS = {
  ADD: 'ADD_NOTIFICATION',
  REMOVE: 'REMOVE_NOTIFICATION',
  MARK_AS_READ: 'MARK_AS_READ',
  MARK_ALL_AS_READ: 'MARK_ALL_AS_READ',
  CLEAR_ALL: 'CLEAR_ALL'
};

// Reducer
const notificationReducer = (state, action) => {
  switch (action.type) {
    case NOTIFICATION_ACTIONS.ADD:
      return {
        ...state,
        notifications: [action.payload, ...state.notifications]
      };

    case NOTIFICATION_ACTIONS.REMOVE:
      return {
        ...state,
        notifications: state.notifications.filter(notif => notif.id !== action.payload)
      };

    case NOTIFICATION_ACTIONS.MARK_AS_READ:
      return {
        ...state,
        notifications: state.notifications.map(notif =>
          notif.id === action.payload ? { ...notif, read: true } : notif
        )
      };

    case NOTIFICATION_ACTIONS.MARK_ALL_AS_READ:
      return {
        ...state,
        notifications: state.notifications.map(notif => ({ ...notif, read: true }))
      };

    case NOTIFICATION_ACTIONS.CLEAR_ALL:
      return {
        ...state,
        notifications: []
      };

    default:
      return state;
  }
};

const initialState = {
  notifications: [],
  socket: null
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [state, dispatch] = useReducer(notificationReducer, initialState);
  const { user } = useAuth();
  const nextId = useRef(1);
  const socketRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection only if user exists and socket not already connected
    if (user && !socketRef.current) {
      console.log('🔌 Connecting to Socket.io...');
      
      try {
        // 🔧 SỬA QUAN TRỌNG: Cấu hình Socket.io đúng cách
        socketRef.current = io('http://localhost:5000', {
          transports: ['websocket', 'polling'], // Thêm polling fallback
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          timeout: 10000
        });
        
        // Socket event listeners
        socketRef.current.on('connect', () => {
          console.log('✅ Connected to Socket.io successfully');
          
          // Join user room after connection is established
          if (user.UserID) {
            socketRef.current.emit('join-user-room', user.UserID);
          }
        });

        socketRef.current.on('connect_error', (error) => {
          console.error('❌ Socket.io connection error:', error);
          // 🔧 SỬA: Không hiển thị lỗi cho user, chỉ log
        });

        socketRef.current.on('disconnect', (reason) => {
          console.log('🔌 Socket.io disconnected:', reason);
        });

        // 🔧 SỬA: Thêm các event listeners thực tế từ backend
        socketRef.current.on('new-order', (orderData) => {
          console.log('📦 New order notification:', orderData);
          if (user.Role === 'admin') {
            addNotification({
              type: 'info',
              title: 'Đơn hàng mới',
              message: `Có đơn hàng mới #${orderData.OrderID} từ ${orderData.CustomerName}`,
              timestamp: new Date(),
              orderId: orderData.OrderID
            });
          }
        });

        socketRef.current.on('order-status-updated', (data) => {
          console.log('🔄 Order status updated:', data);
          addNotification({
            type: 'info',
            title: 'Cập nhật đơn hàng',
            message: `Đơn hàng #${data.OrderID} đã được cập nhật trạng thái: ${data.Status}`,
            timestamp: new Date(),
            orderId: data.OrderID
          });
        });

        socketRef.current.on('new-message', (messageData) => {
          console.log('💬 New message notification:', messageData);
          addNotification({
            type: 'info',
            title: 'Tin nhắn mới',
            message: `Bạn có tin nhắn mới từ ${messageData.SenderName}`,
            timestamp: new Date()
          });
        });

        // Fallback notifications for demo
        socketRef.current.on('notification', (notification) => {
          console.log('🔔 General notification:', notification);
          addNotification({
            type: notification.type || 'info',
            title: notification.title || 'Thông báo',
            message: notification.message,
            timestamp: new Date()
          });
        });

      } catch (error) {
        console.error('💥 Error initializing socket:', error);
      }
    }

    return () => {
      // Cleanup socket connection when component unmounts or user changes
      if (socketRef.current) {
        console.log('🔌 Disconnecting Socket.io...');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [user]); // Re-run when user changes

  const addNotification = (notification) => {
    const newNotification = {
      id: nextId.current++,
      timestamp: new Date(),
      read: false,
      ...notification
    };

    dispatch({
      type: NOTIFICATION_ACTIONS.ADD,
      payload: newNotification
    });

    // Auto remove after 10 seconds for certain types
    if (notification.type === 'success' || notification.type === 'info') {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, 10000);
    }
  };

  const removeNotification = (id) => {
    dispatch({
      type: NOTIFICATION_ACTIONS.REMOVE,
      payload: id
    });
  };

  const markAsRead = (id) => {
    dispatch({
      type: NOTIFICATION_ACTIONS.MARK_AS_READ,
      payload: id
    });
  };

  const markAllAsRead = () => {
    dispatch({
      type: NOTIFICATION_ACTIONS.MARK_ALL_AS_READ
    });
  };

  const clearAll = () => {
    dispatch({
      type: NOTIFICATION_ACTIONS.CLEAR_ALL
    });
  };

  const getUnreadCount = () => {
    return state.notifications.filter(notif => !notif.read).length;
  };

  // Helper methods for different notification types
  const showSuccess = (message, title = 'Thành công') => {
    addNotification({
      type: 'success',
      title,
      message
    });
  };

  const showError = (message, title = 'Lỗi') => {
    addNotification({
      type: 'error',
      title,
      message
    });
  };

  const showWarning = (message, title = 'Cảnh báo') => {
    addNotification({
      type: 'warning',
      title,
      message
    });
  };

  const showInfo = (message, title = 'Thông tin') => {
    addNotification({
      type: 'info',
      title,
      message
    });
  };

  const showOrderNotification = (orderId, status) => {
    let message = '';
    let type = 'info';
    
    switch (status) {
      case 'confirmed':
        message = `Đơn hàng #${orderId} đã được xác nhận`;
        type = 'success';
        break;
      case 'shipping':
        message = `Đơn hàng #${orderId} đang được giao`;
        type = 'info';
        break;
      case 'delivered':
        message = `Đơn hàng #${orderId} đã được giao thành công`;
        type = 'success';
        break;
      case 'cancelled':
        message = `Đơn hàng #${orderId} đã bị hủy`;
        type = 'error';
        break;
      default:
        message = `Cập nhật trạng thái đơn hàng #${orderId}`;
    }

    addNotification({
      type,
      title: 'Cập nhật đơn hàng',
      message,
      orderId
    });
  };

  const value = {
    notifications: state.notifications,
    unreadCount: getUnreadCount(),
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    showOrderNotification,
    socket: socketRef.current
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};