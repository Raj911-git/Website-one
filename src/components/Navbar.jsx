import React, { useState } from 'react';
import { ShoppingBag, Heart, User, Search, Menu as MenuIcon, X, Clock, MapPin, Phone, Sparkles, Home, Calendar } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/reviews';

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  favoritesCount,
  onOpenCart,
  onOpenProfile,
  onOpenReservation,
  searchQuery,
  setSearchQuery,
  userProfile,
  customerUser,
  onOpenAuth,
  onLogoutCustomer,
  onReturnToLanding,
  onOpenAdmin
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearchInput, setShowSearchInput] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#68BA7F]/30 transition-all">
      {/* Top micro-bar */}
      <div className="bg-[#253D2C] text-[#CFFFDC] text-xs py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <span className="flex items-center gap-1.5 text-[#CFFFDC]/90">
              <MapPin size={13} className="text-[#68BA7F]" />
              {RESTAURANT_INFO.address.split(',')[0]}, {RESTAURANT_INFO.city || 'Prime District'}
            </span>
            <span className="flex items-center gap-1.5 text-[#CFFFDC]/90">
              <Clock size={13} className="text-[#68BA7F]" />
              Open Today: {RESTAURANT_INFO.timings}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={onOpenAdmin} 
              className="flex items-center gap-1 text-[#CFFFDC]/80 hover:text-white transition cursor-pointer text-xs font-medium"
            >
              🔒 Staff / Executive Ops
            </button>
            <span className="text-[#68BA7F]">✦</span>
            <a href={`tel:${RESTAURANT_INFO.phone}`} className="flex items-center gap-1 text-[#CFFFDC] hover:text-white transition">
              <Phone size={12} className="text-[#68BA7F]" />
              {RESTAURANT_INFO.phone}
            </a>
            <span className="text-[#68BA7F]">✦</span>
            <span className="text-[#CFFFDC] font-semibold">⭐ {RESTAURANT_INFO.rating} Michelin Guide Selected</span>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Emblem */}
          <div 
            onClick={onReturnToLanding}
            className="flex items-center gap-3 cursor-pointer group select-none"
            title="Click to view Welcome Landing Page"
          >
            <div className="w-11 h-11 rounded-full bg-stone-900 border-2 border-amber-500/80 flex items-center justify-center text-amber-300 font-cinzel font-bold text-xl shadow-sm group-hover:scale-105 transition-transform duration-300">
              <span className="translate-y-[-1px]">A</span>
            </div>
            <div className="flex flex-col">
              <span className="font-cinzel text-base sm:text-2xl font-bold tracking-wider text-forest-950 group-hover:text-amber-800 transition truncate">
                MAISON AURELIA
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-amber-700">
                Grand Dining & Luxury Suites
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            <button
              onClick={onReturnToLanding}
              className="px-3 py-1.5 text-xs font-semibold rounded-full bg-cream-200/80 text-forest-950 hover:bg-forest-900 hover:text-white transition flex items-center gap-1 mr-1"
            >
              <Sparkles size={13} className="text-rust-600" />
              <span>Landing Page</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                activeTab === 'dashboard' 
                  ? 'bg-forest-800 text-cream-50 font-semibold shadow-sm' 
                  : 'text-stone-700 hover:text-forest-900 hover:bg-cream-200/60'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                activeTab === 'menu' 
                  ? 'bg-forest-800 text-cream-50 font-semibold shadow-sm' 
                  : 'text-stone-700 hover:text-forest-900 hover:bg-cream-200/60'
              }`}
            >
              Order Menu
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === 'favorites' 
                  ? 'bg-forest-800 text-cream-50 font-semibold shadow-sm' 
                  : 'text-stone-700 hover:text-forest-900 hover:bg-cream-200/60'
              }`}
            >
              Favorites
              {favoritesCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-rust-600 text-white text-[11px] font-bold flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 flex items-center gap-1.5 ${
                activeTab === 'orders' 
                  ? 'bg-forest-800 text-cream-50 font-semibold shadow-sm' 
                  : 'text-stone-700 hover:text-forest-900 hover:bg-cream-200/60'
              }`}
            >
              <ShoppingBag size={14} />
              <span>Orders & Bookings</span>
            </button>
            <button
              onClick={onOpenReservation}
              className="px-3.5 py-2 text-sm font-medium rounded-full text-stone-700 hover:text-forest-900 hover:bg-cream-200/60 transition flex items-center gap-1"
            >
              <Calendar size={14} className="text-rust-500" />
              Book Table
            </button>
            <button
              onClick={() => setActiveTab('story')}
              className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                activeTab === 'story' 
                  ? 'bg-forest-800 text-cream-50 font-semibold shadow-sm' 
                  : 'text-stone-700 hover:text-forest-900 hover:bg-cream-200/60'
              }`}
            >
              About
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`px-3.5 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                activeTab === 'contact' 
                  ? 'bg-forest-800 text-cream-50 font-semibold shadow-sm' 
                  : 'text-stone-700 hover:text-forest-900 hover:bg-cream-200/60'
              }`}
            >
              Locations
            </button>
          </nav>

          {/* Right Action Buttons matching reference style */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Search Trigger */}
            <div className="relative">
              {showSearchInput ? (
                <div className="flex items-center bg-white rounded-full border border-cream-300 pl-3 pr-2 py-1.5 shadow-sm">
                  <Search size={16} className="text-stone-400 mr-2" />
                  <input
                    type="text"
                    placeholder="Search dishes..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (activeTab !== 'menu' && activeTab !== 'favorites') {
                        setActiveTab('menu');
                      }
                    }}
                    autoFocus
                    className="w-24 sm:w-48 text-xs sm:text-sm bg-transparent outline-none text-stone-800"
                  />
                  <button 
                    onClick={() => { setShowSearchInput(false); setSearchQuery(''); }}
                    className="p-1 text-stone-400 hover:text-stone-600 rounded-full"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowSearchInput(true)}
                  aria-label="Search dishes"
                  className="w-10 h-10 rounded-full border border-cream-300 bg-white/70 hover:bg-white flex items-center justify-center text-stone-700 hover:text-forest-900 transition shadow-sm"
                >
                  <Search size={18} />
                </button>
              )}
            </div>

            {/* Cart Button with reactive badge like reference */}
            <button
              onClick={onOpenCart}
              aria-label="Shopping Cart"
              className="relative w-10 h-10 rounded-full border border-cream-300 bg-white/70 hover:bg-white flex items-center justify-center text-stone-700 hover:text-forest-900 transition shadow-sm group"
            >
              <ShoppingBag size={18} className="group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rust-600 text-white text-[11px] font-bold flex items-center justify-center shadow animate-scale-in">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Profile / Auth Action */}
            {onOpenAuth && !customerUser && (
              <button
                onClick={() => onOpenAuth('signup')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-forest-800/30 bg-forest-50 hover:bg-forest-900 hover:text-white text-forest-900 text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <span>Sign In / Sign Up</span>
              </button>
            )}

            <button
              onClick={onOpenProfile}
              aria-label="User Profile"
              className="w-10 h-10 rounded-full bg-forest-900 text-cream-100 flex items-center justify-center hover:bg-forest-800 transition shadow-sm hover:ring-2 hover:ring-rust-500/40"
              title={customerUser ? `${customerUser.name} (Signed In)` : `${userProfile.name} (${userProfile.tier})`}
            >
              <User size={18} />
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-10 h-10 rounded-full border border-cream-300 bg-white/70 flex items-center justify-center text-stone-800 hover:bg-white"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-cream-200 bg-cream-50 px-4 pt-3 pb-6 shadow-xl animate-fade-in">
          <div className="flex flex-col space-y-2">
            <button
              onClick={() => { onReturnToLanding(); setMobileMenuOpen(false); }}
              className="text-left px-4 py-2.5 rounded-xl font-bold text-sm bg-forest-900 text-cream-100 flex items-center justify-between"
            >
              <span>✦ Welcome Landing Page</span>
              <Sparkles size={16} className="text-rust-400" />
            </button>
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`text-left px-4 py-2.5 rounded-xl font-medium text-sm ${
                activeTab === 'dashboard' ? 'bg-forest-800 text-white' : 'text-stone-800 hover:bg-cream-200'
              }`}
            >
              Home & Dashboard
            </button>
            <button
              onClick={() => { setActiveTab('menu'); setMobileMenuOpen(false); }}
              className={`text-left px-4 py-2.5 rounded-xl font-medium text-sm ${
                activeTab === 'menu' ? 'bg-forest-800 text-white' : 'text-stone-800 hover:bg-cream-200'
              }`}
            >
              Order Menu
            </button>
            <button
              onClick={() => { setActiveTab('favorites'); setMobileMenuOpen(false); }}
              className={`text-left px-4 py-2.5 rounded-xl font-medium text-sm flex justify-between items-center ${
                activeTab === 'favorites' ? 'bg-forest-800 text-white' : 'text-stone-800 hover:bg-cream-200'
              }`}
            >
              <span>Favorites & Wishlist</span>
              {favoritesCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rust-600 text-white text-xs font-bold">
                  {favoritesCount}
                </span>
              )}
            </button>
            <button
              onClick={() => { setActiveTab('orders'); setMobileMenuOpen(false); }}
              className={`text-left px-4 py-2.5 rounded-xl font-medium text-sm ${
                activeTab === 'orders' ? 'bg-forest-800 text-white' : 'text-stone-800 hover:bg-cream-200'
              }`}
            >
              My Orders & Table Bookings
            </button>
            <button
              onClick={() => { onOpenReservation(); setMobileMenuOpen(false); }}
              className="text-left px-4 py-2.5 rounded-xl font-medium text-sm bg-rust-50 text-rust-700 hover:bg-rust-100 flex items-center justify-between"
            >
              <span>Reserve a Classy Table</span>
              <Sparkles size={16} />
            </button>
            <button
              onClick={() => { onOpenAdmin(); setMobileMenuOpen(false); }}
              className="text-left px-4 py-2.5 rounded-xl font-medium text-sm text-stone-600 hover:bg-cream-200 flex items-center justify-between border-t border-cream-200 mt-1 pt-3"
            >
              <span>Staff & Kitchen Admin 🔒</span>
              <span className="text-[10px] text-rust-600 font-bold bg-rust-50 px-2 py-0.5 rounded-full">Password Protected</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
