import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Flame, Star, Clock, ChefHat, Heart, Award } from 'lucide-react';
import { DISHES } from '../data/dishes';

/**
 * LuxuryCulinaryShowcase
 * ─────────────────────────────────────────────────────────────────
 * Replaces the 3D model with an award-winning interactive culinary
 * experience centerpiece styled in Forest Green (#1F3D2B) and Sand Beige (#E8DCC4)
 */
export default function LuxuryCulinaryShowcase({ onEnterApp, onQuickOrderDish }) {
  const showcaseDishes = [
    {
      id: 1,
      name: 'Prime Wagyu & Truffle Brioche',
      tagline: 'Double-aged cheddar, charred shallot confit, house black truffle glaze on toasted gold brioche',
      tag: "Chef's Signature Burger",
      category: 'Artisanal Hearth',
      price: '₹380',
      rating: '4.95',
      prep: '18 min',
      calories: '620 kcal',
      chef: 'Chef Laurent V.',
      image: '/images/real_3d_burger.webp',
      pairing: 'Vintage Merlot 2018',
      accents: 'Fresh Brioche · Truffle Glaze · Aged Cheddar'
    },
    {
      id: 4,
      name: 'Napoli Wood-Fired Mozzarella Burst',
      tagline: 'San Marzano slow reduction, hand-torn buffalo mozzarella, cured pepperoni & crisp basil leaves',
      tag: 'Leopard Crust Pizza',
      category: 'Wood-Fired Hearth',
      price: '₹410',
      rating: '4.98',
      prep: '14 min',
      calories: '740 kcal',
      chef: 'Chef Matteo R.',
      image: '/images/real_3d_pizza.webp',
      pairing: 'Barolo Riserva 2017',
      accents: '48h Fermented Dough · San Marzano · Buffalo Mozzarella'
    },
    {
      id: 8,
      name: 'Sovereign Saffron Awadhi Biryani',
      tagline: 'Slow-simmered Awadhi basmati sealed in terracotta with 24K edible gold leaf & rare saffron',
      tag: 'Imperial Jewel',
      category: 'Slow Terracotta',
      price: '₹490',
      rating: '4.99',
      prep: '25 min',
      calories: '580 kcal',
      chef: 'Master Chef Tariq',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=640&fm=webp&q=70',
      pairing: 'Grand Champagne Brut',
      accents: '24K Gold Leaf · Royal Awadhi Spices · Terracotta Dum'
    }
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const activeItem = showcaseDishes[activeIdx];

  // Auto rotate showcase
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % showcaseDishes.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [showcaseDishes.length]);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-[#162D1F]/90 border border-[#E8DCC4]/20 shadow-2xl p-4 sm:p-5">
      
      {/* Header Pill & Tabs */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 mb-4">
        
        {/* Curated Repertoire Label */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#E8DCC4] animate-ping" aria-hidden="true" />
          <span className="text-[11px] uppercase tracking-[0.2em] font-extrabold text-[#E8DCC4]">
            Chef's Reserve Selection
          </span>
        </div>

        {/* Quick Tabs */}
        <div className="flex items-center bg-[#1F3D2B] p-1 rounded-full border border-[#E8DCC4]/20">
          {showcaseDishes.map((dish, i) => (
            <button
              key={dish.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeIdx === i
                  ? 'bg-[#E8DCC4] text-[#1F3D2B] shadow-sm'
                  : 'text-[#E8DCC4]/70 hover:text-[#E8DCC4]'
              }`}
            >
              {i === 0 ? '🍔 Burger' : i === 1 ? '🍕 Pizza' : '👑 Biryani'}
            </button>
          ))}
        </div>

      </div>

      {/* Main Visual Display Card */}
      <div className="relative rounded-2xl overflow-hidden border border-[#E8DCC4]/20 group aspect-[16/11] sm:aspect-[16/10] bg-[#122419]">
        
        {/* Cinematic Imagery */}
        <img
          key={activeItem.id}
          src={activeItem.image}
          alt={activeItem.name}
          width={900}
          height={563}
          fetchPriority="high"
          loading="eager"
          decoding="sync"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Ambient Dark Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#14291D] via-[#14291D]/45 to-transparent" />

        {/* Floating Top Badge */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#E8DCC4] text-[#1F3D2B] shadow-lg flex items-center gap-1.5">
            <Sparkles size={11} className="text-[#1F3D2B]" aria-hidden="true" />
            <span>{activeItem.tag}</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#162D1F]/90 text-[#E8DCC4] border border-[#E8DCC4]/30 backdrop-blur-md">
            <Award size={11} className="text-[#E8DCC4]" aria-hidden="true" />
            <span>{activeItem.rating} ★ Rated</span>
          </span>
        </div>

        {/* Floating Top-Right Price Tag */}
        <div className="absolute top-3.5 right-3.5">
          <div className="px-3.5 py-1.5 rounded-full bg-[#162D1F]/95 backdrop-blur-md border border-[#E8DCC4]/40 shadow-xl text-right">
            <span className="text-[9px] uppercase tracking-wider text-[#E8DCC4]/70 block font-semibold">Tasting Price</span>
            <span className="text-base sm:text-lg font-bold text-[#E8DCC4]">{activeItem.price}</span>
          </div>
        </div>

        {/* Bottom Details Overlay */}
        <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-10 space-y-2">
          
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#E8DCC4]/80 block">
              {activeItem.category} · {activeItem.chef}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#E8DCC4] leading-tight">
              {activeItem.name}
            </h2>
            <p className="text-xs text-[#E8DCC4]/80 line-clamp-2 font-normal leading-relaxed max-w-lg">
              {activeItem.tagline}
            </p>
          </div>

          {/* Quick specs pill bar */}
          <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#E8DCC4]/90">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1F3D2B]/90 border border-[#E8DCC4]/30">
              <Clock size={11} className="text-[#E8DCC4]" aria-hidden="true" />
              <span>{activeItem.prep} Prep</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1F3D2B]/90 border border-[#E8DCC4]/30">
              <Flame size={11} className="text-[#E8DCC4]" aria-hidden="true" />
              <span>{activeItem.calories}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1F3D2B]/90 text-[#E8DCC4] border border-[#E8DCC4]/30">
              <span>🍷 {activeItem.pairing}</span>
            </span>
          </div>

        </div>

      </div>

      {/* Bottom Action Strip */}
      <div className="mt-3.5 pt-3 border-t border-[#E8DCC4]/20 flex items-center justify-between gap-3">
        
        {/* Accents preview */}
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-wider text-[#E8DCC4]/70 block">Culinary Craft</span>
          <span className="text-xs font-medium text-[#E8DCC4] truncate block">
            {activeItem.accents}
          </span>
        </div>

        {/* Order Ahead Trigger */}
        <button
          type="button"
          onClick={() => {
            const fullDish = DISHES.find((d) => d.id === activeItem.id) || DISHES[0];
            if (onQuickOrderDish) onQuickOrderDish(fullDish);
            if (onEnterApp) onEnterApp('menu');
          }}
          className="flex-shrink-0 inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#E8DCC4] hover:bg-[#F5EFE3] active:scale-95 text-[#1F3D2B] font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer group"
        >
          <span>Order Tasting</span>
          <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
        </button>

      </div>

    </div>
  );
}
