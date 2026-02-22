import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';
import { Filter, SlidersHorizontal } from 'lucide-react';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    setIsLoading(true);
    const query = new URLSearchParams(searchParams).toString();
    fetch(`/api/products?${query}`)
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setIsLoading(false);
      });
    
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, [searchParams]);

  const handleCategoryChange = (catName: string) => {
    if (catName === category) {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catName);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 space-y-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Filter className="h-5 w-5 text-emerald-600" />
              <h3 className="font-bold text-lg text-gray-900">Categories</h3>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => { searchParams.delete('category'); setSearchParams(searchParams); }}
                className={`w-full text-left px-4 py-2 rounded-xl text-sm font-medium transition-colors ${!category ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                All Products
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.name)}
                  className={`w-full text-left px-4 py-2 rounded-xl text-sm font-medium transition-colors ${category === cat.name ? 'bg-emerald-600 text-white' : 'hover:bg-gray-100 text-gray-600'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center space-x-2 mb-4">
              <SlidersHorizontal className="h-5 w-5 text-emerald-600" />
              <h3 className="font-bold text-lg text-gray-900">Price Range</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <input type="number" placeholder="Min" className="w-full bg-gray-50 border-none rounded-lg p-2 text-sm" />
                <span className="text-gray-400">-</span>
                <input type="number" placeholder="Max" className="w-full bg-gray-50 border-none rounded-lg p-2 text-sm" />
              </div>
              <button className="w-full bg-gray-900 text-white py-2 rounded-xl text-sm font-bold">Apply Filter</button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              {category || 'All Products'}
              {search && <span className="text-gray-400 font-normal ml-2">Results for "{search}"</span>}
            </h1>
            <span className="text-sm text-gray-500">{products.length} items found</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-gray-100 animate-pulse aspect-square rounded-2xl"></div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product: Product) => (
                <div key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500">Try adjusting your filters or search terms</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
