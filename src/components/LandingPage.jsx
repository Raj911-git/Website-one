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
  Compass,
  Sprout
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
  const [activeNav, setActiveNav] = useState('home');

  // Auto rotate signature dish
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSignatureIdx((prev) => (prev + 1) % luxurySignatures.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [luxurySignatures.length]);

  return (
    <div className="min-h-screen bg-[#1F3D2B] text-[#E8DCC4] selection:bg-[#E8DCC4] selection:text-[#1F3D2B] relative overflow-hidden font-sans">
      
      {/* =========================================================================
          BACKGROUND TEXTURE: Organic Botanical Stippling / Dot Matrix Scatter
         ========================================================================= */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.09] z-0"
        style={{
          backgroundImage: `radial-gradient(#E8DCC4 1px, transparent 1px), radial-gradient(#E8DCC4 1.5px, transparent 1.5px)`,
          backgroundSize: '28px 28px, 56px 56px',
          backgroundPosition: '0 0, 14px 14px'
        }}
        aria-hidden="true"
      />

      {/* Atmospheric Mist Lighting Highlights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-b from-[#254B35]/40 via-[#1F3D2B]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* =========================================================================
          FLOATING PILL NAVBAR (Matches reference design with luxury culinary touch)
         ========================================================================= */}
      <header className="sticky top-0 z-50 pt-3 sm:pt-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Brand Logo with Botanical / Sprout Culinary Emblem */}
          <button 
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none text-left"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#162B1E] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4] shadow-md group-hover:scale-105 transition-transform duration-300">
              {/* Refined culinary sprout emblem */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-[#E8DCC4]">
                <path d="M7 20h10" />
                <path d="M10 20c0-4.5 1.5-8 5-11" />
                <path d="M12 9c2-3 5-4 7-4 0 3-1 6-4 7" />
                <path d="M12 14c-2-2-4-2.5-6-2.5 0 2.5 1.5 4.5 3.5 5.5" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[#E8DCC4]">
                Maison Aurelia
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-[#E8DCC4]/60 hidden sm:block">
                Hearth Gastronomy & Suites
              </span>
            </div>
          </button>

          {/* Centered Floating Glass Pill Menu (Exact match to reference pill layout) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 bg-[#162D1F]/80 backdrop-blur-md border border-[#E8DCC4]/20 rounded-full px-2 py-1.5 shadow-xl text-xs font-medium text-[#E8DCC4]/80">
            <a 
              href="#home" 
              onClick={() => setActiveNav('home')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeNav === 'home' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold shadow-xs' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Home
            </a>
            <a 
              href="#gastronomy" 
              onClick={() => setActiveNav('gastronomy')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeNav === 'gastronomy' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Gastronomy
            </a>
            <a 
              href="#chef-selection" 
              onClick={() => setActiveNav('chef-selection')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeNav === 'chef-selection' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Chef's Showcase
            </a>
            <a 
              href="#hospitality" 
              onClick={() => setActiveNav('hospitality')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeNav === 'hospitality' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Suites & Cellar
            </a>
            <a 
              href="#reviews" 
              onClick={() => setActiveNav('reviews')}
              className={`px-4 py-1.5 rounded-full transition-all ${
                activeNav === 'reviews' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Reviews
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#E8DCC4]/80 hover:text-[#E8DCC4] bg-[#162D1F]/70 hover:bg-[#162D1F] border border-[#E8DCC4]/20 transition cursor-pointer"
                title="Staff & Kitchen Management (Manager: 1419, Chef: 8092)"
              >
                <span>🔒 Staff</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenReservation}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium border border-[#E8DCC4]/30 text-[#E8DCC4] hover:bg-[#E8DCC4]/15 transition cursor-pointer"
            >
              <span>Join the club</span>
            </button>

            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-bold text-xs sm:text-sm tracking-wide shadow-md hover:bg-[#F5EFE3] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span>Order Food</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

        </div>
      </header>

      <main className="relative z-10">
        {/* =========================================================================
            HERO SECTION: Iconic Centered Typography & Ethereal Mist Horizon
           ========================================================================= */}
        <section id="home" className="relative pt-16 sm:pt-24 lg:pt-28 pb-32 sm:pb-40 px-4 sm:px-6 lg:px-8 text-center max-w-6xl mx-auto">
          
          {/* Sub-header Micro-Arrow Row (Exact match to reference style) */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm font-medium text-[#E8DCC4]/85 mb-8 sm:mb-10 animate-fade-in">
            <a href="#gastronomy" className="hover:text-[#E8DCC4] hover:underline underline-offset-4 flex items-center gap-1.5 transition">
              <span>&rarr;</span>
              <span>Monthly culinary drops</span>
            </a>
            <a href="#chef-selection" className="hover:text-[#E8DCC4] hover:underline underline-offset-4 flex items-center gap-1.5 transition">
              <span>&rarr;</span>
              <span>Wood-fired hearth</span>
            </a>
            <a href="#hospitality" className="hover:text-[#E8DCC4] hover:underline underline-offset-4 flex items-center gap-1.5 transition">
              <span>&rarr;</span>
              <span>Cellar reserves</span>
            </a>
          </div>

          {/* Master Centered Headline (Exact phrasing & visual cadence of reference) */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[80px] font-bold text-[#E8DCC4] tracking-[-0.035em] leading-[1.05] max-w-4xl mx-auto">
            Taste something slow,<br className="hidden sm:inline" /> one course at a time.
          </h1>

          {/* 2-line Subtitle */}
          <p className="text-[#E8DCC4]/80 text-sm sm:text-base md:text-lg max-w-lg mx-auto leading-relaxed font-normal mt-6 sm:mt-8 mb-8 sm:mb-10">
            Wood-fired, slow-simmered, and unhurried gastronomy.<br />
            At your reserved table or prepared for your exact arrival.
          </p>

          {/* Two Centered Action Pill Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16">
            
            {/* Primary Button: Solid Sand Beige with Forest Green text */}
            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-bold text-sm tracking-wide shadow-xl hover:bg-[#F5EFE3] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              Start my order
            </button>

            {/* Secondary Button: Frosted Forest Green with subtle border */}
            <button
              type="button"
              onClick={onOpenReservation}
              className="px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#1F3D2B]/50 hover:bg-[#1F3D2B]/80 text-[#E8DCC4] border border-[#E8DCC4]/30 font-semibold text-sm tracking-wide backdrop-blur-md hover:border-[#E8DCC4]/60 active:scale-95 transition-all cursor-pointer"
            >
              Reserve a table
            </button>

          </div>

          {/* Something Extra (Originality & Avoid Copyright): Live Hearth Status Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#162D1F]/70 border border-[#E8DCC4]/20 backdrop-blur-md text-xs text-[#E8DCC4]/90 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#E8DCC4] animate-ping" />
            <span className="font-semibold">Live Hearth Status:</span>
            <span className="text-[#E8DCC4]/75">Embers Active · 6 Starlight Tables Open Tonight · Zero-Wait Timed Pickup</span>
          </div>

        </section>

        {/* =========================================================================
            ATMOSPHERIC MIST & SAND BEIGE HORIZON TRANSITION
            This gradient softly diffuses the forest green down into warm Sand Beige #E8DCC4
           ========================================================================= */}
        <div className="relative w-full">
          {/* Fog Gradient Canvas */}
          <div 
            className="w-full h-44 sm:h-64 pointer-events-none"
            style={{
              background: `linear-gradient(180deg, #1F3D2B 0%, rgba(31, 61, 43, 0.95) 20%, rgba(232, 220, 196, 0.4) 65%, #E8DCC4 100%)`
            }}
          />

          {/* Floating Artisan Dish Carousel Emerging from the Fog */}
          <div className="bg-[#E8DCC4] text-[#1F3D2B] px-4 sm:px-6 lg:px-8 pb-20 pt-2 relative">
            <div className="max-w-7xl mx-auto -mt-24 sm:-mt-32 relative z-20">
              
              <div className="flex items-center justify-between mb-6 px-2">
                <div>
                  <span className="text-xs uppercase tracking-[0.25em] font-bold text-[#1F3D2B]/70 block">
                    The Monthly Culinary Drop
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-bold text-[#1F3D2B] tracking-tight">
                    Seasonal Hearth Signatures
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onEnterApp('menu')}
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#1F3D2B] hover:underline underline-offset-4"
                >
                  <span>View All 15 Dishes</span>
                  <ArrowRight size={13} />
                </button>
              </div>

              {/* 4 Cards Grid in Sand Beige Context */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {luxurySignatures.map((dish) => (
                  <div 
                    key={dish.id}
                    className="bg-[#F5EFE3] rounded-3xl p-4 border border-[#1F3D2B]/10 hover:border-[#1F3D2B]/30 shadow-md hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-3.5 bg-[#1F3D2B]/10">
                        <img 
                          src={dish.image} 
                          alt={dish.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#1F3D2B] text-[#E8DCC4] shadow-sm">
                          {dish.tag}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs font-semibold text-[#1F3D2B]/70 mb-1">
                        <span>{dish.category}</span>
                        <span className="flex items-center gap-1 text-[#1F3D2B]">
                          <Star size={11} className="fill-[#1F3D2B]" />
                          <span>{dish.rating}</span>
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-[#1F3D2B] leading-snug mb-1.5">
                        {dish.name}
                      </h3>
                      <p className="text-xs text-[#1F3D2B]/75 line-clamp-2 leading-relaxed">
                        {dish.tagline}
                      </p>
                    </div>

                    <div className="pt-3.5 mt-3 border-t border-[#1F3D2B]/10 flex items-center justify-between">
                      <span className="text-lg font-bold text-[#1F3D2B]">
                        {dish.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const full = DISHES.find(d => d.id === dish.id);
                          if (full) onQuickOrderDish(full);
                          onEnterApp('menu');
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-[#1F3D2B] hover:bg-[#2A543A] text-[#E8DCC4] font-semibold text-xs transition cursor-pointer flex items-center gap-1 shadow-sm active:scale-95"
                      >
                        <span>Order</span>
                        <ArrowUpRight size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

        {/* =========================================================================
            SECTION: CHEF'S CULINARY SHOWCASE (Interactive 3D Tasting Spotlight)
           ========================================================================= */}
        <section id="chef-selection" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#E8DCC4]/70 block">
              Culinary Centerpiece
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-[#E8DCC4]">
              Artisan Craftsmanship
            </h2>
            <p className="text-[#E8DCC4]/75 text-sm leading-relaxed">
              Every dish is born of organic ingredients, wild fermentation, and live charcoal flames.
            </p>
          </div>

          <LuxuryCulinaryShowcase 
            onEnterApp={onEnterApp}
            onQuickOrderDish={onQuickOrderDish}
          />
        </section>

        {/* =========================================================================
            4 DIMENSIONS OF EXCELLENCE (Themed in Forest Green & Sand Beige)
           ========================================================================= */}
        <section id="gastronomy" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative border-t border-[#E8DCC4]/15">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#E8DCC4]/70 block">
              The Philosophy of Grandeur
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-[#E8DCC4]">
              Four Pillars of Excellence
            </h2>
            <p className="text-[#E8DCC4]/75 text-sm leading-relaxed">
              Curated by international culinary masters and certified sommeliers for an unforgettable dining encounter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: ChefHat, title: "Hearth Gastronomy", desc: "Live charcoal tandoors, wood-fired hearths, and slow reduction broths developed over 24 continuous hours of culinary devotion." },
              { icon: Wine, title: "Sommelier Cellar", desc: "Curated rare grand crus, vintage single malts, and bespoke mixology crafted with botanical aromatics and artisanal ice carving." },
              { icon: Clock, title: "Timed Arrival Concierge", desc: "Kitchen coordination that aligns dish preparation with your exact arrival time. No cold takeaway, zero waiting." },
              { icon: Building2, title: "Bespoke Suites", desc: "Presidential private dining pavilions, rooftop starlight lounges, and luxury residential suites with 24/7 private butler concierge." },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="bg-[#172D20]/80 p-7 rounded-3xl border border-[#E8DCC4]/20 hover:border-[#E8DCC4]/50 transition-all duration-300 group hover:-translate-y-1 shadow-lg">
                  <div className="w-12 h-12 rounded-2xl bg-[#E8DCC4]/15 border border-[#E8DCC4]/30 text-[#E8DCC4] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <Icon size={24} aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#E8DCC4] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[#E8DCC4]/75 text-xs sm:text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

        </section>

        {/* =========================================================================
            HOTEL & GRAND LIVING
           ========================================================================= */}
        <section id="hospitality" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E8DCC4]/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#E8DCC4]/70 block">
                Beyond Gastronomy
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#E8DCC4] leading-tight">
                A Sanctuary for Dining, Suites & Celebrations
              </h2>
              <p className="text-[#E8DCC4]/80 text-sm leading-relaxed">
                Designed for epicurean connoisseurs, Maison Aurelia unites Michelin-caliber dining with luxury boutique suites, rooftop cocktail terraces, and intimate starlight courtyards.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#172D20]/80 border border-[#E8DCC4]/20">
                  <Crown size={20} className="text-[#E8DCC4] mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-bold text-sm text-[#E8DCC4]">Presidential Dining Pavilions</h3>
                    <p className="text-xs text-[#E8DCC4]/75 mt-0.5">Custom table settings with floral installations, private sommeliers, and curated multi-course menus.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#172D20]/80 border border-[#E8DCC4]/20">
                  <Compass size={20} className="text-[#E8DCC4] mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <div>
                    <h3 className="font-bold text-sm text-[#E8DCC4]">Rooftop Sunset Terraces</h3>
                    <p className="text-xs text-[#E8DCC4]/75 mt-0.5">Craft cocktails, live acoustic jazz, and starlight panoramic views overlooking the royal boulevard.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenReservation}
                  className="px-7 py-3.5 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-bold text-xs tracking-wide shadow-md hover:bg-[#F5EFE3] transition cursor-pointer"
                >
                  Inquire for Table & Suite Reservations
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-3xl overflow-hidden border border-[#E8DCC4]/20 shadow-xl aspect-[3/4]">
                <img 
                  src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=450&fm=webp&q=65" 
                  alt="Luxury Dining Interior" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="space-y-4">
                <div className="rounded-3xl overflow-hidden border border-[#E8DCC4]/20 shadow-xl aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&fm=webp&q=65" 
                    alt="Wine Cellar Table" 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="rounded-3xl overflow-hidden border border-[#E8DCC4]/20 shadow-xl aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=400&fm=webp&q=65" 
                    alt="Presidential Suite" 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================================
            REVIEWS & CRITICAL ACCLAIM
           ========================================================================= */}
        <section id="reviews" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#E8DCC4]/15">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#E8DCC4]/70 block">
              Critical Acclaim
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-[#E8DCC4]">
              Endorsed by Connoisseurs
            </h2>
            <p className="text-[#E8DCC4]/75 text-sm">
              Read notes from international gastronomes, hotel critics, and our distinguished dining members.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {REVIEWS.map((rev) => (
              <div 
                key={rev.id}
                className="p-6 rounded-3xl bg-[#172D20]/80 border border-[#E8DCC4]/20 shadow-lg flex flex-col justify-between space-y-4 hover:border-[#E8DCC4]/40 transition-colors"
              >
                <div className="space-y-3">
                  <div role="img" className="flex items-center gap-1 text-[#E8DCC4]" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={13} className="fill-[#E8DCC4]" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#E8DCC4]/85 leading-relaxed italic">
                    "{rev.text}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8DCC4]/15 flex items-center gap-3">
                  <img 
                    src={rev.avatar} 
                    alt={rev.author} 
                    width={36}
                    height={36}
                    loading="lazy"
                    decoding="async"
                    className="w-9 h-9 rounded-full object-cover border border-[#E8DCC4]/40"
                  />
                  <div>
                    <h3 className="font-bold text-xs text-[#E8DCC4]">{rev.author}</h3>
                    <span className="text-[10px] text-[#E8DCC4]/70 block">{rev.platform}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            GRAND INVITATION CTA
           ========================================================================= */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center relative">
          <div className="p-8 sm:p-14 rounded-3xl bg-gradient-to-b from-[#172D20] to-[#122319] border border-[#E8DCC4]/30 shadow-2xl relative overflow-hidden">
            
            <div className="relative z-10 space-y-6">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[#E8DCC4]/80 block">
                Experience Maison Aurelia
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold text-[#E8DCC4] max-w-2xl mx-auto">
                An Unhurried Evening of Taste & Elegance Awaits.
              </h2>
              <p className="text-[#E8DCC4]/80 text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
                Explore our full dining menu, pre-order with exact arrival timing, or reserve a starlight courtyard table online in seconds.
              </p>

              <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => onEnterApp('dashboard')}
                  className="px-8 py-3.5 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-bold text-sm tracking-wide shadow-lg hover:bg-[#F5EFE3] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <span>Enter The Dining Portal</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenReservation}
                  className="px-7 py-3.5 rounded-full bg-[#1F3D2B]/60 hover:bg-[#1F3D2B] text-[#E8DCC4] border border-[#E8DCC4]/30 text-sm font-semibold tracking-wide transition cursor-pointer"
                >
                  Reserve a Table Online
                </button>
              </div>
            </div>

          </div>
        </section>

      </main>

    </div>
  );
}
