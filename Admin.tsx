import React, { useEffect, useState } from 'react';
import { useApp } from '../AppContext';
import { Order, Product, Category } from '../types';
import { LayoutDashboard, ShoppingBag, Users, Plus, Trash2, Edit, MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';

interface AdminChat {
  id: number;
  name: string;
  email: string;
  last_message: string;
  last_message_at: string;
}

interface Message {
  id: number;
  sender_id: number;
  content: string;
  is_admin_reply: number;
  created_at: string;
}

export default function Admin() {
  const { user } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [chats, setChats] = useState<AdminChat[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'chats'>('orders');
  
  // Chat State
  const [selectedChatUser, setSelectedChatUser] = useState<AdminChat | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [adminReply, setAdminReply] = useState('');

  // Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category_id: '',
    stock: ''
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
    fetch('/api/admin/orders', { headers }).then(res => res.json()).then(setOrders);
    fetch('/api/products').then(res => res.json()).then(setProducts);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
    fetch('/api/admin/chats', { headers }).then(res => res.json()).then(setChats);
  };

  const fetchChatMessages = async (userId: number) => {
    const res = await fetch(`/api/admin/chats/${userId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    setChatMessages(await res.json());
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReply.trim() || !selectedChatUser) return;

    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ content: adminReply, receiverId: selectedChatUser.id })
    });
    if (res.ok) {
      setAdminReply('');
      fetchChatMessages(selectedChatUser.id);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...newProduct,
          price: Number(newProduct.price),
          stock: Number(newProduct.stock),
          category_id: Number(newProduct.category_id)
        })
      });
      if (res.ok) {
        toast.success('Product added');
        setNewProduct({ name: '', description: '', price: '', image: '', category_id: '', stock: '' });
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to add product');
    }
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      toast.success(`Order status updated to ${status}`);
      fetchData();
    }
  };

  if (user?.role !== 'admin') return <div className="text-center py-20">Access Denied</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar */}
        <aside className="w-full md:w-64 space-y-4">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center space-x-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === 'orders' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <ShoppingBag className="h-5 w-5" />
            <span>Orders</span>
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center space-x-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === 'products' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span>Products</span>
          </button>
          <button 
            onClick={() => setActiveTab('chats')}
            className={`w-full flex items-center space-x-3 px-6 py-4 rounded-2xl font-bold transition-all ${activeTab === 'chats' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            <MessageCircle className="h-5 w-5" />
            <span>Customer Chats</span>
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {activeTab === 'orders' && (
            <div className="space-y-8">
              <h2 className="text-2xl font-bold text-gray-900">Order Management</h2>
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Order ID</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Customer</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-900">#{order.id}</td>
                        <td className="px-6 py-4 text-gray-600">{order.user_name}</td>
                        <td className="px-6 py-4 font-bold text-gray-900">৳{order.total_amount.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <select 
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border-none focus:ring-2 focus:ring-emerald-500 ${
                              order.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                              order.status === 'delivered' ? 'bg-gray-100 text-gray-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-gray-400 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-12">
              <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
              <div className="bg-gray-50 p-8 rounded-3xl">
                <h3 className="font-bold text-gray-900 mb-6 flex items-center">
                  <Plus className="h-5 w-5 mr-2 text-emerald-600" /> Add New Product
                </h3>
                <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input
                    placeholder="Product Name"
                    className="bg-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500"
                    value={newProduct.name}
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                  <select
                    className="bg-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500"
                    value={newProduct.category_id}
                    onChange={e => setNewProduct({...newProduct, category_id: e.target.value})}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                  <input
                    type="number"
                    placeholder="Price (৳)"
                    className="bg-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500"
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: e.target.value})}
                    required
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    className="bg-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500"
                    value={newProduct.stock}
                    onChange={e => setNewProduct({...newProduct, stock: e.target.value})}
                    required
                  />
                  <input
                    placeholder="Image URL"
                    className="bg-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 md:col-span-2"
                    value={newProduct.image}
                    onChange={e => setNewProduct({...newProduct, image: e.target.value})}
                    required
                  />
                  <textarea
                    placeholder="Description"
                    className="bg-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-emerald-500 md:col-span-2 min-h-[100px]"
                    value={newProduct.description}
                    onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                    required
                  />
                  <button className="bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all md:col-span-2">
                    Add Product
                  </button>
                </form>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <div key={product.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center space-x-4">
                    <img src={product.image} className="h-16 w-16 rounded-xl object-cover" />
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{product.name}</h4>
                      <p className="text-xs text-gray-400">৳{product.price.toLocaleString()} • Stock: {product.stock}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
              {/* Chat List */}
              <div className="lg:col-span-1 bg-white rounded-3xl border border-gray-100 overflow-y-auto">
                <div className="p-6 border-b border-gray-50">
                  <h2 className="font-bold text-gray-900">Active Conversations</h2>
                </div>
                <div className="divide-y divide-gray-50">
                  {chats.map(chat => (
                    <button 
                      key={chat.id}
                      onClick={() => { setSelectedChatUser(chat); fetchChatMessages(chat.id); }}
                      className={`w-full text-left p-6 hover:bg-gray-50 transition-colors ${selectedChatUser?.id === chat.id ? 'bg-emerald-50' : ''}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-gray-900 text-sm">{chat.name}</h4>
                        <span className="text-[10px] text-gray-400">{new Date(chat.last_message_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-1">{chat.last_message}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Window */}
              <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 flex flex-col overflow-hidden">
                {selectedChatUser ? (
                  <>
                    <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                      <h3 className="font-bold text-gray-900">{selectedChatUser.name}</h3>
                      <p className="text-xs text-gray-500">{selectedChatUser.email}</p>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      {chatMessages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.is_admin_reply ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.is_admin_reply ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                            {msg.content}
                          </div>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleSendReply} className="p-6 border-t border-gray-50 flex space-x-3">
                      <input 
                        placeholder="Type a reply..."
                        className="flex-1 bg-gray-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500"
                        value={adminReply}
                        onChange={e => setAdminReply(e.target.value)}
                      />
                      <button className="bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition-all">
                        <Send className="h-5 w-5" />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                    <MessageCircle className="h-12 w-12 mb-4 opacity-20" />
                    <p>Select a conversation to start chatting</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
