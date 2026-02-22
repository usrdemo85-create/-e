import React, { useEffect, useState } from 'react';
import { useApp } from '../AppContext';
import { Order } from '../types';
import { Package, Clock, CheckCircle, XCircle, MapPin, Plus, CreditCard, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface Address {
  id: number;
  full_name: string;
  mobile_number: string;
  alt_mobile_number?: string;
  city: string;
  address_line: string;
  address_type: string;
}

interface PaymentMethod {
  id: number;
  type: string;
  provider: string;
  last4: string;
}

export default function Profile() {
  const { user } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [newAddress, setNewAddress] = useState({
    full_name: user?.name || '',
    mobile_number: '',
    alt_mobile_number: '',
    city: '',
    address_line: '',
    address_type: 'Home'
  });
  const [newCard, setNewCard] = useState({ provider: 'Visa', last4: '' });

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    if (user && !newAddress.full_name) {
      setNewAddress(prev => ({ ...prev, full_name: user.name }));
    }
  }, [user]);

  const fetchData = async () => {
    const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
    try {
      const [ordersRes, addrRes, payRes] = await Promise.all([
        fetch('/api/orders/my-orders', { headers }),
        fetch('/api/addresses', { headers }),
        fetch('/api/payment-methods', { headers })
      ]);
      setOrders(await ordersRes.json());
      setAddresses(await addrRes.json());
      setPaymentMethods(await payRes.json());
      setIsLoading(false);
    } catch (err) {
      console.error('Failed to fetch profile data');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` 
      },
      body: JSON.stringify(newAddress)
    });
    if (res.ok) {
      toast.success('Address added');
      setNewAddress({
        full_name: user?.name || '',
        mobile_number: '',
        alt_mobile_number: '',
        city: '',
        address_line: '',
        address_type: 'Home'
      });
      fetchData();
    } else {
      const data = await res.json();
      toast.error(data.error || 'Failed to add address');
    }
  };

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCard.last4.length !== 4) return toast.error('Enter last 4 digits');
    const res = await fetch('/api/payment-methods', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` 
      },
      body: JSON.stringify({ ...newCard, type: 'card' })
    });
    if (res.ok) {
      toast.success('Card added');
      setNewCard({ provider: 'Visa', last4: '' });
      fetchData();
    }
  };

  if (!user) return <div className="text-center py-20">Please login to view your profile.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24 md:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* User Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm text-center">
            <div className="h-24 w-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4">
              {user.name[0]}
            </div>
            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-gray-500 text-sm mb-6">{user.email}</p>
            <div className="pt-6 border-t border-gray-100">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Member Since</span>
              <p className="text-sm text-gray-900 font-medium mt-1">February 2026</p>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center">
              <CreditCard className="h-4 w-4 mr-2 text-emerald-600" /> Payment Methods
            </h3>
            <div className="space-y-3">
              {paymentMethods.map(pm => (
                <div key={pm.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-12 bg-gray-900 rounded flex items-center justify-center text-[8px] text-white font-bold">
                      {pm.provider.toUpperCase()}
                    </div>
                    <span className="text-xs font-medium text-gray-600">•••• {pm.last4}</span>
                  </div>
                  <button className="text-gray-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              <form onSubmit={handleAddCard} className="pt-4 border-t border-gray-100">
                <div className="flex space-x-2">
                  <input 
                    placeholder="Last 4" 
                    className="w-full bg-gray-50 border-none rounded-lg p-2 text-xs"
                    value={newCard.last4}
                    onChange={e => setNewCard({...newCard, last4: e.target.value})}
                  />
                  <button className="bg-emerald-600 text-white p-2 rounded-lg"><Plus className="h-4 w-4" /></button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-12">
          {/* Orders */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">My Orders</h2>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-32 bg-gray-100 animate-pulse rounded-2xl"></div>)}
              </div>
            ) : orders.length > 0 ? (
              <div className="space-y-6">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                      <div className="flex items-center space-x-4">
                        <div className="bg-gray-50 p-3 rounded-xl">
                          <Package className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">Order #{order.id}</h4>
                          <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {order.status === 'pending' && <Clock className="h-4 w-4 text-yellow-500" />}
                        {order.status === 'paid' && <CheckCircle className="h-4 w-4 text-emerald-500" />}
                        {order.status === 'cancelled' && <XCircle className="h-4 w-4 text-red-500" />}
                        <span className={`text-sm font-bold uppercase tracking-wider ${
                          order.status === 'paid' ? 'text-emerald-600' : 
                          order.status === 'pending' ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-50">
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Total Amount</span>
                        <span className="font-bold text-gray-900">৳{order.total_amount.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Payment</span>
                        <span className="text-sm font-medium text-gray-600">{order.payment_method.toUpperCase()} ({order.payment_status})</span>
                      </div>
                      <div className="flex items-start space-x-2">
                        <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Address</span>
                          <p className="text-xs text-gray-600 line-clamp-1">{order.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 p-12 rounded-3xl text-center">
                <p className="text-gray-500">You haven't placed any orders yet.</p>
              </div>
            )}
          </section>

          {/* Addresses */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Saved Addresses</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {addresses.map(addr => (
                <div key={addr.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-start">
                  <div className="flex items-start space-x-4">
                    <div className="bg-emerald-50 p-2 rounded-lg">
                      <MapPin className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-bold text-gray-900">{addr.full_name}</p>
                        <span className="bg-gray-200 text-gray-600 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">{addr.address_type}</span>
                      </div>
                      <p className="text-sm text-gray-500">{addr.address_line}, {addr.city}</p>
                      <p className="text-xs text-gray-400 mt-1">{addr.mobile_number}</p>
                    </div>
                  </div>
                  <button className="text-gray-300 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
              <div className="bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200">
                <form onSubmit={handleAddAddress} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input 
                      placeholder="Full Name" 
                      className="w-full bg-white border-none rounded-xl p-3 text-sm"
                      value={newAddress.full_name}
                      onChange={e => setNewAddress({...newAddress, full_name: e.target.value})}
                      required
                    />
                    <input 
                      placeholder="Mobile Number" 
                      className="w-full bg-white border-none rounded-xl p-3 text-sm"
                      value={newAddress.mobile_number}
                      onChange={e => setNewAddress({...newAddress, mobile_number: e.target.value})}
                      required
                    />
                  </div>
                  <input 
                    placeholder="City" 
                    className="w-full bg-white border-none rounded-xl p-3 text-sm"
                    value={newAddress.city}
                    onChange={e => setNewAddress({...newAddress, city: e.target.value})}
                    required
                  />
                  <input 
                    placeholder="Full Address" 
                    className="w-full bg-white border-none rounded-xl p-3 text-sm"
                    value={newAddress.address_line}
                    onChange={e => setNewAddress({...newAddress, address_line: e.target.value})}
                    required
                  />
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => setNewAddress({...newAddress, address_type: 'Home'})}
                      className={`flex-1 py-2 rounded-xl border-2 text-xs font-bold transition-all ${newAddress.address_type === 'Home' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-100 text-gray-500'}`}
                    >
                      Home
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewAddress({...newAddress, address_type: 'Office'})}
                      className={`flex-1 py-2 rounded-xl border-2 text-xs font-bold transition-all ${newAddress.address_type === 'Office' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-100 text-gray-500'}`}
                    >
                      Office
                    </button>
                  </div>
                  <button className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm">Add Address</button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
