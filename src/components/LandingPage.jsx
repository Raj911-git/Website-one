import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Star, 
  MapPin, 
  Phone, 
  Calendar, 
  ShoppingBag, 
  Heart, 
  UtensilsCrossed, 
  ChefHat, 
  Flame, 
  CheckCircle2, 
  ShieldCheck, 
  ChevronRight, 
  Award,
  Layers,
  ArrowUpRight,
  Wine,
  Building2,
  Crown,
  Compass
} from 'lucide-react';
import { RESTAURANT_INFO, REVIEWS } from '../data/reviews';
import { DISHES } from '../data/dishes';
import LuxuryCulinaryShowcase from './LuxuryCulinaryShowcase';

export default function LandingPage({ 
  onEnterApp, 
  onOpenReservation, 
  onQuickOrderDish,
  favoritesCount,
  cartCount,
  onOpenAdmin
}) {
  // Curated Signature Showcase
  const luxurySignatures = [
    {
      id: 8,
      name: "Sovereign Saffron Handi",
      tagline: "Slow-simmered Awadhi basmati sealed in terracotta with 24K gold leaf and 24 regal spices",
      price: "₹490",
      rating: "4.95",
      prep: "25 min",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&fm=webp&q=75",
      tag: "Chef's Crown Jewel",
      category: "Signature Gastronomy"
    },
    {
      id: 1,
      name: "Prime Wagyu & Truffle Brioche",
      tagline: "Double aged cheddar, charred shallot confit, house truffle glaze, on toasted brioche",
      price: "₹380",
      rating: "4.9",
      prep: "18 min",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&fm=webp&q=75",
      tag: "Gourmet Artisanal",
      category: "Artisan Bites"
    },
    {
      id: 3,
      name: "White Truffle Tagliatelle",
      tagline: "Hand-rolled ribbons tossed in white truffle emulsion, wild foraged porcini, and aged parmesan crisps",
      price: "₹420",
      rating: "4.85",
      prep: "17 min",
      image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281699?auto=format&fit=crop&w=800&fm=webp&q=75",
      tag: "Michelin Selection",
      category: "Handmade Pasta"
    },
    {
      id: 2,
      name: "24-Hour Velouté Makhani",
      tagline: "Tender farm-raised poultry simmered overnight over slow embers with organic wild fenugreek",
      price: "₹395",
      rating: "4.92",
      prep: "20 min",
      image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&fm=webp&q=75",
      tag: "Hearthside Classic",
      category: "Mains"
    }
  ];

  const [activeSignatureIdx, setActiveSignatureIdx] = useState(0);
  const activeDish = luxurySignatures[activeSignatureIdx];

  const [activeExperienceTab, setActiveExperienceTab] = useState('dining');

  // Auto rotate showcase
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSignatureIdx((prev) => (prev + 1) % luxurySignatures.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [luxurySignatures.length]);

  return (
    <div className="min-h-screen bg-[#0F0904] text-[#FDFBD4] selection:bg-[#C05800] selection:text-[#FDFBD4] relative overflow-hidden font-sans">
      
      {/* Ambient Background Illumination — blended both palettes */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-[#C05800]/15 via-[#713600]/10 to-transparent rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[35%] right-[-8%] w-[500px] h-[500px] bg-gradient-to-bl from-[#2E6F40]/12 via-[#38240D]/15 to-transparent rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-5%] w-[400px] h-[400px] bg-gradient-to-tr from-[#68BA7F]/8 via-transparent to-transparent rounded-full blur-[140px] pointer-events-none" />

      {/* =========================================================================
          NAVBAR — Clean, spacious, properly placed brand
         ========================================================================= */}
      <header className="sticky top-0 z-50 bg-[#0F0904]/85 backdrop-blur-2xl border-b border-[#713600]/30 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[80px] flex items-center justify-between">
          
          {/* Brand Logo — spacious, clean, animated but not cramped */}
          <div 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 sm:gap-4 cursor-pointer group select-none animate-luxury-entrance"
          >
            {/* Monogram Badge */}
            <div className="relative">
              <span className="absolute -inset-1 rounded-xl bg-gradient-to-br from-[#C05800]/50 to-[#713600]/30 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#38240D] to-[#1E1206] border border-[#C05800]/80 flex items-center justify-center animate-crown-pulse group-hover:scale-105 transition-transform duration-300">
                <span className="font-cinzel font-black text-xl sm:text-2xl bg-clip-text text-transparent bg-gradient-to-b from-[#FDFBD4] via-[#F5D77F] to-[#C05800] drop-shadow-[0_1px_6px_rgba(192,88,0,0.7)]">
                  A
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <span className="font-cinzel text-lg sm:text-xl lg:text-2xl font-black tracking-[0.22em] bg-clip-text text-transparent bg-gradient-to-r from-[#FDFBD4] via-[#F5D77F] to-[#F2994A] animate-brand-shimmer drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                MAISON AURELIA
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase font-semibold text-[#F2994A] group-hover:text-[#FDFBD4] transition-colors">
                Grand Dining · Rooftop & Suites
              </span>
            </div>
          </div>

          {/* Nav Anchors */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center space-x-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#FDFBD4]/80">
            <a href="#gastronomy" className="hover:text-[#FDFBD4] transition">Gastronomy</a>
            <a href="#chef-selection" className="hover:text-[#FDFBD4] transition flex items-center gap-1.5 text-[#F2994A]">
              <Sparkles size={12} aria-hidden="true" />
              <span>Chef's Showcase</span>
            </a>
            <a href="#hospitality" className="hover:text-[#FDFBD4] transition">Hotel & Suites</a>
            <a href="#reviews" className="hover:text-[#FDFBD4] transition">Reviews</a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#FDFBD4]/80 hover:text-[#FDFBD4] hover:bg-[#38240D]/60 border border-[#713600]/60 transition cursor-pointer"
                title="Executive Operations & Table Management (PIN: 1419)"
              >
                <span>🔒 Staff</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenReservation}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-[#C05800]/60 text-[#FDFBD4] hover:bg-[#C05800]/15 transition cursor-pointer"
            >
              <Calendar size={13} className="text-[#F2994A]" aria-hidden="true" />
              <span>Reserve</span>
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-[#9A4600] hover:bg-[#B05200] text-[#FFFFFF] font-bold text-xs sm:text-sm tracking-wide shadow-lg active:scale-95 transition-all group cursor-pointer border border-[#FDFBD4]/25"
            >
              <span>Enter Portal</span>
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
            </button>
          </div>

        </div>
      </header>

      <main>
      {/* =========================================================================
          HERO SECTION
         ========================================================================= */}
      <section className="relative pt-10 sm:pt-16 pb-20 lg:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Hero Narrative (7 cols) */}
          <div className="lg:col-span-7 space-y-7 z-10">
            
            {/* Award Tag */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#38240D]/90 text-[#FDFBD4] text-[11px] sm:text-xs font-semibold border border-[#C05800]/50 backdrop-blur-md shadow-sm">
              <Crown size={13} className="text-[#F2994A]" aria-hidden="true" />
              <span className="uppercase tracking-widest">Michelin Guide Selected 2026</span>
              <span className="text-[#68BA7F]" aria-hidden="true">✦</span>
              <span className="text-[#FDFBD4]/85 hidden sm:inline">World Luxury Dining Award</span>
            </div>

            {/* Master Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[64px] font-bold text-[#FDFBD4] leading-[1.08] tracking-tight">
              Where Epicurean Mastery Meets <span className="font-serif italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#FDFBD4] via-[#F2994A] to-[#68BA7F]">Grand Hospitality.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-[#FDFBD4]/80 text-sm sm:text-base leading-relaxed max-w-xl font-light">
              Step into Maison Aurelia — an international benchmark of hearthside culinary art, wood-fired gastronomy, rare cellar vintages, and luxury architectural suites. Pre-schedule your dining arrival for zero-wait service, or explore our chef's reserve tasting collection.
            </p>

            {/* Primary Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              
              <button
                type="button"
                onClick={() => onEnterApp('menu')}
                className="px-6 sm:px-7 py-3.5 rounded-xl bg-[#9A4600] hover:bg-[#B05200] active:scale-95 text-[#FFFFFF] font-bold text-sm tracking-wide shadow-lg flex items-center gap-2.5 transition-all group cursor-pointer border border-[#FDFBD4]/25"
              >
                <span>Order Ahead & Set Arrival</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenReservation}
                className="px-5 sm:px-6 py-3.5 rounded-xl bg-[#38240D]/90 hover:bg-[#713600]/40 text-[#FDFBD4] font-bold text-sm tracking-wide border border-[#C05800]/50 shadow-md flex items-center gap-2 transition cursor-pointer active:scale-95"
              >
                <Calendar size={15} className="text-[#F2994A]" aria-hidden="true" />
                <span>Reserve Table / Suite</span>
              </button>

              <button
                type="button"
                onClick={() => onEnterApp('favorites')}
                className="px-4 py-3.5 rounded-xl bg-[#1E1206] hover:bg-[#2C1B0B] text-[#FDFBD4]/85 text-sm tracking-wide border border-[#713600]/60 flex items-center gap-2 transition cursor-pointer"
              >
                <Heart size={15} className="text-[#F2994A] fill-[#F2994A]/30" aria-hidden="true" />
                <span>Wishlist ({favoritesCount})</span>
              </button>

            </div>

            {/* Trust Row — 3 pillars */}
            <div className="pt-5 border-t border-[#713600]/40 grid grid-cols-3 gap-3 text-xs text-[#FDFBD4]/85">
              <div className="flex items-center gap-2.5">
                <Award size={17} className="text-[#F2994A] flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-[#FDFBD4] block text-[13px]">4.95 ★ Rating</span>
                  <span className="text-[11px] text-[#FDFBD4]/75">1,420+ Reviews</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Flame size={17} className="text-[#68BA7F] flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-[#FDFBD4] block text-[13px]">Wood-Fired Hearth</span>
                  <span className="text-[11px] text-[#FDFBD4]/75">Live Charcoal</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock size={17} className="text-[#F2994A] flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-[#FDFBD4] block text-[13px]">Timed Concierge</span>
                  <span className="text-[11px] text-[#FDFBD4]/75">Zero Wait</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Hero: Chef's Showcase Centerpiece (5 cols) */}
          <div className="lg:col-span-5 relative" id="chef-selection">
            <LuxuryCulinaryShowcase 
              onEnterApp={onEnterApp}
              onQuickOrderDish={onQuickOrderDish}
            />
          </div>

        </div>

      </section>

      {/* =========================================================================
          LIVE STATUS BAR
         ========================================================================= */}
      <div className="border-y border-[#713600]/40 bg-[#0F0904]/95 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#FDFBD4]/90">
            <span className="w-2 h-2 rounded-full bg-[#68BA7F] animate-ping" aria-hidden="true" />
            <span className="font-bold text-[#FDFBD4] uppercase tracking-wider">Live Status:</span>
            <span className="text-[#FDFBD4]/80">
              Dining Room Active · Champagne Courtyard & Starlight Pavilion Open
            </span>
          </div>

          <div className="flex items-center gap-4 text-[#FDFBD4]/80">
            <span>Valet: <strong className="text-[#8FE0A6]">Active</strong></span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">Cellar: <strong className="text-[#F2994A]">12.5°C</strong></span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4 PILLARS OF EXCELLENCE
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative" id="gastronomy">
        
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#F2994A] block">
            The Philosophy of Grandeur
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FDFBD4]">
            Four Dimensions of Excellence
          </h2>
          <p className="text-[#FDFBD4]/75 text-sm leading-relaxed">
            Every culinary creation, every vintage corkage, and every private suite is orchestrated with uncompromising devotion to beauty and taste.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {[
            { icon: ChefHat, title: "Hearth Gastronomy", desc: "Live charcoal tandoors, wood-fired hearths, and slow reduction broths developed over 24 continuous hours of culinary devotion.", accent: "#F2994A" },
            { icon: Wine, title: "Sommelier Cellar", desc: "Curated rare grand crus, vintage single malts, and bespoke mixology crafted with botanical aromatics and artisanal ice carving.", accent: "#68BA7F" },
            { icon: Clock, title: "Timed Arrival Concierge", desc: "Kitchen coordination that aligns dish preparation with your exact arrival time. No cold takeaway, no waiting.", accent: "#F2994A" },
            { icon: Building2, title: "Bespoke Suites", desc: "Presidential private dining pavilions, rooftop starlight lounges, and luxury residential suites with 24/7 private butler concierge.", accent: "#68BA7F" },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="bg-gradient-to-b from-[#1E1206] to-[#0F0904] p-7 rounded-2xl border border-[#38240D] hover:border-[#C05800]/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
                <div
                  className="w-12 h-12 rounded-xl border flex items-center justify-center mb-5 group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${item.accent}18`, borderColor: `${item.accent}40`, color: item.accent }}
                >
                  <Icon size={24} aria-hidden="true" />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#FDFBD4] mb-2">
                  {item.title}
                </h3>
                <p className="text-[#FDFBD4]/75 text-xs sm:text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}

        </div>

      </section>

      {/* =========================================================================
          SIGNATURE DISH REPERTOIRE
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-[#1E1206]/50 rounded-2xl border border-[#38240D] relative">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-[#38240D]">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#F2994A] block mb-2">
              The Tasting Repertoire
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FDFBD4]">
              Artisan Signatures
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEnterApp('menu')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38240D] text-[#FDFBD4] hover:bg-[#4F2500] font-semibold text-xs border border-[#C05800]/50 transition cursor-pointer"
            >
              <span>View Full Menu</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Dynamic Interactive Dish Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Main Visual Display */}
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#38240D] shadow-2xl aspect-[16/10] group">
            <img 
              src={activeDish.image} 
              alt={activeDish.name} 
              width={800}
              height={500}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F0904] via-[#0F0904]/25 to-transparent" />
            
            <div className="absolute top-4 left-4">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-[#9A4600] text-[#FFFFFF] shadow-md">
                {activeDish.tag}
              </span>
            </div>

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <span className="text-xs text-[#8FE0A6] uppercase tracking-wider font-semibold block">
                  {activeDish.category}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#FDFBD4]">
                  {activeDish.name}
                </h3>
              </div>
              <span className="font-serif text-3xl font-bold text-[#FDFBD4]">
                {activeDish.price}
              </span>
            </div>
          </div>

          {/* Selector List */}
          <div className="lg:col-span-5 space-y-3">
            {luxurySignatures.map((dish, idx) => (
              <div
                key={dish.id}
                role="button"
                tabIndex={0}
                onClick={() => setActiveSignatureIdx(idx)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveSignatureIdx(idx); } }}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  activeSignatureIdx === idx
                    ? 'bg-[#1E1206] border-[#C05800]/60 shadow-md'
                    : 'bg-[#0F0904]/90 border-[#38240D] hover:bg-[#1E1206]/70'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className={`font-serif font-bold text-base ${activeSignatureIdx === idx ? 'text-[#FDFBD4]' : 'text-[#FDFBD4]/85'}`}>
                    {dish.name}
                  </h4>
                  <span className="font-bold text-sm text-[#F2994A]">
                    {dish.price}
                  </span>
                </div>
                <p className="text-xs text-[#FDFBD4]/75 line-clamp-2 leading-relaxed">
                  {dish.tagline}
                </p>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#FDFBD4]/75 border-t border-[#38240D]/80 pt-2">
                  <span className="flex items-center gap-1 text-[#F2994A]">
                    <Star size={11} className="fill-[#F2994A]" aria-hidden="true" />
                    <strong>{dish.rating}</strong> (Critique)
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const full = DISHES.find(d => d.id === dish.id);
                      if (full) onQuickOrderDish(full);
                      onEnterApp('menu');
                    }}
                    className="text-[#8FE0A6] hover:text-[#FDFBD4] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Order Ahead</span>
                    <ArrowUpRight size={11} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>

      </section>

      {/* =========================================================================
          HOTEL & GRAND LIVING
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" id="hospitality">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#8FE0A6] block">
              Beyond Gastronomy
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FDFBD4] leading-tight">
              A Grand Destination for Dining, Suites & Celebrations
            </h2>
            <p className="text-[#FDFBD4]/75 text-sm leading-relaxed">
              Designed for discerning travelers and epicurean connoisseurs, Maison Aurelia unites Michelin-caliber dining with luxury boutique suites, rooftop cocktail terraces, and intimate starlight courtyards.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#1E1206]/80 border border-[#38240D]">
                <Crown size={19} className="text-[#F2994A] mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#FDFBD4]">Presidential Dining Pavilions</h3>
                  <p className="text-xs text-[#FDFBD4]/75 mt-0.5">Custom table settings with floral installations, private sommeliers, and curated multi-course menus.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#1E1206]/80 border border-[#38240D]">
                <Compass size={19} className="text-[#68BA7F] mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-serif font-bold text-sm text-[#FDFBD4]">Rooftop Sunset Terraces</h3>
                  <p className="text-xs text-[#FDFBD4]/75 mt-0.5">Craft cocktails, live acoustic jazz, and starlight panoramic views overlooking the royal boulevard.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenReservation}
                className="px-6 py-3 rounded-lg bg-[#1F3A28] hover:bg-[#2E6F40] text-[#E8FFF0] border border-[#68BA7F]/40 text-xs font-bold tracking-wide shadow-md transition cursor-pointer"
              >
                Inquire for Table & Suite Reservations
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden border border-[#38240D] shadow-xl aspect-[3/4]">
              <img 
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&fm=webp&q=75" 
                alt="Luxury Dining Interior" 
                width={600}
                height={800}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden border border-[#38240D] shadow-xl aspect-square">
                <img 
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&fm=webp&q=75" 
                  alt="Wine Cellar Table" 
                  width={600}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#38240D] shadow-xl aspect-square">
                <img 
                  src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=600&fm=webp&q=75" 
                  alt="Presidential Suite" 
                  width={600}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </div>

        </div>

      </section>

      {/* =========================================================================
          REVIEWS
         ========================================================================= */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#38240D]" id="reviews">
        
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
          <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#8FE0A6] block">
            Critical Acclaim
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FDFBD4]">
            Endorsed by Connoisseurs
          </h2>
          <p className="text-[#FDFBD4]/75 text-sm">
            Read notes from international gastronomes, hotel critics, and our distinguished dining members.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {REVIEWS.map((rev) => (
            <div 
              key={rev.id}
              className="p-6 rounded-2xl bg-[#1E1206]/80 border border-[#38240D] shadow-lg flex flex-col justify-between space-y-4 hover:border-[#C05800]/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-[#F2994A]" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} className="fill-[#F2994A]" aria-hidden="true" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[#FDFBD4]/85 leading-relaxed italic">
                  "{rev.text}"
                </p>
              </div>

              <div className="pt-3 border-t border-[#38240D] flex items-center gap-3">
                <img 
                  src={rev.avatar} 
                  alt={rev.author} 
                  width={36}
                  height={36}
                  loading="lazy"
                  decoding="async"
                  className="w-9 h-9 rounded-full object-cover border border-[#C05800]/40"
                />
                <div>
                  <h3 className="font-bold text-xs text-[#FDFBD4]">{rev.author}</h3>
                  <span className="text-[10px] text-[#FDFBD4]/70 block">{rev.platform}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* =========================================================================
          GRAND CTA
         ========================================================================= */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center relative">
        <div className="p-8 sm:p-14 rounded-2xl bg-gradient-to-b from-[#1E1206] via-[#0F0904] to-black border border-[#C05800]/35 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#C05800]/8 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-[#2E6F40]/6 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[#F2994A] block">
              Experience Maison Aurelia
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FDFBD4] max-w-2xl mx-auto">
              An Unforgettable Evening of Taste & Elegance Awaits.
            </h2>
            <p className="text-[#FDFBD4]/75 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
              Explore our full dining menu, pre-order with exact arrival timing, or reserve a starlight courtyard table online in seconds.
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onEnterApp('dashboard')}
                className="px-8 py-3.5 rounded-xl bg-[#9A4600] hover:bg-[#B05200] active:scale-95 text-[#FFFFFF] font-bold text-sm tracking-wide shadow-lg flex items-center gap-2 transition cursor-pointer border border-[#FDFBD4]/25"
              >
                <span>Enter The Dining Portal</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenReservation}
                className="px-6 py-3.5 rounded-xl bg-[#1E1206] hover:bg-[#2C1B0B] text-[#FDFBD4] border border-[#C05800]/50 text-sm font-bold tracking-wide transition cursor-pointer"
              >
                Reserve a Table Online
              </button>
            </div>
          </div>

        </div>
      </section>
      </main>

      {/* =========================================================================
          FOOTER (Landing Page specific)
         ========================================================================= */}
      <footer className="border-t border-[#38240D] bg-[#0F0904] py-10 px-4 text-center text-xs text-[#FDFBD4]/75 space-y-2">
        <p className="font-cinzel text-[#FDFBD4]/90 tracking-[0.2em]">
          MAISON AURELIA · GRAND DINING & SUITES
        </p>
        <p>© {new Date().getFullYear()} Maison Aurelia Hospitality Group. All rights reserved.</p>
        <div className="pt-2 flex items-center justify-center gap-4 text-[11px] text-[#FDFBD4]/80">
          <span>74 Royal Promenade</span>
          <span aria-hidden="true">·</span>
          <span>Concierge: +1 (800) 888-AURELIA</span>
          <span aria-hidden="true">·</span>
          <button 
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-[#F2994A] transition cursor-pointer underline"
          >
            Staff Portal
          </button>
        </div>
      </footer>

    </div>
  );
}
