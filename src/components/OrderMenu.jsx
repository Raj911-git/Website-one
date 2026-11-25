import React, { useState } from 'react';
import FoodCard from './FoodCard';
import { CATEGORIES } from '../data/dishes';
import { Search, Filter, SlidersHorizontal, Flame, Sparkles } from 'lucide-react';

export default function OrderMenu({
  dishes,
  favorites,
  onToggleFavorite,
  cart,
  onAddToCart,
  onUpdateCartQty,
  searchQuery,
  setSearchQuery,
  soldOutDishIds = []
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [dietaryFilter, setDietaryFilter] = useState("all"); // 'all' | 'veg' | 'non-veg'
  const [sortBy, setSortBy] = useState("popular"); // 'popular' | 'rating' | 'price-asc' | 'price-desc' | 'time'

  // Filter logic
  const filteredDishes = dishes.filter(dish => {
    // Category check
    if (selectedCategory !== "All" && selectedCategory !== "Favorites") {
      if (dish.category !== selectedCategory) return false;
    }
    if (selectedCategory === "Favorites") {
      if (!favorites.includes(dish.id)) return false;
    }

    // Dietary check
    if (dietaryFilter === 'veg' && !dish.isVeg) return false;
    if (dietaryFilter === 'non-veg' && dish.isVeg) return false;

    // Search query check
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = dish.name.toLowerCase().includes(q);
      const matchDesc = dish.description.toLowerCase().includes(q);
      const matchCategory = dish.category.toLowerCase().includes(q);
      const matchTags = dish.tags?.some(t => t.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchCategory && !matchTags) return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'time') return parseInt(a.prepTime) - parseInt(b.prepTime);
    return b.reviewsCount - a.reviewsCount; // popular
  });

  return (
    <div className="space-y-6">
      
      {/* Title & Search bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
            Curated Dining Menu
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Crafted with artisanal heritage, charcoal embers, and farm-fresh ingredients.
          </p>
        </div>

        {/* Live Search input */}
        <div className="relative w-full md:w-72">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search curries, pizzas, kebabs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-cream-300 focus:outline-none focus:ring-2 focus:ring-forest-800 text-sm text-stone-800 placeholder-stone-400 shadow-sm"
          />
        </div>
      </div>

      {/* Filter and Category Controls */}
      <div className="bg-white/80 rounded-2xl p-3 border border-cream-200/80 shadow-soft space-y-3">
        {/* Horizontal Category Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                selectedCategory === cat
                  ? 'bg-forest-900 text-cream-100 shadow-md'
                  : 'bg-cream-100 text-stone-700 hover:bg-cream-200/80 hover:text-stone-900'
              }`}
            >
              {cat === 'All' && '✦ '}
              {cat}
            </button>
          ))}
        </div>

        {/* Secondary controls: Veg / Non-veg & Sorting */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cream-100 text-xs sm:text-sm">
          {/* Dietary toggle */}
          <div className="flex items-center gap-1.5 bg-cream-100 p-1 rounded-xl">
            <button
              onClick={() => setDietaryFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                dietaryFilter === 'all' ? 'bg-white shadow-xs text-stone-900 font-bold' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All Diet
            </button>
            <button
              onClick={() => setDietaryFilter('veg')}
              className={`px-3 py-1 rounded-lg font-medium flex items-center gap-1 transition ${
                dietaryFilter === 'veg' ? 'bg-white shadow-xs text-emerald-800 font-bold' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span> Veg Only
            </button>
            <button
              onClick={() => setDietaryFilter('non-veg')}
              className={`px-3 py-1 rounded-lg font-medium flex items-center gap-1 transition ${
                dietaryFilter === 'non-veg' ? 'bg-white shadow-xs text-red-800 font-bold' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-red-600"></span> Non-Veg
            </button>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-stone-500 flex items-center gap-1">
              <SlidersHorizontal size={14} /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-cream-300 rounded-xl px-2.5 py-1 text-xs text-stone-700 font-medium focus:outline-none focus:ring-1 focus:ring-forest-800"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated (★)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="time">Fastest Preparation</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count Banner */}
      <div className="flex items-center justify-between text-xs text-stone-500 px-1">
        <span>Showing {filteredDishes.length} dishes in {selectedCategory}</span>
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="text-rust-600 hover:underline font-medium"
          >
            Clear Search Filter
          </button>
        )}
      </div>

      {/* Dishes Grid */}
      {filteredDishes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
          {filteredDishes.map((dish) => {
            const isFav = favorites.includes(dish.id);
            const cartItem = cart.find(item => item.id === dish.id);
            const quantity = cartItem ? cartItem.quantity : 0;

            return (
              <FoodCard
                key={dish.id}
                dish={dish}
                isFavorite={isFav}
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
        <div className="bg-white/80 rounded-3xl p-12 text-center border border-cream-300 max-w-md mx-auto my-12 space-y-3">
          <p className="font-serif text-xl font-bold text-stone-800">No dishes found</p>
          <p className="text-sm text-stone-500">
            Try adjusting your search query, selecting "All Diet", or clearing categories.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setDietaryFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-forest-800 text-cream-100 text-xs font-semibold hover:bg-forest-900 transition"
          >
            Reset All Filters
          </button>
        </div>
      )}

    </div>
  );
}
