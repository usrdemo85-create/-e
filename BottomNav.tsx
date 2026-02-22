import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MessageCircle, User, ShoppingBag } from 'lucide-react';

export default function BottomNav() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 flex justify-between items-center z-50">
      <NavLink 
        to="/" 
        className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`}
      >
        <Home className="h-6 w-6" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Home</span>
      </NavLink>
      <NavLink 
        to="/products" 
        className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`}
      >
        <ShoppingBag className="h-6 w-6" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Shop</span>
      </NavLink>
      <NavLink 
        to="/chat" 
        className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`}
      >
        <MessageCircle className="h-6 w-6" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Chat</span>
      </NavLink>
      <NavLink 
        to="/profile" 
        className={({ isActive }) => `flex flex-col items-center space-y-1 ${isActive ? 'text-emerald-600' : 'text-gray-400'}`}
      >
        <User className="h-6 w-6" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Profile</span>
      </NavLink>
    </div>
  );
}
