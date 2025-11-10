import React from 'react';
import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex items-center space-x-4 p-4 border-b border-gray-200">
      <img 
        src={item.ImageUrl || '/api/placeholder/80/80'} 
        alt={item.FoodName}
        className="w-16 h-16 object-cover rounded-lg"
      />
      
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-800">{item.FoodName}</h3>
        <p className="text-orange-500 font-bold">
          {new Intl.NumberFormat('vi-VN', { 
            style: 'currency', 
            currency: 'VND' 
          }).format(item.Price)}
        </p>
      </div>

      <div className="flex items-center space-x-3">
        <button
          onClick={() => updateQuantity(item.FoodID, item.quantity - 1)}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        
        <span className="text-lg font-semibold w-8 text-center">{item.quantity}</span>
        
        <button
          onClick={() => updateQuantity(item.FoodID, item.quantity + 1)}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
      </div>

      <div className="text-right">
        <p className="text-lg font-bold text-gray-800">
          {new Intl.NumberFormat('vi-VN', { 
            style: 'currency', 
            currency: 'VND' 
          }).format(item.Price * item.quantity)}
        </p>
        <button
          onClick={() => removeFromCart(item.FoodID)}
          className="text-red-500 hover:text-red-700 text-sm mt-1 transition-colors"
        >
          Xóa
        </button>
      </div>
    </div>
  );
};

export default CartItem;