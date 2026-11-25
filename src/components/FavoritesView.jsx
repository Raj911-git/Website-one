import React from 'react';
import FoodCard from './FoodCard';
import { Heart, ShoppingBag, Sparkles, ArrowRight } from 'lucide-react';

export default function FavoritesView({
  dishes,
  favorites,
  onToggleFavorite,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onAddAllFavoritesToCart,
  onExploreMenu,
  soldOutDishIds = []
}) {
  const favoriteDishes = dishes.filter(d => favorites.includes(d.id));

  return (
    <div className="space-y-6">
      
      {/* Top Banner matching reference image exactly */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-cream-200">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
            Favorites
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            {favoriteDishes.length} {favoriteDishes.length === 1 ? 'dish' : 'dishes'} saved to your wishlist.
          </p>
        </div>

        {favoriteDishes.length > 0 && (
          <button
            onClick={() => onAddAllFavoritesToCart(favoriteDishes)}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-rust-600 hover:bg-rust-700 active:scale-95 text-white font-semibold text-sm shadow-md transition-all duration-200"
          >
            <ShoppingBag size={17} />
            <span>Add All to Cart</span>
          </button>
        )}
      </div>

      {/* Grid of Dishes matching reference image */}
      {favoriteDishes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {favoriteDishes.map((dish) => {
            const cartItem = cart.find(item => item.id === dish.id);
            const quantity = cartItem ? cartItem.quantity : 0;

            return (
              <FoodCard
                key={dish.id}
                dish={dish}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                cartQuantity={quantity}
                onAddToCart={onAddToCart}
                onUpdateCartQty={onUpdateCartQty}
                isSoldOut={soldOutDishIds.includes(dish.id)}
              />
            );
          })}
        </div>
      ) : (
        <div className="bg-white/80 rounded-3xl p-10 text-center border border-cream-300 max-w-xl mx-auto my-12 space-y-4">
          <div className="w-16 h-16 rounded-full bg-rust-50 text-rust-600 flex items-center justify-center mx-auto">
            <Heart size={32} />
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900">Your Wishlist is Empty</h3>
          <p className="text-stone-600 text-sm max-w-md mx-auto leading-relaxed">
            Discover our curated kebabs, slow-simmered curries, artisan pizzas, and desserts. Click the heart icon on any dish to save your favorites here.
          </p>
          <button
            onClick={onExploreMenu}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-medium text-sm transition shadow-md"
          >
            <span>Explore Order Menu</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Aesthetic recommendation strip */}
      {favoriteDishes.length > 0 && (
        <div className="mt-8 p-5 rounded-2xl bg-forest-900 text-cream-100 flex flex-col md:flex-row items-center justify-between gap-4 shadow-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-rust-400 flex items-center justify-center flex-shrink-0">
              <Sparkles size={20} />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-cream-50">
                Planning Dine-In or Private Tasting at Maison Aurelia?
              </h4>
              <p className="text-xs text-cream-300/80 mt-0.5">
                Set your exact arrival time when checking out so everything is served piping hot without waiting!
              </p>
            </div>
          </div>
          <button
            onClick={() => onAddAllFavoritesToCart(favoriteDishes)}
            className="px-5 py-2 rounded-xl bg-rust-600 hover:bg-rust-700 text-white font-semibold text-xs tracking-wide flex-shrink-0 transition shadow-sm"
          >
            Order All Favorites Now
          </button>
        </div>
      )}

    </div>
  );
}
