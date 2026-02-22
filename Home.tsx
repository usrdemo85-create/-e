import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import { ArrowRight, Zap, ShieldCheck, Truck } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetch('/api/products?limit=4')
      .then(res => res.json())
      .then(data => setFeaturedProducts(data.slice(0, 4)));
    
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center overflow-hidden bg-gray-900">
        <div className="absolute inset-0 z-0">
          <img
            src="https://picsum.photos/seed/ecommerce/1920/1080?blur=2"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl text-white"
          >
            <span className="inline-block bg-emerald-600 text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-6">
              New Season Arrival
            </span>
            <h1 className="text-6xl md:text-7xl font-bold leading-[0.9] mb-8 tracking-tighter">
              Quality Products <br />
              <span className="text-emerald-400 italic">Delivered to You.</span>
            </h1>
            <p className="text-lg text-gray-300 mb-10 max-w-lg">
              Experience the best online shopping in Bangladesh. Fast delivery, secure payments, and 100% authentic products.
            </p>
            <div className="flex space-x-4">
              <Link to="/products" className="bg-emerald-600 text-white px-8 py-4 rounded-full font-bold hover:bg-emerald-700 transition-all flex items-center">
                Shop Now <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link to="/products?category=Electronics" className="bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-full font-bold hover:bg-white/20 transition-all">
                View Electronics
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Truck, title: "Fast Delivery", desc: "Across all 64 districts of Bangladesh" },
            { icon: ShieldCheck, title: "Secure Payment", desc: "bKash, Nagad & SSLCommerz" },
            { icon: Zap, title: "Best Prices", desc: "Unbeatable deals every single day" }
          ].map((feature, i) => (
            <div key={i} className="bg-gray-50 p-8 rounded-3xl flex items-start space-x-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm">
                <feature.icon className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Shop by Category</h2>
            <p className="text-gray-500">Find exactly what you're looking for</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link 
              key={cat.id} 
              to={`/products?category=${cat.name}`}
              className="group relative h-48 rounded-3xl overflow-hidden bg-gray-100"
            >
              <img 
                src={`https://picsum.photos/seed/${cat.name}/400/400`} 
                alt={cat.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <h3 className="text-white font-bold text-xl">{cat.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Featured Products</h2>
            <p className="text-gray-500">Handpicked items just for you</p>
          </div>
          <Link to="/products" className="text-emerald-600 font-bold flex items-center hover:underline">
            View All <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <div key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
