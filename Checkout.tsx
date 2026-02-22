import React, { useState, useEffect } from 'react';
import { useApp } from '../AppContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CreditCard, Truck, MapPin, ChevronRight, Check } from 'lucide-react';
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

export default function Checkout() {
  const { cart, user, clearCart } = useApp();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1); // 1: Address, 2: Payment
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  
  const [addressForm, setAddressForm] = useState({
    full_name: user?.name || '',
    mobile_number: '',
    alt_mobile_number: '',
    city: '',
    address_line: '',
    address_type: 'Home'
  });

  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'cod'>('bkash');
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shipping = 60;
  const total = subtotal + shipping;

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]);

  useEffect(() => {
    if (user && !addressForm.full_name) {
      setAddressForm(prev => ({ ...prev, full_name: user.name }));
    }
  }, [user]);

  const fetchAddresses = async () => {
    const res = await fetch('/api/addresses', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    const data = await res.json();
    setSavedAddresses(data);
    if (data.length > 0) {
      setSelectedAddressId(data[0].id);
    } else {
      setShowAddressForm(true);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` 
      },
      body: JSON.stringify(addressForm)
    });
    if (res.ok) {
      const data = await res.json();
      toast.success('Address saved');
      await fetchAddresses();
      setSelectedAddressId(data.id);
      setShowAddressForm(false);
      setStep(2);
    } else {
      const data = await res.json();
      toast.error(data.error || 'Failed to save address');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to place an order');
      navigate('/login');
      return;
    }
    if (!selectedAddressId) {
      toast.error('Please select or add a shipping address');
      return;
    }

    const selectedAddress = savedAddresses.find(a => a.id === selectedAddressId);
    const fullAddressString = `${selectedAddress?.address_line}, ${selectedAddress?.city} (Phone: ${selectedAddress?.mobile_number})`;

    setIsProcessing(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          items: cart,
          totalAmount: total,
          address: fullAddressString,
          paymentMethod
        })
      });

      const data = await response.json();
      if (response.ok) {
        if (paymentMethod === 'cod') {
          toast.success('Order placed successfully!');
          clearCart();
          navigate('/profile');
        } else {
          toast.loading(`Redirecting to ${paymentMethod.toUpperCase()}...`);
          setTimeout(async () => {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
              },
              body: JSON.stringify({
                orderId: data.orderId,
                transactionId: `TRX${Math.random().toString(36).substring(7).toUpperCase()}`,
                method: paymentMethod
              })
            });
            if (verifyRes.ok) {
              toast.dismiss();
              toast.success('Payment successful! Order confirmed.');
              clearCart();
              navigate('/profile');
            }
          }, 2000);
        }
      } else {
        toast.error(data.error);
      }
    } catch (err) {
      toast.error('Something went wrong');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center mb-8">
        <button 
          onClick={() => step > 1 ? setStep(step - 1) : navigate('/cart')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors mr-4"
        >
          <ChevronRight className="h-6 w-6 text-gray-900 rotate-180" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {step === 1 ? 'Shipping Address' : 'Choose Payment Method'}
        </h1>
      </div>
      <div className="flex items-center justify-center mb-10">
        <div className="flex items-center w-full max-w-xs">
          <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all ${step >= 1 ? 'border-blue-500 bg-white text-blue-500' : 'border-gray-200 text-gray-300'}`}>
            <MapPin className="h-4 w-4" />
          </div>
          <div className={`flex-1 h-0.5 border-t-2 border-dashed mx-2 ${step >= 2 ? 'border-blue-500' : 'border-gray-200'}`}></div>
          <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all ${step >= 2 ? 'border-blue-500 bg-white text-blue-500' : 'border-gray-200 text-gray-300'}`}>
            <CreditCard className="h-4 w-4" />
          </div>
          <div className={`flex-1 h-0.5 border-t-2 border-dashed mx-2 ${step >= 3 ? 'border-blue-500' : 'border-gray-200'}`}></div>
          <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 transition-all ${step >= 3 ? 'border-blue-500 bg-white text-blue-500' : 'border-gray-200 text-gray-300'}`}>
            <div className="h-2 w-2 rounded-full bg-current"></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          {step === 1 ? (
            <div className="space-y-8">
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-3">
                    <Truck className="h-6 w-6 text-emerald-600" />
                    <h2 className="text-xl font-bold text-gray-900">Select Shipping Address</h2>
                  </div>
                  {!showAddressForm && (
                    <button 
                      onClick={() => setShowAddressForm(true)}
                      className="text-blue-500 font-bold text-sm hover:underline"
                    >
                      + Add New
                    </button>
                  )}
                </div>

                {showAddressForm ? (
                  <form onSubmit={handleSaveAddress} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        required
                        placeholder="Enter Full Name *"
                        className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-emerald-500"
                        value={addressForm.full_name}
                        onChange={e => setAddressForm({...addressForm, full_name: e.target.value})}
                      />
                      <input
                        required
                        placeholder="Enter Mobile Number *"
                        className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-emerald-500"
                        value={addressForm.mobile_number}
                        onChange={e => setAddressForm({...addressForm, mobile_number: e.target.value})}
                      />
                      <input
                        placeholder="Alternative Mobile Number (Optional)"
                        className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-emerald-500"
                        value={addressForm.alt_mobile_number}
                        onChange={e => setAddressForm({...addressForm, alt_mobile_number: e.target.value})}
                      />
                      <select className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-emerald-500">
                        <option>বাংলাদেশ</option>
                      </select>
                      <select 
                        required
                        className="w-full bg-gray-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-emerald-500"
                        value={addressForm.city}
                        onChange={e => setAddressForm({...addressForm, city: e.target.value})}
                      >
                        <option value="">Select City / Area / Zone *</option>
                        <option value="Dhaka">Dhaka</option>
                        <option value="Chittagong">Chittagong</option>
                        <option value="Sylhet">Sylhet</option>
                        <option value="Rajshahi">Rajshahi</option>
                        <option value="Khulna">Khulna</option>
                      </select>
                    </div>
                    <textarea
                      required
                      placeholder="Enter Address. eg Apartment, Block, Road No. *"
                      className="w-full bg-gray-50 border-none rounded-xl p-4 min-h-[100px] focus:ring-2 focus:ring-emerald-500"
                      value={addressForm.address_line}
                      onChange={e => setAddressForm({...addressForm, address_line: e.target.value})}
                    />
                    
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-gray-700">Select Address Type *</label>
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setAddressForm({...addressForm, address_type: 'Home'})}
                          className={`py-3 rounded-xl border-2 font-bold transition-all ${addressForm.address_type === 'Home' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-100 text-gray-500'}`}
                        >
                          Home
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddressForm({...addressForm, address_type: 'Office'})}
                          className={`py-3 rounded-xl border-2 font-bold transition-all ${addressForm.address_type === 'Office' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-100 text-gray-500'}`}
                        >
                          Office
                        </button>
                      </div>
                    </div>

                    <div className="flex space-x-4 pt-4">
                      <button 
                        type="submit"
                        className="flex-1 bg-blue-500 text-white py-4 rounded-xl font-bold hover:bg-blue-600 transition-all"
                      >
                        Save
                      </button>
                      {savedAddresses.length > 0 && (
                        <button 
                          type="button"
                          onClick={() => setShowAddressForm(false)}
                          className="px-8 py-4 rounded-xl border border-gray-200 font-bold text-gray-500"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    {savedAddresses.map(addr => (
                      <div 
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`p-6 rounded-2xl border-2 cursor-pointer transition-all relative ${selectedAddressId === addr.id ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-gray-200'}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-gray-900">{addr.full_name}</span>
                            <span className="bg-gray-200 text-gray-600 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">{addr.address_type}</span>
                          </div>
                          {selectedAddressId === addr.id && (
                            <div className="h-6 w-6 bg-blue-500 rounded-full flex items-center justify-center">
                              <Check className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{addr.address_line}, {addr.city}</p>
                        <p className="text-sm text-gray-600 mt-1">{addr.mobile_number}</p>
                      </div>
                    ))}
                    <button 
                      onClick={() => setStep(2)}
                      disabled={!selectedAddressId}
                      className="w-full bg-blue-500 text-white py-4 rounded-2xl font-bold hover:bg-blue-600 transition-all disabled:opacity-50 mt-6"
                    >
                      Continue to Payment
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Choose Payment Method</h2>
                </div>
                
                <div className="divide-y divide-gray-50">
                  {[
                    { 
                      id: 'cod', 
                      name: 'ক্যাশ অন ডেলিভারি', 
                      desc: 'পণ্য হাতে পেয়ে টাকা পরিশোধ করুন',
                      icon: 'https://cdn-icons-png.flaticon.com/512/1554/1554401.png' 
                    },
                    { 
                      id: 'bkash', 
                      name: 'bKash', 
                      desc: 'বিকাশে পেমেন্ট করুন',
                      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/BKash_Logo.svg/2560px-BKash_Logo.svg.png' 
                    },
                    { 
                      id: 'nagad', 
                      name: 'নগদ', 
                      desc: 'নগদে পেমেন্ট করুন',
                      icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Nagad_Logo.svg/1200px-Nagad_Logo.svg.png' 
                    },
                    { 
                      id: 'rocket', 
                      name: 'রকেট', 
                      desc: 'রকেটে পেমেন্ট করুন',
                      icon: 'https://www.dutchbanglabank.com/img/rocket-logo.png' 
                    },
                    { 
                      id: 'card', 
                      name: 'কার্ড', 
                      desc: 'কার্ডে পেমেন্ট করুন',
                      icons: [
                        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png',
                        'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png',
                        'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/1200px-PayPal.svg.png'
                      ]
                    }
                  ].map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-center p-6 cursor-pointer hover:bg-gray-50 transition-colors ${paymentMethod === method.id ? 'bg-emerald-50/30' : ''}`}
                    >
                      <div className="relative flex items-center justify-center mr-6">
                        <input
                          type="radio"
                          name="paymentMethod"
                          className="h-5 w-5 text-blue-500 border-gray-300 focus:ring-blue-500"
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id as any)}
                        />
                      </div>
                      <div className="flex-1 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-900 text-lg">{method.name}</p>
                          <p className="text-sm text-gray-500">{method.desc}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {method.icon ? (
                            <img src={method.icon} className="h-8 object-contain" alt={method.name} />
                          ) : method.icons ? (
                            <div className="flex -space-x-2">
                              {method.icons.map((icon, idx) => (
                                <img key={idx} src={icon} className="h-6 w-10 object-contain bg-white border border-gray-100 rounded p-0.5" alt="card" />
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Collapsible Summary */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <button className="w-full p-6 flex items-center justify-between font-bold text-gray-900 hover:bg-gray-50 transition-colors">
                  <span>Checkout Summary</span>
                  <ChevronRight className="h-5 w-5 text-gray-400 rotate-90" />
                </button>
                <div className="px-6 pb-6 space-y-3">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Subtotal</span>
                    <span>৳{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Shipping Fee</span>
                    <span>৳{shipping.toLocaleString()}</span>
                  </div>
                  <div className="pt-3 border-t border-gray-50 flex justify-between font-bold text-gray-900">
                    <span>Total</span>
                    <span>৳{total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 md:relative md:bg-transparent md:border-none md:p-0">
                <button 
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                  className="w-full bg-blue-500 text-white py-4 rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-100 flex items-center justify-center space-x-2"
                >
                  <span>{isProcessing ? 'Processing...' : `Complete Order ৳${total.toLocaleString()}`}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-900 text-white p-8 rounded-3xl sticky top-24">
            <h2 className="text-xl font-bold mb-6">Order Review</h2>
            <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-400">{item.name} x {item.quantity}</span>
                  <span className="font-medium">৳{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4 space-y-4 mb-8">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span>৳{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>
                <span>৳{shipping.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xl font-bold pt-2">
                <span>Total</span>
                <span className="text-emerald-400">৳{total.toLocaleString()}</span>
              </div>
            </div>
            {step === 1 && selectedAddressId && (
              <div className="bg-white/5 p-4 rounded-2xl mb-6">
                <div className="flex items-center space-x-2 text-xs font-bold text-blue-400 uppercase mb-2">
                  <MapPin className="h-3 w-3" />
                  <span>Shipping to</span>
                </div>
                <p className="text-xs text-gray-300 line-clamp-2">
                  {savedAddresses.find(a => a.id === selectedAddressId)?.address_line}, {savedAddresses.find(a => a.id === selectedAddressId)?.city}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
