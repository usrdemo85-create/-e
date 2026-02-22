import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link to="/" className="text-3xl font-bold text-emerald-400 tracking-tighter">AmarShop</Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              The most trusted e-commerce platform in Bangladesh. We bring the best products from around the world right to your doorstep.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="bg-white/5 p-2 rounded-lg hover:bg-emerald-600 transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="bg-white/5 p-2 rounded-lg hover:bg-emerald-600 transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="bg-white/5 p-2 rounded-lg hover:bg-emerald-600 transition-colors"><Instagram className="h-5 w-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><Link to="/products" className="hover:text-emerald-400 transition-colors">All Products</Link></li>
              <li><Link to="/products?category=Electronics" className="hover:text-emerald-400 transition-colors">Electronics</Link></li>
              <li><Link to="/products?category=Fashion" className="hover:text-emerald-400 transition-colors">Fashion</Link></li>
              <li><Link to="/cart" className="hover:text-emerald-400 transition-colors">Shopping Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Support</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Shipping Policy</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Return & Refund</a></li>
              <li><a href="#" className="hover:text-emerald-400 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-emerald-400" />
                <span>+880 1234 567890</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-emerald-400" />
                <span>support@amarshop.com</span>
              </li>
              <li className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-emerald-400 mt-1" />
                <span>Gulshan-2, Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-xs">© 2026 AmarShop. All rights reserved.</p>
          <div className="flex space-x-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/BKash_Logo.svg/2560px-BKash_Logo.svg.png" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" alt="bKash" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Nagad_Logo.svg/1200px-Nagad_Logo.svg.png" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" alt="Nagad" />
          </div>
        </div>
      </div>
    </footer>
  );
}
