import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Flame, Star, Clock, ChefHat, Heart, Award } from 'lucide-react';
import { DISHES } from '../data/dishes';

/**
 * LuxuryCulinaryShowcase
 * ─────────────────────────────────────────────────────────────────
 * Replaces the 3D model with an award-winning interactive culinary
 * experience centerpiece featuring:
 *  • Curated Artisan Highlights with cinematic studio photography
 *  • Interactive dish switcher tabs with real-time badges
 *  • Live Chef's Reserve card with prep time, critique score & ingredients
 *  • Fluid transitions, floating prestige badge, and direct order CTA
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
      image: '/images/real_3d_burger.jpg',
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
      image: '/images/real_3d_pizza.jpg',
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
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=80',
      pairing: 'Grand Champagne Brut',
      accents: '24K Gold Leaf · Royal Awadhi Spices · Terracotta Dum'
    }
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const activeItem = showcaseDishes[activeIdx];

  // Auto-cycle through items slowly
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % showcaseDishes.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [showcaseDishes.length]);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-b from-[#221307] via-[#160D05] to-[#0A0502] border border-[#713600]/40 shadow-2xl p-4 sm:p-5">
      
      {/* Top Ambient Glow */}
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#C05800]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-60 h-60 bg-[#2E6F40]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Pill & Tabs */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 mb-4">
        
        {/* Curated Repertoire Label */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#C05800] animate-ping" />
          <span className="text-[11px] uppercase tracking-[0.2em] font-extrabold text-[#FDFBD4]/90">
            Chef's Reserve Selection
          </span>
        </div>

        {/* Quick Tabs */}
        <div className="flex items-center bg-[#2C1808]/90 backdrop-blur-md p-1 rounded-xl border border-[#713600]/60">
          {showcaseDishes.map((dish, i) => (
            <button
              key={dish.id}
              onClick={() => setActiveIdx(i)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeIdx === i
                  ? 'bg-gradient-to-r from-[#C05800] to-[#8C3F00] text-[#FDFBD4] shadow-md border border-[#FDFBD4]/25 scale-102'
                  : 'text-[#FDFBD4]/60 hover:text-white'
              }`}
            >
              {i === 0 ? '🍔 Burger' : i === 1 ? '🍕 Pizza' : '👑 Biryani'}
            </button>
          ))}
        </div>

      </div>

      {/* Main Visual Display Card */}
      <div className="relative rounded-2xl overflow-hidden border border-[#713600]/40 group aspect-[16/11] sm:aspect-[16/10] bg-[#120803]">
        
        {/* Cinematic Imagery */}
        <img
          key={activeItem.id}
          src={activeItem.image}
          alt={activeItem.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Ambient Dark Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0502] via-[#0A0502]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0502]/70 via-transparent to-transparent hidden sm:block" />

        {/* Floating Top Badge */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-gradient-to-r from-[#C05800] to-[#8C3F00] text-[#FDFBD4] border border-[#FDFBD4]/30 shadow-lg flex items-center gap-1.5">
            <Sparkles size={11} className="text-[#FDFBD4]" />
            <span>{activeItem.tag}</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#1A0E04]/80 text-[#CFFFDC] border border-[#2E6F40]/50 backdrop-blur-md">
            <Award size={11} className="text-[#68BA7F]" />
            <span>{activeItem.rating} ★ Rated</span>
          </span>
        </div>

        {/* Floating Top-Right Price Tag */}
        <div className="absolute top-3.5 right-3.5">
          <div className="px-3.5 py-1.5 rounded-xl bg-[#1A0E04]/90 backdrop-blur-md border border-[#C05800]/50 shadow-xl text-right">
            <span className="text-[10px] uppercase tracking-wider text-[#C05800] block font-semibold">Tasting Price</span>
            <span className="font-serif text-lg sm:text-xl font-bold text-[#FDFBD4]">{activeItem.price}</span>
          </div>
        </div>

        {/* Bottom Details Overlay */}
        <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-10 space-y-2">
          
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#68BA7F] block">
              {activeItem.category} · {activeItem.chef}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#FDFBD4] leading-tight">
              {activeItem.name}
            </h3>
            <p className="text-xs text-[#FDFBD4]/75 line-clamp-2 font-light leading-relaxed max-w-lg">
              {activeItem.tagline}
            </p>
          </div>

          {/* Quick specs pill bar */}
          <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#FDFBD4]/80">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A1708]/80 border border-[#713600]/50">
              <Clock size={11} className="text-[#C05800]" />
              <span>{activeItem.prep} Prep</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2A1708]/80 border border-[#713600]/50">
              <Flame size={11} className="text-[#C05800]" />
              <span>{activeItem.calories}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#192B1F]/80 text-[#CFFFDC] border border-[#2E6F40]/50">
              <span>🍷 {activeItem.pairing}</span>
            </span>
          </div>

        </div>

      </div>

      {/* Bottom Action Strip */}
      <div className="mt-3.5 pt-3 border-t border-[#713600]/40 flex items-center justify-between gap-3">
        
        {/* Accents preview */}
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-wider text-[#FDFBD4]/50 block">Culinary Craft</span>
          <span className="text-xs font-medium text-[#FDFBD4]/90 truncate block">
            {activeItem.accents}
          </span>
        </div>

        {/* Order Ahead Trigger */}
        <button
          onClick={() => {
            const fullDish = DISHES.find((d) => d.id === activeItem.id) || DISHES[0];
            if (onQuickOrderDish) onQuickOrderDish(fullDish);
            if (onEnterApp) onEnterApp('menu');
          }}
          className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C05800] to-[#713600] hover:brightness-110 active:scale-95 text-[#FDFBD4] font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer border border-[#FDFBD4]/20 group"
        >
          <span>Order Tasting</span>
          <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
        </button>

      </div>

    </div>
  );
}
