import React, { useState } from 'react';
import { 
  BookOpen, 
  Heart, 
  ShoppingBag, 
  LayoutDashboard, 
  Calendar, 
  Gift, 
  User, 
  MapPin, 
  CreditCard, 
  Bell, 
  Settings, 
  LogOut, 
  X, 
  ChevronRight, 
  Sparkles,
  Award
} from 'lucide-react';

export default function MobileNav({
  activeTab,
  setActiveTab,
  favoritesCount,
  ordersCount,
  reservationsCount = 0,
  cartCount,
  notificationsCount,
  userProfile,
  customerUser,
  onOpenAuth,
  onLogoutCustomer,
  onOpenCart,
  onOpenReservation,
  onOpenProfile,
  onReturnToLanding,
  onOpenAdmin
}) {
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);
  const totalBadge = (ordersCount + reservationsCount) > 0 ? (ordersCount + reservationsCount) : null;

  const mainPills = [
    { id: 'menu', label: 'Order Menu', icon: BookOpen },
    { id: 'favorites', label: 'Favorites', icon: Heart, badge: favoritesCount },
    { id: 'orders', label: 'Orders & Bookings', icon: ShoppingBag, badge: totalBadge },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'reservation', label: 'Book Table', icon: Calendar, isAction: true },
    { id: 'rewards', label: 'Offers & Perks', icon: Gift },
  ];

  const handlePillClick = (id) => {
    if (id === 'reservation') {
      onOpenReservation();
    } else {
      setActiveTab(id);
      // Ensure smooth scroll to top of content
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  return (
    <div className="lg:hidden w-full space-y-3 mb-6">
      
      {/* 1. Mobile Top Compact Bar: User Profile & Landing Link */}
      <div className="flex items-center justify-between gap-2 bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-cream-200/90 shadow-soft">
        
        {/* User Mini Profile Trigger */}
        <div 
          onClick={() => setAccountDrawerOpen(true)}
          className="flex items-center gap-2.5 cursor-pointer group flex-1 min-w-0"
        >
          <div className="w-9 h-9 rounded-full bg-forest-900 text-cream-100 flex items-center justify-center font-bold text-sm border border-rust-500 flex-shrink-0">
            {userProfile.name.charAt(0)}
          </div>
          <div className="truncate">
            <h4 className="font-serif font-bold text-xs text-stone-900 truncate">
              {userProfile.name}
            </h4>
            <span className="text-[10px] text-rust-600 font-semibold flex items-center gap-1">
              <Award size={10} className="text-gold-500" />
              <span>{userProfile.tier} · {userProfile.points} pts</span>
            </span>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => setAccountDrawerOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-cream-100 text-stone-700 hover:bg-cream-200 text-xs font-semibold border border-cream-200 flex items-center gap-1"
          >
            <User size={13} />
            <span>Account</span>
          </button>

          <button
            onClick={onReturnToLanding}
            className="px-2.5 py-1.5 rounded-xl bg-forest-900 text-cream-100 text-xs font-semibold flex items-center gap-1 shadow-xs"
          >
            <Sparkles size={12} className="text-rust-400" />
            <span>Landing</span>
          </button>
        </div>

      </div>

      {/* 2. Horizontal Scrollable Navigation Pills (Immediately visible on mobile screen!) */}
      <div className="bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-cream-200/90 shadow-soft sticky top-20 z-30">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {mainPills.map((pill) => {
            const Icon = pill.icon;
            const isActive = activeTab === pill.id;

            return (
              <button
                key={pill.id}
                onClick={() => handlePillClick(pill.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 flex-shrink-0 ${
                  isActive
                    ? 'bg-forest-900 text-cream-100 shadow-sm'
                    : 'bg-cream-100/90 text-stone-700 hover:bg-cream-200 active:scale-95'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-rust-400' : 'text-stone-500'} />
                <span>{pill.label}</span>
                {pill.badge !== undefined && pill.badge !== null && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-rust-600 text-white' : 'bg-rust-100 text-rust-700'
                  }`}>
                    {pill.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Mobile Account & Settings Slide-Up Drawer */}
      {accountDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div 
            onClick={() => setAccountDrawerOpen(false)}
            className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm animate-fade-in"
          />

          <div className="absolute inset-x-0 bottom-0 bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 space-y-4 shadow-2xl animate-slide-up border-t border-cream-300">
            
            <div className="flex items-center justify-between pb-3 border-b border-cream-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-forest-900 text-cream-100 flex items-center justify-center font-bold text-base border-2 border-rust-500">
                  {userProfile.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-stone-900">{userProfile.name}</h3>
                  <p className="text-xs text-stone-500">{userProfile.email}</p>
                  <span className="text-[11px] font-bold text-rust-600">{userProfile.tier} · {userProfile.points} points</span>
                </div>
              </div>
              <button 
                onClick={() => setAccountDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-cream-100 flex items-center justify-center text-stone-500"
              >
                <X size={18} />
              </button>
            </div>

            {/* Menu Links in Drawer */}
            <div className="space-y-1.5 pt-1">
              {[
                { id: 'dashboard', label: 'Dashboard & Overview', icon: LayoutDashboard },
                { id: 'menu', label: 'Full Order Menu', icon: BookOpen },
                { id: 'favorites', label: 'Favorites & Wishlist', icon: Heart, badge: favoritesCount },
                { id: 'orders', label: 'My Orders & Timings', icon: ShoppingBag, badge: ordersCount },
                { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
                { id: 'payment', label: 'Payment Profiles', icon: CreditCard },
                { id: 'notifications', label: 'Notifications', icon: Bell, badge: notificationsCount },
                { id: 'rewards', label: 'Rewards & Offers', icon: Gift },
                { id: 'settings', label: 'Account Settings', icon: Settings },
              ].map((item) => {
                const ItemIcon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setAccountDrawerOpen(false);
                      window.scrollTo({ top: 100, behavior: 'smooth' });
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs sm:text-sm font-semibold transition ${
                      isActive ? 'bg-forest-900 text-cream-100' : 'bg-cream-50 text-stone-700 hover:bg-cream-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ItemIcon size={16} className={isActive ? 'text-rust-400' : 'text-stone-500'} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-rust-600 text-white text-[10px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-2 space-y-2">
                {customerUser ? (
                  <button
                    onClick={() => {
                      if (onLogoutCustomer) onLogoutCustomer();
                      setAccountDrawerOpen(false);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold text-center cursor-pointer"
                  >
                    Sign Out ({customerUser.name.split(' ')[0]})
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (onOpenAuth) onOpenAuth('signup');
                      setAccountDrawerOpen(false);
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#1F3D2B] text-[#E8DCC4] text-xs font-bold text-center cursor-pointer"
                  >
                    Sign In / Create Account
                  </button>
                )}
                <button
                  onClick={() => {
                    onOpenProfile();
                    setAccountDrawerOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-cream-200 text-stone-800 text-xs font-bold text-center"
                >
                  Edit Profile Info
                </button>
                <button
                  onClick={() => {
                    if (onOpenAdmin) onOpenAdmin();
                    setAccountDrawerOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl bg-forest-900 text-cream-100 text-xs font-bold text-center flex items-center justify-center gap-1.5"
                >
                  <span>🔒 Staff & Kitchen Admin</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 4. Fixed Bottom Floating Quick Bar for Mobile (Like UberEats / Swiggy) */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-cream-200 py-2 px-3 shadow-elevated flex items-center justify-around">
        <button
          onClick={() => { setActiveTab('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition ${
            activeTab === 'dashboard' ? 'text-rust-600' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <LayoutDashboard size={18} />
          <span>Home</span>
        </button>

        <button
          onClick={() => { setActiveTab('menu'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold transition ${
            activeTab === 'menu' ? 'text-rust-600' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <BookOpen size={18} />
          <span>Menu</span>
        </button>

        <button
          onClick={() => { setActiveTab('favorites'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold relative transition ${
            activeTab === 'favorites' ? 'text-rust-600' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Heart size={18} className={activeTab === 'favorites' ? 'fill-rust-600 text-rust-600' : ''} />
          {favoritesCount > 0 && (
            <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-rust-600 text-white text-[9px] font-bold flex items-center justify-center">
              {favoritesCount}
            </span>
          )}
          <span>Favorites</span>
        </button>

        <button
          onClick={onOpenCart}
          className="flex flex-col items-center gap-1 text-[10px] font-bold text-forest-900 relative"
        >
          <div className="relative">
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-rust-600 text-white text-[9px] font-bold flex items-center justify-center animate-bounce">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>

        <button
          onClick={() => { setActiveTab('orders'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold relative transition ${
            activeTab === 'orders' ? 'text-rust-600' : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <ShoppingBag size={18} />
          {ordersCount > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500" />
          )}
          <span>Orders</span>
        </button>
      </div>

    </div>
  );
}
