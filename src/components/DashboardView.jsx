import React from 'react';
import FoodCard from './FoodCard';
import { 
  Sparkles, 
  ArrowRight, 
  Award, 
  Clock, 
  Calendar, 
  Heart, 
  ShoppingBag, 
  ChefHat, 
  UtensilsCrossed,
  MapPin,
  Star,
  Flame
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/reviews';

export default function DashboardView({
  dishes,
  favorites,
  onToggleFavorite,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onExploreMenu,
  onOpenReservation,
  onViewReservations,
  ordersCount,
  reservations = [],
  userProfile,
  soldOutDishIds = []
}) {
  const chefPicks = dishes.filter(d => d.badge === "Chef's Pick" || d.badge === "Bestseller").slice(0, 3);
  const trendingDishes = dishes.slice(3, 6);
  const latestRes = reservations.length > 0 ? reservations[0] : null;

  return (
    <div className="space-y-8">
      
      {/* Luxury Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-forest-950 text-cream-100 shadow-elevated border border-forest-800">
        {/* Background Overlay Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-900/90 to-transparent" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-800/90 border border-rust-500/40 text-rust-400 text-xs font-semibold tracking-wide">
            <Sparkles size={13} className="text-rust-400" />
            <span>Welcome to Maison Aurelia · Grand Dining & Suites</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-cream-50 leading-[1.15] tracking-tight">
            Where Heritage Embers Meet Classy Dining.
          </h1>

          <p className="text-cream-300 text-xs sm:text-sm leading-relaxed max-w-xl">
            Savour artisanal Awadhi biryanis, slow-simmered butter curries, wood-fired delights, and handcrafted mocktails. Pre-order and set your arrival time so every dish is served piping hot on your schedule!
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onExploreMenu}
              className="py-3 px-6 rounded-2xl bg-rust-600 hover:bg-rust-700 active:scale-95 text-white font-semibold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
            >
              <span>Explore Menu & Order</span>
              <ArrowRight size={16} />
            </button>

            <button
              onClick={onOpenReservation}
              className="py-3 px-6 rounded-2xl bg-forest-800 hover:bg-forest-700 active:scale-95 text-cream-100 font-semibold text-xs sm:text-sm border border-forest-700 transition flex items-center gap-2"
            >
              <Calendar size={16} className="text-rust-400" />
              <span>Book a Classy Table</span>
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="pt-4 border-t border-forest-800/80 flex flex-wrap items-center gap-6 text-xs text-cream-300">
            <div className="flex items-center gap-1.5">
              <Star size={14} className="text-amber-400 fill-amber-400" />
              <span className="font-bold text-cream-100">{RESTAURANT_INFO.rating} Rating</span>
              <span className="opacity-70">(Google & Justdial)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock size={14} className="text-rust-400" />
              <span>Timings: {RESTAURANT_INFO.timings.split('(')[0]}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin size={14} className="text-rust-400" />
              <span>74 Royal Promenade, Luxury Hotel District</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Table Reservation Status Banner (If Customer has a booked table) */}
      {latestRes && (() => {
        const s = (latestRes.status || '').toLowerCase();
        const isPending = s.includes('pending') || s.includes('inquiry');
        const isConfirmed = s.includes('confirm') || s.includes('approved');
        const isDeclined = s.includes('decline') || s.includes('cancel');

        const pillBg = isPending
          ? 'bg-amber-100 text-amber-800 border-amber-300'
          : isConfirmed
            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
            : isDeclined
              ? 'bg-rose-100 text-rose-800 border-rose-300'
              : 'bg-purple-100 text-purple-800 border-purple-300';

        return (
          <div className="bg-white rounded-3xl p-5 border border-cream-200/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in hover:border-forest-300 transition">
            <div className="flex items-center gap-3.5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold flex-shrink-0 ${
                isPending ? 'bg-amber-100 text-amber-800' : isConfirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-forest-100 text-forest-900'
              }`}>
                <Calendar size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-stone-900 text-base">
                    Table Booking #{latestRes.id || 'ACTIVE'}
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${pillBg}`}>
                    {isPending && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                    <span>{latestRes.status || 'Pending Approval'}</span>
                  </span>
                </div>
                <p className="text-xs text-stone-600 mt-0.5">
                  <strong>{latestRes.table_name || latestRes.tableName || (latestRes.table_id ? `Table ${latestRes.table_id}` : 'Reserved Table')}</strong> · {latestRes.reservation_date || latestRes.reservationDate} at {latestRes.time_slot || latestRes.timeSlot} ({latestRes.party_size || latestRes.partySize})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onViewReservations}
              className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-100 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap self-start sm:self-auto"
            >
              <span>View Booking Status & Voucher</span>
              <ArrowRight size={14} />
            </button>
          </div>
        );
      })()}

      {/* Highlights & Activity Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-cream-200 shadow-soft flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-forest-50 text-forest-900 flex items-center justify-center font-bold">
            <Award size={22} className="text-forest-800" />
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium block">Loyalty Membership</span>
            <span className="font-serif font-bold text-stone-900 text-lg">
              {userProfile.tier}
            </span>
            <span className="text-[11px] text-rust-600 block font-semibold">{userProfile.points} points active</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-cream-200 shadow-soft flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-rust-50 text-rust-600 flex items-center justify-center font-bold">
            <ShoppingBag size={22} />
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium block">Orders Tracked</span>
            <span className="font-serif font-bold text-stone-900 text-lg">
              {ordersCount} Orders
            </span>
            <span className="text-[11px] text-stone-500 block">Pre-timed arrival scheduling</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-cream-200 shadow-soft flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-cream-200 text-stone-800 flex items-center justify-center font-bold">
            <Heart size={22} className="text-rust-600 fill-rust-600" />
          </div>
          <div>
            <span className="text-xs text-stone-500 font-medium block">Saved Wishlist</span>
            <span className="font-serif font-bold text-stone-900 text-lg">
              {favorites.length} Dishes
            </span>
            <span className="text-[11px] text-stone-500 block">Instant "Add All to Cart"</span>
          </div>
        </div>
      </div>

      {/* Chef's Signature Picks Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Flame size={18} className="text-rust-600" />
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Chef's Signature Selections
              </h2>
            </div>
            <p className="text-stone-500 text-xs sm:text-sm mt-0.5">
              Handpicked masterpieces cooked slow on embers and charcoal tandoor.
            </p>
          </div>

          <button
            onClick={onExploreMenu}
            className="text-xs sm:text-sm font-semibold text-forest-900 hover:text-rust-600 flex items-center gap-1 transition"
          >
            <span>View Complete Menu</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {chefPicks.map((dish) => {
            const isFav = favorites.includes(dish.id);
            const cartItem = cart.find(i => i.id === dish.id);
            return (
              <FoodCard
                key={dish.id}
                dish={dish}
                isFavorite={isFav}
                onToggleFavorite={onToggleFavorite}
                cartQuantity={cartItem ? cartItem.quantity : 0}
                onAddToCart={onAddToCart}
                onUpdateCartQty={onUpdateCartQty}
                isSoldOut={soldOutDishIds.includes(dish.id)}
              />
            );
          })}
        </div>
      </div>

      {/* Artisanal Pasta, Pizza & Bites */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ChefHat size={18} className="text-forest-800" />
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Popular with Food Lovers
              </h2>
            </div>
            <p className="text-stone-500 text-xs sm:text-sm mt-0.5">
              Loved by gastronomy connoisseurs and high-society travelers worldwide.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {trendingDishes.map((dish) => {
            const isFav = favorites.includes(dish.id);
            const cartItem = cart.find(i => i.id === dish.id);
            return (
              <FoodCard
                key={dish.id}
                dish={dish}
                isFavorite={isFav}
                onToggleFavorite={onToggleFavorite}
                cartQuantity={cartItem ? cartItem.quantity : 0}
                onAddToCart={onAddToCart}
                onUpdateCartQty={onUpdateCartQty}
                isSoldOut={soldOutDishIds.includes(dish.id)}
              />
            );
          })}
        </div>
      </div>

    </div>
  );
}
