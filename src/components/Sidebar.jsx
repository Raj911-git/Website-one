import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  ShoppingBag, 
  Heart, 
  MapPin, 
  CreditCard, 
  Bell, 
  Gift, 
  Settings, 
  LogOut, 
  Calendar,
  Sparkles,
  ChevronRight,
  Award,
  Globe
} from 'lucide-react';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  favoritesCount, 
  ordersCount, 
  reservationsCount = 0,
  notificationsCount,
  userProfile,
  customerUser,
  onOpenAuth,
  onLogoutCustomer,
  onOpenProfile,
  onOpenReservation,
  onReturnToLanding,
  onOpenAdmin
}) {
  const totalBookingsBadge = (ordersCount + reservationsCount) > 0 ? (ordersCount + reservationsCount) : null;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'menu', label: 'Order Menu', icon: BookOpen },
    { id: 'orders', label: 'My Orders & Bookings', icon: ShoppingBag, badge: totalBookingsBadge },
    { id: 'favorites', label: 'Favorites', icon: Heart, badge: favoritesCount, highlight: true },
    { id: 'reservation', label: 'Book Table', icon: Calendar, isSpecial: true },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: notificationsCount },
    { id: 'rewards', label: 'Rewards & Offers', icon: Gift },
    { id: 'settings', label: 'Account Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:block w-72 flex-shrink-0">
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-[#68BA7F]/30 shadow-soft sticky top-28 space-y-5">
        
        {/* Shortcut to Landing Page */}
        <button
          onClick={onReturnToLanding}
          className="w-full py-2.5 px-3 rounded-2xl bg-[#CFFFDC]/40 hover:bg-[#CFFFDC]/70 text-[#192B1F] text-xs font-bold border border-[#68BA7F]/40 flex items-center justify-between transition group cursor-pointer"
        >
          <span className="flex items-center gap-2 text-[#2E6F40]">
            <Sparkles size={14} className="text-[#2E6F40] group-hover:rotate-12 transition-transform" />
            <span>Return to Grand Showcase</span>
          </span>
          <ChevronRight size={14} className="text-[#253D2C] group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* User Profile Card */}
        <div 
          onClick={onOpenProfile}
          className="bg-[#253D2C] text-[#CFFFDC] rounded-2xl p-4 cursor-pointer hover:bg-[#192B1F] transition-all duration-200 relative overflow-hidden group shadow-md"
        >
          {/* Subtle background decorative circle */}
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-[#2E6F40]/30 pointer-events-none group-hover:scale-125 transition-transform duration-500" />
          
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="w-12 h-12 rounded-full bg-[#CFFFDC] text-[#253D2C] flex items-center justify-center font-bold text-lg border-2 border-[#68BA7F] shadow-inner overflow-hidden">
              {userProfile.avatar ? (
                <img src={userProfile.avatar} alt={userProfile.name} className="w-full h-full object-cover" />
              ) : (
                <span>{userProfile.name.charAt(0)}</span>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-serif font-bold text-base text-[#CFFFDC] truncate tracking-wide">
                {userProfile.name}
              </h3>
              <p className="text-xs text-[#68BA7F] truncate">
                {userProfile.email}
              </p>
            </div>
          </div>

          {/* Tier badge matching reference */}
          <div className="mt-3.5 pt-2.5 border-t border-forest-800 flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest-800/90 border border-gold-500/40 text-gold-400 text-[11px] font-semibold">
              <Award size={12} className="text-gold-400" />
              <span>{userProfile.tier} · {userProfile.points.toLocaleString()} pts</span>
            </div>
            <span className="text-[10px] text-cream-400 flex items-center gap-0.5 group-hover:text-cream-200 transition">
              Edit <ChevronRight size={10} />
            </span>
          </div>
        </div>

        {/* Navigation list matching reference */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'reservation') {
                    onOpenReservation();
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-forest-900 text-cream-100 shadow-md font-semibold'
                    : 'text-stone-700 hover:bg-cream-100/90 hover:text-forest-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon 
                    size={18} 
                    className={`transition-colors ${
                      isActive 
                        ? 'text-rust-400' 
                        : item.isSpecial 
                          ? 'text-rust-600' 
                          : 'text-stone-500 group-hover:text-forest-800'
                    }`} 
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge !== null && (
                  <span 
                    className={`text-xs px-2 py-0.5 rounded-full font-bold shadow-xs transition-colors ${
                      isActive 
                        ? 'bg-rust-600 text-white' 
                        : 'bg-rust-100 text-rust-700 group-hover:bg-rust-600 group-hover:text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Staff / Admin Panel link */}
          <div className="pt-2 border-t border-cream-200/80">
            <button
              onClick={onOpenAdmin}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-cream-100/90 transition-colors"
            >
              <span className="flex items-center gap-2">
                <span>🔒</span>
                <span>Staff & Kitchen Admin</span>
              </span>
              <span className="text-[10px] bg-cream-200 text-stone-600 px-2 py-0.5 rounded-full font-medium">Protected</span>
            </button>
          </div>

          {/* Sign In / Log Out button */}
          <div className="pt-1">
            {customerUser ? (
              <button
                onClick={onLogoutCustomer}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-rust-700 hover:bg-rust-50 transition-colors cursor-pointer"
              >
                <LogOut size={18} className="text-rust-600" />
                <span>Sign Out ({customerUser.name.split(' ')[0]})</span>
              </button>
            ) : (
              <button
                onClick={() => onOpenAuth && onOpenAuth('signup')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-bold bg-[#1F3D2B] text-[#E8DCC4] hover:bg-[#162D1F] transition-colors shadow-sm cursor-pointer"
              >
                <Sparkles size={16} />
                <span>Sign In / Create Account</span>
              </button>
            )}
          </div>
        </nav>

        {/* Classy Table Booking Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-cream-200/90 to-cream-100 border border-cream-300 text-stone-800 space-y-2">
          <div className="flex items-center gap-2 text-forest-900 font-serif font-bold text-sm">
            <Sparkles size={16} className="text-rust-600" />
            <span>Table Reservation</span>
          </div>
          <p className="text-xs text-stone-600 leading-relaxed">
            Planning a private dinner or rooftop salon at Maison Aurelia?
          </p>
          <button
            onClick={onOpenReservation}
            className="w-full mt-1 py-2 px-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-100 text-xs font-semibold tracking-wide shadow-sm transition"
          >
            Reserve Your Table
          </button>
        </div>

      </div>
    </aside>
  );
}
