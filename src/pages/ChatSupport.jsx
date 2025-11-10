import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

const ChatSupport = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatList, setChatList] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchChatList();
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchChatList = async () => {
    try {
      const response = await api.get('/chat/list');
      setChatList(response.data);
    } catch (error) {
      console.error('Error fetching chat list:', error);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      setLoading(true);
      const response = await api.get(`/chat/${otherUserId}`);
      setMessages(response.data);
      setSelectedChat(otherUserId);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    const messageToSend = {
      ReceiverID: selectedChat,
      MessageText: newMessage.trim()
    };

    // Optimistically add message
    const optimisticMessage = {
      MessageID: Date.now(),
      SenderID: user.UserID,
      ReceiverID: selectedChat,
      MessageText: newMessage.trim(),
      SenderName: user.FullName,
      SentAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage('');
    setLoading(true);

    try {
      await api.post('/chat', messageToSend);
      // Refresh messages to get actual data from server
      fetchMessages(selectedChat);
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg.MessageID !== optimisticMessage.MessageID));
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Hỗ trợ trực tuyến</h1>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-4 h-96">
            {/* Chat List */}
            <div className="md:col-span-1 border-r border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900">Tin nhắn</h2>
              </div>
              <div className="overflow-y-auto h-80">
                {chatList.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {chatList.map(chat => (
                      <button
                        key={chat.UserID}
                        onClick={() => fetchMessages(chat.UserID)}
                        className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                          selectedChat === chat.UserID ? 'bg-orange-50 border-r-2 border-orange-500' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {chat.FullName?.charAt(0) || 'U'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {chat.FullName || 'Người dùng'}
                            </p>
                            <p className="text-sm text-gray-500 truncate">
                              {chat.LastMessage || 'Bắt đầu cuộc trò chuyện...'}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-gray-500">Chưa có cuộc trò chuyện nào</p>
                  </div>
                )}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="md:col-span-3 flex flex-col">
              {selectedChat ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="font-semibold text-gray-900">
                      {chatList.find(chat => chat.UserID === selectedChat)?.FullName || 'Người dùng'}
                    </h3>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                    {loading && messages.length === 0 ? (
                      <div className="flex justify-center items-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map((message, index) => {
                          const showDate = index === 0 || 
                            new Date(message.SentAt).toDateString() !== 
                            new Date(messages[index - 1].SentAt).toDateString();

                          return (
                            <div key={message.MessageID || index}>
                              {/* Date Separator */}
                              {showDate && (
                                <div className="flex justify-center my-4">
                                  <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                                    {formatDate(message.SentAt)}
                                  </span>
                                </div>
                              )}

                              {/* Message */}
                              <div
                                className={`flex ${message.SenderID === user.UserID ? 'justify-end' : 'justify-start'}`}
                              >
                                <div
                                  className={`max-w-xs lg:max-w-md rounded-lg px-4 py-2 ${
                                    message.SenderID === user.UserID
                                      ? 'bg-orange-500 text-white rounded-br-none'
                                      : 'bg-white text-gray-800 rounded-bl-none border'
                                  }`}
                                >
                                  <p className="text-sm">{message.MessageText}</p>
                                  <p className="text-xs opacity-70 mt-1">
                                    {formatTime(message.SentAt)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>

                  {/* Message Input */}
                  <form onSubmit={handleSendMessage} className="p-4 border-t">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Nhập tin nhắn..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        disabled={loading}
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim() || loading}
                        className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Gửi
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Chọn một cuộc trò chuyện</h3>
                    <p className="text-gray-600">Bắt đầu trò chuyện bằng cách chọn từ danh sách bên trái</p>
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

export default ChatSupport;