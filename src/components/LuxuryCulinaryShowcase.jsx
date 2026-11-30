import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Flame, 
  Star, 
  Clock, 
  Award, 
  Wine, 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  Info,
  ShieldCheck,
  Utensils
} from 'lucide-react';
import { DISHES } from '../data/dishes';

/**
 * LuxuryCulinaryShowcase
 * ─────────────────────────────────────────────────────────────────
 * Masterclass Culinary Studio Showcase.
 * Built with award-winning craft, editorial typography, and sensory 
 * storytelling in Forest Green (#1F3D2B) and Sand Beige (#E8DCC4).
 */
export default function LuxuryCulinaryShowcase({ onEnterApp, onQuickOrderDish }) {
  const showcaseDishes = [
    {
      id: 1,
      typeKey: 'burger',
      name: 'Prime Wagyu & Truffle Brioche',
      frenchSubtitle: 'Bœuf Wagyu affiné, brioche dorée & truffe noire',
      tagline: 'Double-aged cheddar, charred shallot confit, and house black truffle reduction nestled in toasted golden brioche.',
      tag: "Chef's Signature Burger",
      category: 'Artisanal Hearth',
      origin: 'Kobe Reserve & Normandy Butter',
      price: '₹380',
      priceEuro: '€16',
      rating: '4.95',
      prep: '18 min',
      calories: '620 kcal',
      chef: 'Chef Laurent V.',
      image: '/images/real_3d_burger.webp',
      sommelier: 'Vintage Merlot 2018 · Saint-Émilion Grand Cru',
      sommelierNote: 'Velvety blackberry and cigar box notes cut cleanly through rich wagyu marbling.',
      accents: ['Brioche Pur Beurre', 'Truffe Noire du Périgord', 'Aged Cheddar 24M'],
      sensory: {
        crust: 'Caramelized Sear',
        texture: 'Ultra-Juicy & Pillowy',
        flame: 'Cast-Iron Charcoal Hearth'
      }
    },
    {
      id: 4,
      typeKey: 'pizza',
      name: 'Napoli Wood-Fired Mozzarella Burst',
      frenchSubtitle: 'Pizza napolitaine au feu de bois & mozzarella di bufala',
      tagline: 'San Marzano slow reduction, hand-torn buffalo mozzarella, cured pepperoni and crisp garden basil leaves.',
      tag: 'Leopard Crust Pizza',
      category: 'Wood-Fired Hearth',
      origin: 'Campania & San Marzano D.O.P.',
      price: '₹410',
      priceEuro: '€18',
      rating: '4.98',
      prep: '14 min',
      calories: '740 kcal',
      chef: 'Chef Matteo R.',
      image: '/images/real_3d_pizza.webp',
      sommelier: 'Barolo Riserva 2017 · Cantina Mascarello',
      sommelierNote: 'Earthy tannins and dried cherry aromas elevate molten buffalo fior di latte and crisp pepperoni.',
      accents: ['48h Fermented Dough', 'San Marzano D.O.P.', 'Fior di Latte Campana'],
      sensory: {
        crust: 'Leopard Blistered Canotto',
        texture: 'Light, Airy & Tender',
        flame: '480°C Live Oak Fire'
      }
    },
    {
      id: 8,
      typeKey: 'biryani',
      name: 'Sovereign Saffron Awadhi Biryani',
      frenchSubtitle: 'Riz basmati d’exception au safran & cuisson en terre cuite',
      tagline: 'Slow-simmered Awadhi basmati sealed in terracotta with rare Kashmiri saffron, rose petal essence and edible gold leaf.',
      tag: 'Imperial Terracotta Dum',
      category: 'Slow Terracotta Hearth',
      origin: 'Awadh Royal Court Heritage',
      price: '₹490',
      priceEuro: '€22',
      rating: '4.99',
      prep: '25 min',
      calories: '580 kcal',
      chef: 'Master Chef Tariq M.',
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=80',
      sommelier: 'Grand Champagne Brut Réserve · Épernay',
      sommelierNote: 'Effervescent crisp minerality harmonizes with delicate saffron strands and aged green cardamom.',
      accents: ['Kashmiri Mongra Saffron', 'Aged Basmati 2 Years', '24K Edible Gold Leaf'],
      sensory: {
        crust: 'Slow Terracotta Seal',
        texture: 'Grain-Separated Silky Rice',
        flame: 'Gentle Dum Embers'
      }
    }
  ];

  const [activeIdx, setActiveIdx] = useState(1); // Default to Napoli Pizza
  const [isOrdered, setIsOrdered] = useState(false);
  const activeItem = showcaseDishes[activeIdx];

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % showcaseDishes.length);
    setIsOrdered(false);
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + showcaseDishes.length) % showcaseDishes.length);
    setIsOrdered(false);
  };

  const handleOrder = () => {
    setIsOrdered(true);
    const fullDish = DISHES.find((d) => d.id === activeItem.id) || DISHES[0];
    if (onQuickOrderDish) onQuickOrderDish(fullDish);
    if (onEnterApp) onEnterApp('menu');
    setTimeout(() => {
      setIsOrdered(false);
    }, 2000);
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-[#162D1F] border border-[#E8DCC4]/20 shadow-2xl p-4 sm:p-7 md:p-8">
      
      {/* =====================================================================
          STUDIO HEADER: Status & Drawn Vector Pill Switcher
         ===================================================================== */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8DCC4]/15 mb-6">
        
        {/* Studio Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#1F3D2B] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4]">
            <Utensils size={15} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#E8DCC4] animate-pulse" aria-hidden="true" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-extrabold text-[#E8DCC4]">
                Le Studio Gastronomique
              </span>
            </div>
            <p className="text-xs text-[#E8DCC4]/65 font-serif italic">
              Chef’s Reserve live culinary curation
            </p>
          </div>
        </div>

        {/* Drawn SVG Category Selector Pills (No emojis) */}
        <div 
          role="tablist" 
          aria-label="Chef's Reserve Dishes"
          className="flex items-center bg-[#1F3D2B] p-1.5 rounded-full border border-[#E8DCC4]/25 shadow-inner"
        >
          {showcaseDishes.map((dish, i) => (
            <button
              key={dish.id}
              type="button"
              role="tab"
              aria-selected={activeIdx === i}
              onClick={() => {
                setActiveIdx(i);
                setIsOrdered(false);
              }}
              className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                activeIdx === i
                  ? 'bg-[#E8DCC4] text-[#1F3D2B] shadow-md font-bold'
                  : 'text-[#E8DCC4]/75 hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              {/* Drawn vector icons */}
              {dish.typeKey === 'burger' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <path d="M4 11h16" />
                  <path d="M4 14h16" />
                  <path d="M6 18h12a2 2 0 0 0 2-2v-1H4v1a2 2 0 0 0 2 2Z" />
                  <path d="M5 11c0-4 3.5-7 7-7s7 3 7 7H5Z" />
                </svg>
              )}
              {dish.typeKey === 'pizza' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <path d="m12 2-8.5 17.5a2 2 0 0 0 1.8 2.5h13.4a2 2 0 0 0 1.8-2.5L12 2z" />
                  <circle cx="12" cy="11" r="1.5" />
                  <circle cx="9.5" cy="16.5" r="1" />
                  <circle cx="14.5" cy="16.5" r="1" />
                </svg>
              )}
              {dish.typeKey === 'biryani' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <path d="M4 17h16" />
                  <path d="M5 17c0-5 3.5-8 7-8s7 3 7 8" />
                  <circle cx="12" cy="7" r="2" />
                  <path d="M2 20h20" />
                </svg>
              )}
              <span>{dish.typeKey === 'burger' ? 'Wagyu Brioche' : dish.typeKey === 'pizza' ? 'Hearth Pizza' : 'Awadhi Biryani'}</span>
            </button>
          ))}
        </div>

      </div>

      {/* =====================================================================
          SHOWCASE BODY: Grand Split-Screen Layout
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-stretch">
        
        {/* LEFT COLUMN (COL 7): Cinematic Photography & Visual Stage */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          
          <div className="relative rounded-2xl overflow-hidden border border-[#E8DCC4]/25 bg-[#122419] aspect-[16/11] shadow-2xl group">
            
            {/* Cinematic Photography */}
            <img
              key={activeItem.id}
              src={activeItem.image}
              alt={activeItem.name}
              width={1000}
              height={680}
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80';
              }}
            />

            {/* Ambient Radial Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1C13] via-transparent to-[#0D1C13]/30 pointer-events-none" />

            {/* Floating Top Badges */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-[#E8DCC4] text-[#1F3D2B] shadow-lg">
                  <Sparkles size={12} className="text-[#1F3D2B]" />
                  <span>{activeItem.tag}</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#162D1F]/90 text-[#E8DCC4] border border-[#E8DCC4]/30 backdrop-blur-md">
                  <Award size={11} />
                  <span>{activeItem.rating} ★ Guide Selection</span>
                </span>
              </div>

              {/* Provenance Pill */}
              <span className="hidden md:inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-semibold bg-[#162D1F]/90 text-[#E8DCC4]/90 border border-[#E8DCC4]/20 backdrop-blur-md">
                <ShieldCheck size={11} className="text-[#E8DCC4]" />
                <span>{activeItem.origin}</span>
              </span>
            </div>

            {/* Bottom Hearth Specs Overlay */}
            <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-[#E8DCC4]/90">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#162D1F]/90 border border-[#E8DCC4]/30 backdrop-blur-md font-medium">
                  <Clock size={11} className="text-[#E8DCC4]" />
                  <span>{activeItem.prep}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#162D1F]/90 border border-[#E8DCC4]/30 backdrop-blur-md font-medium">
                  <Flame size={11} className="text-[#E8DCC4]" />
                  <span>{activeItem.sensory.flame}</span>
                </span>
              </div>

              {/* Navigation Arrows */}
              <div className="flex items-center gap-1.5 bg-[#162D1F]/90 p-1 rounded-full border border-[#E8DCC4]/30 backdrop-blur-md">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous tasting creation"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#E8DCC4] hover:bg-[#E8DCC4] hover:text-[#1F3D2B] transition-colors cursor-pointer"
                >
                  <ChevronLeft size={15} />
                </button>
                <span className="text-[11px] font-mono font-bold px-1 text-[#E8DCC4]">
                  0{activeIdx + 1} / 03
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next tasting creation"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#E8DCC4] hover:bg-[#E8DCC4] hover:text-[#1F3D2B] transition-colors cursor-pointer"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

          </div>

          {/* Key Artisanal Components Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-[#E8DCC4]/15">
            <span className="text-[10px] uppercase tracking-wider text-[#E8DCC4]/60 font-semibold mr-1">
              Terroir Ingredients:
            </span>
            {activeItem.accents.map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center text-[11px] px-2.5 py-0.5 rounded-full bg-[#1F3D2B] text-[#E8DCC4] border border-[#E8DCC4]/20 font-medium"
              >
                {item}
              </span>
            ))}
          </div>

        </div>

        {/* RIGHT COLUMN (COL 5): Chef & Sommelier Tasting Dossier */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-5 bg-[#122419]/90 border border-[#E8DCC4]/20 rounded-2xl p-5 sm:p-6 shadow-xl">
          
          <div className="space-y-4">
            
            {/* Header: Chef & Category */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#E8DCC4]/70">
                {activeItem.category} · {activeItem.chef}
              </span>
              <span className="text-xs font-mono text-[#E8DCC4]/70 font-semibold">
                {activeItem.calories}
              </span>
            </div>

            {/* Dish Titles */}
            <div className="space-y-1">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#E8DCC4] leading-snug tracking-tight font-bold">
                {activeItem.name}
              </h3>
              <p className="font-serif italic text-xs text-[#E8DCC4]/75">
                {activeItem.frenchSubtitle}
              </p>
            </div>

            {/* Sensory Description */}
            <p className="text-xs sm:text-sm text-[#E8DCC4]/85 leading-relaxed font-normal">
              {activeItem.tagline}
            </p>

            {/* Sensory Profile Matrix */}
            <div className="bg-[#162D1F] rounded-xl p-3.5 border border-[#E8DCC4]/15 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#E8DCC4]/60 font-medium">Crust Profile</span>
                <span className="text-[#E8DCC4] font-semibold">{activeItem.sensory.crust}</span>
              </div>
              <div className="h-px bg-[#E8DCC4]/10" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#E8DCC4]/60 font-medium">Internal Crumb</span>
                <span className="text-[#E8DCC4] font-semibold">{activeItem.sensory.texture}</span>
              </div>
              <div className="h-px bg-[#E8DCC4]/10" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#E8DCC4]/60 font-medium">Hearth Intensity</span>
                <span className="text-[#E8DCC4] font-semibold">{activeItem.sensory.flame}</span>
              </div>
            </div>

            {/* Sommelier Pairing Card */}
            <div className="bg-[#1A3324] rounded-xl p-3.5 border border-[#E8DCC4]/20 space-y-1.5">
              <div className="flex items-center gap-2">
                <Wine size={14} className="text-[#E8DCC4]" />
                <span className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#E8DCC4]">
                  Sommelier Pairing Recommendation
                </span>
              </div>
              <p className="text-xs font-semibold text-[#E8DCC4]">
                {activeItem.sommelier}
              </p>
              <p className="text-[11px] text-[#E8DCC4]/70 leading-relaxed italic font-serif">
                "{activeItem.sommelierNote}"
              </p>
            </div>

          </div>

          {/* Pricing & Order Action Strip */}
          <div className="pt-4 border-t border-[#E8DCC4]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* Price Presentation */}
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#E8DCC4]/65 block font-semibold">
                Tasting Menu Price
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl font-bold text-[#E8DCC4]">
                  {activeItem.price}
                </span>
                <span className="text-xs font-medium text-[#E8DCC4]/60">
                  ({activeItem.priceEuro})
                </span>
              </div>
            </div>

            {/* Primary Order Button */}
            <button
              type="button"
              onClick={handleOrder}
              disabled={isOrdered}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-xs tracking-wider transition-all duration-300 shadow-xl cursor-pointer ${
                isOrdered
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#E8DCC4] hover:bg-[#F5EFE3] active:scale-95 text-[#1F3D2B]'
              }`}
            >
              {isOrdered ? (
                <>
                  <Check size={14} />
                  <span>Added to Order</span>
                </>
              ) : (
                <>
                  <span>Order Tasting Experience</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
