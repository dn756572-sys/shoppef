import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { NotificationProvider } from './context/NotificationContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatWidget from './components/ChatWidget'
import NotificationToast from './components/NotificationToast'
import UserRoutes from './routes/UserRoutes'
import AdminRoutes from './routes/AdminRoutes'
import './index.css'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NotificationProvider>
          <div className="min-h-screen flex flex-col">
            {/* Hiển thị Navbar chỉ khi KHÔNG ở trang admin */}
            <Routes>
              <Route path="/admin/*" element={null} />
              <Route path="*" element={<Navbar />} />
            </Routes>
            
            <main className="flex-grow">
              {/* 🔥 SỬA QUAN TRỌNG: Sử dụng trực tiếp AdminRoutes */}
              <AdminRoutes />
              <UserRoutes />
            </main>

            {/* Hiển thị Footer chỉ khi KHÔNG ở trang admin */}
            <Routes>
              <Route path="/admin/*" element={null} />
              <Route path="*" element={<Footer />} />
            </Routes>
            
            {/* Global Components */}
            <ChatWidget />
            <NotificationToast />
          </div>
        </NotificationProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App