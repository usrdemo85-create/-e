import { Link } from 'react-router-dom';
import { Product } from '../types';
import { ShoppingCart, Star } from 'lucide-react';
import { useApp } from '../AppContext';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useApp();

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
      <Link to={`/products/${product.id}`} className="block aspect-square overflow-hidden relative">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center shadow-sm">
          <Star className="h-3 w-3 text-yellow-400 fill-yellow-400 mr-1" />
          <span className="text-xs font-bold text-gray-700">{product.rating}</span>
        </div>
      </Link>
      
      <div className="p-4">
        <div className="mb-1">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{product.category_name}</span>
        </div>
        <Link to={`/products/${product.id}`} className="block mb-2">
          <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-emerald-600 transition-colors">{product.name}</h3>
        </Link>
        
        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-lg font-bold text-gray-900">৳{product.price.toLocaleString()}</span>
          </div>
          <button
            onClick={() => addToCart(product)}
            className="bg-gray-900 text-white p-2.5 rounded-xl hover:bg-emerald-600 transition-colors shadow-lg shadow-gray-200"
          >
            <ShoppingCart className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
