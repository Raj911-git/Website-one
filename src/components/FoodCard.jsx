import React, { useState } from 'react';
import { Heart, Clock, Star, Plus, Minus, Check } from 'lucide-react';

export default function FoodCard({ 
  dish, 
  isFavorite, 
  onToggleFavorite, 
  cartQuantity = 0, 
  onAddToCart, 
  onUpdateCartQty,
  isSoldOut = false
}) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(dish);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <div className="bg-white rounded-3xl p-3 sm:p-3.5 border border-cream-200/90 shadow-card hover:shadow-elevated transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Image Container with Badge and Heart */}
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-cream-200">
          {/* Badge / Sold Out Banner */}
          {isSoldOut ? (
            <div className="absolute top-2.5 left-2.5 z-10">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-md bg-rose-700 text-white">
                Sold Out Today
              </span>
            </div>
          ) : dish.badge ? (
            <div className="absolute top-2.5 left-2.5 z-10">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-md ${dish.badgeColor || 'bg-forest-900 text-cream-100'}`}>
                {dish.badge}
              </span>
            </div>
          ) : null}

          {/* Favorite Toggle Button matching reference */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(dish.id);
            }}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white backdrop-blur-sm flex items-center justify-center shadow-md transition-transform duration-200 hover:scale-110 active:scale-95"
          >
            <Heart 
              size={16} 
              className={`transition-colors duration-200 ${
                isFavorite 
                  ? 'fill-rust-600 text-rust-600' 
                  : 'text-stone-400 hover:text-rust-500'
              }`} 
            />
          </button>

          {/* Dish Image */}
          <img
            src={dish.image}
            alt={dish.name}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-cream-200 animate-pulse text-stone-400 text-xs font-serif">
              Maison Aurelia...
            </div>
          )}
        </div>

        {/* Title & Price Row matching reference */}
        <div className="mt-3.5 flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 line-clamp-1 group-hover:text-forest-900 transition">
              {dish.name}
            </h3>
            <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">
              {dish.description}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <span className="font-serif font-bold text-base sm:text-lg text-rust-600">
              ₹{dish.price}
            </span>
          </div>
        </div>

        {/* Prep Time & Rating Row matching reference */}
        <div className="mt-2.5 flex items-center gap-4 text-xs text-stone-600">
          <span className="flex items-center gap-1">
            <Clock size={13} className="text-stone-400" />
            <span>{dish.prepTime}</span>
          </span>
          <span className="flex items-center gap-1 font-medium">
            <Star size={13} className="text-amber-500 fill-amber-500" />
            <span className="text-stone-800">{dish.rating}</span>
            <span className="text-stone-400 text-[11px]">({dish.reviewsCount})</span>
          </span>
          {dish.isVeg ? (
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span> Veg
            </span>
          ) : (
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-red-800">
              <span className="w-2 h-2 rounded-full bg-red-600"></span> Non-Veg
            </span>
          )}
        </div>
      </div>

      {/* Add To Cart Button matching reference style */}
      <div className="mt-4 pt-1">
        {isSoldOut ? (
          <button
            disabled
            className="w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide bg-stone-200 text-stone-500 cursor-not-allowed flex items-center justify-center gap-1.5"
          >
            <span>Sold Out Today</span>
          </button>
        ) : cartQuantity > 0 ? (
          <div className="flex items-center justify-between bg-forest-900 text-cream-100 rounded-xl px-2 py-1.5 shadow-md">
            <button
              onClick={() => onUpdateCartQty(dish.id, cartQuantity - 1)}
              className="w-8 h-8 rounded-lg bg-forest-800 hover:bg-forest-700 flex items-center justify-center text-cream-100 active:scale-95 transition"
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>
            <span className="font-semibold text-sm px-2">
              {cartQuantity} in cart
            </span>
            <button
              onClick={() => onUpdateCartQty(dish.id, cartQuantity + 1)}
              className="w-8 h-8 rounded-lg bg-forest-800 hover:bg-forest-700 flex items-center justify-center text-cream-100 active:scale-95 transition"
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            className={`w-full py-2.5 px-4 rounded-xl font-medium text-xs sm:text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 shadow-sm ${
              justAdded 
                ? 'bg-emerald-700 text-white' 
                : 'bg-forest-800 hover:bg-forest-900 active:scale-[0.99] text-cream-50'
            }`}
          >
            {justAdded ? (
              <>
                <Check size={16} />
                <span>Added to Order</span>
              </>
            ) : (
              <>
                <Plus size={16} />
                <span>+ Add to Cart</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
