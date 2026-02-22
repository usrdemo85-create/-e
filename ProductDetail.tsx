import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Product } from '../types';
import { ShoppingCart, Star, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { useApp } from '../AppContext';
import toast from 'react-hot-toast';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { addToCart } = useApp();

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) return <div className="max-w-7xl mx-auto px-4 py-20 text-center">Loading...</div>;
  if (!product) return <div className="max-w-7xl mx-auto px-4 py-20 text-center">Product not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-gray-100 border border-gray-100">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-8">
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{product.category_name}</span>
            <h1 className="text-4xl font-bold text-gray-900 mt-2 tracking-tight">{product.name}</h1>
            <div className="flex items-center mt-4 space-x-4">
              <div className="flex items-center bg-emerald-50 px-3 py-1 rounded-full">
                <Star className="h-4 w-4 text-emerald-600 fill-emerald-600 mr-1" />
                <span className="text-sm font-bold text-emerald-700">{product.rating}</span>
              </div>
              <span className="text-gray-400 text-sm">{product.reviews?.length || 0} Reviews</span>
              <span className={`text-sm font-medium ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </span>
            </div>
          </div>

          <div className="border-y border-gray-100 py-6">
            <span className="text-4xl font-bold text-gray-900">৳{product.price.toLocaleString()}</span>
            <p className="text-gray-500 mt-4 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => addToCart(product)}
              disabled={product.stock === 0}
              className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
            </button>
            <button className="p-4 rounded-2xl border border-gray-200 hover:bg-gray-50 transition-colors">
              <Star className="h-6 w-6 text-gray-400" />
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8">
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <Truck className="h-5 w-5 text-emerald-600" />
              <span>Fast Delivery</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <span>Original Product</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-600">
              <RotateCcw className="h-5 w-5 text-emerald-600" />
              <span>7 Days Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Customer Reviews</h2>
        {product.reviews && product.reviews.length > 0 ? (
          <div className="space-y-8">
            {product.reviews.map(review => (
              <div key={review.id} className="bg-gray-50 p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-gray-900">{review.user_name}</h4>
                    <div className="flex items-center mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-600 text-sm">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 p-12 rounded-3xl text-center">
            <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
          </div>
        )}
      </div>
    </div>
  );
}
