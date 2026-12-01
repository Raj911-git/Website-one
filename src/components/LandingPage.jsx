import React, { useState } from 'react';
import { 
  ArrowRight, 
  ArrowUpRight,
  Star, 
  MapPin, 
  Phone, 
  Clock,
  Sparkles,
  ShoppingBag,
  Calendar,
  UtensilsCrossed,
  ChefHat,
  ChevronRight,
  ArrowDown
} from 'lucide-react';
import { DISHES } from '../data/dishes';
import LuxuryCulinaryShowcase from './LuxuryCulinaryShowcase';

export default function LandingPage({ 
  onEnterApp, 
  onOpenReservation, 
  onOpenCart,
  onOpenOrders,
  onQuickOrderDish,
  favoritesCount,
  cartCount = 0,
  orders = [],
  reservations = [],
  customerUser = null,
  onOpenAuth,
  onLogoutCustomer,
  onOpenAdmin,
  onOpenLegal
}) {
  const [activeMenuCategory, setActiveMenuCategory] = useState('entrees');
  const [activeNav, setActiveNav] = useState('home');
  const [orderedDishId, setOrderedDishId] = useState(null);

  // Seasonal French Bistro Menu Items (Curated, high-resolution, verified culinary imagery)
  const seasonalMenu = {
    entrees: [
      {
        id: 5,
        name: "Burrata du jardin",
        price: "₹420",
        priceEuro: "€18",
        desc: "Creamy buffalo burrata, heirloom vine tomatoes, cold-pressed basil oil, grilled country sourdough.",
        italicNote: "A little taste of summer in Provence",
        image: "https://images.unsplash.com/photo-1649400454485-b8ad827f929d?auto=format&fit=crop&w=800&q=80",
        tag: "Seasonal Entrée",
        dietary: "Vegetarian",
        terroir: "AOP Provence"
      },
      {
        id: 12,
        name: "Tartare de saumon",
        price: "₹490",
        priceEuro: "€21",
        desc: "Hand-cut Atlantic salmon, English cucumber ribbons, citrus emulsion, pink peppercorns, fresh dill.",
        italicNote: "Fresh, vibrant & delicately seasoned",
        image: "https://images.unsplash.com/photo-1546010361-3b7b468209e3?auto=format&fit=crop&w=800&q=80",
        tag: "Chef's Cut",
        dietary: "Gluten-Free",
        terroir: "Atlantic Wild"
      },
      {
        id: 9,
        name: "La salade de saison",
        price: "₹380",
        priceEuro: "€16",
        desc: "Morning market greens, shaved watermelon radishes, pickled shallots, toasted walnuts, Dijon vinaigrette.",
        italicNote: "Harvested at dawn from local gardens",
        image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
        tag: "Garden Fresh",
        dietary: "Vegan / GF",
        terroir: "Local Farm"
      }
    ],
    plats: [
      {
        id: 1,
        name: "Canard confit aux cerises",
        price: "₹580",
        priceEuro: "€26",
        desc: "Slow-roasted duck leg confit, spiced Griotte cherry reduction, silk potato mousseline, thyme jus.",
        italicNote: "A timeless hearth classic from the Périgord",
        image: "https://images.unsplash.com/photo-1657826181686-a1d28a11e3ae?auto=format&fit=crop&w=800&q=80",
        tag: "Signature Plat",
        dietary: "Gluten-Free",
        terroir: "Périgord Heritage"
      },
      {
        id: 8,
        name: "Filet de bar rôti",
        price: "₹620",
        priceEuro: "€28",
        desc: "Crisp-skin wild sea bass, braised baby fennel, saffron bouillabaisse reduction, samphire greens.",
        italicNote: "Wild catch brought from the Brittany coast",
        image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
        tag: "Wild Catch",
        dietary: "Pescetarian",
        terroir: "Brittany Coast"
      },
      {
        id: 3,
        name: "Tagliatelle aux truffes",
        price: "₹540",
        priceEuro: "€24",
        desc: "Hand-rolled golden egg ribbons, shaved black truffles, 36-month aged Parmigiano Reggiano, butter emulsion.",
        italicNote: "Earthy, velvety comfort from the pasta board",
        image: "https://images.unsplash.com/photo-1637408702848-78cb0e6a4ddf?auto=format&fit=crop&w=800&q=80",
        tag: "Handmade Pasta",
        dietary: "Vegetarian",
        terroir: "Alba Truffle"
      }
    ],
    desserts: [
      {
        id: 6,
        name: "Tarte Tatin caramélisée",
        price: "₹340",
        priceEuro: "€14",
        desc: "Slow-caramelized Braeburn apples, flaky butter puff pastry, quenelle of Normandy Isigny crème fraîche.",
        italicNote: "Baked fresh throughout the afternoon",
        image: "https://images.unsplash.com/photo-1748621410882-7466fbb84648?auto=format&fit=crop&w=800&q=80",
        tag: "French Classic",
        dietary: "Vegetarian",
        terroir: "Normandy Butter"
      },
      {
        id: 14,
        name: "Mousse au chocolat noir",
        price: "₹290",
        priceEuro: "€12",
        desc: "72% Valrhona single-origin dark chocolate, cold-pressed olive oil drizzle, flaky Maldon sea salt.",
        italicNote: "Pure Parisian indulgence with deep cacao",
        image: "https://images.unsplash.com/photo-1678436655716-3f33818e5311?auto=format&fit=crop&w=800&q=80",
        tag: "Pure Valrhona",
        dietary: "Vegetarian",
        terroir: "Grand Cru 72%"
      },
      {
        id: 10,
        name: "Profiteroles artisanales",
        price: "₹360",
        priceEuro: "€15",
        desc: "Crisp choux buns, roasted Piedmont hazelnut gelato, warm pour of bitter Guanaja chocolate ganache.",
        italicNote: "A theatrical classic served warm",
        image: "https://images.unsplash.com/photo-1786918466306-74a80ea8f3ab?auto=format&fit=crop&w=800&q=80",
        tag: "Pâtisserie",
        dietary: "Vegetarian",
        terroir: "Piedmont Nut"
      }
    ]
  };

  const currentDishList = seasonalMenu[activeMenuCategory] || seasonalMenu.entrees;

  const scrollToSection = (id) => {
    setActiveNav(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#1F3D2B] text-[#E8DCC4] selection:bg-[#E8DCC4] selection:text-[#1F3D2B] relative overflow-hidden font-sans">
      
      {/* Top Banner (From Video Header) */}
      <div className="bg-[#183223] border-b border-[#E8DCC4]/10 py-1.5 px-4 text-center text-[11px] sm:text-xs tracking-[0.15em] text-[#E8DCC4]/80 font-medium">
        <span>A little French soul. A place to belong.</span>
      </div>

      {/* =========================================================================
          BACKGROUND TEXTURE: Organic Botanical Stippling / Dot Matrix Scatter
         ========================================================================= */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.08] z-0"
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
          FLOATING PILL NAVBAR
         ========================================================================= */}
      <header className="sticky top-0 z-50 pt-3 sm:pt-4 px-3 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Brand Logo with Table Française tag */}
          <button 
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group select-none text-left flex-shrink-0"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#162B1E] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4] shadow-md group-hover:scale-105 transition-transform duration-300 flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5 text-[#E8DCC4]">
                <path d="M7 20h10" />
                <path d="M10 20c0-4.5 1.5-8 5-11" />
                <path d="M12 9c2-3 5-4 7-4 0 3-1 6-4 7" />
                <path d="M12 14c-2-2-4-2.5-6-2.5 0 2.5 1.5 4.5 3.5 5.5" />
              </svg>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-base sm:text-xl font-bold tracking-tight text-[#E8DCC4] truncate">
                maison aurelia.
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-[#E8DCC4]/60 hidden sm:block">
                Table Française · Est. 2016
              </span>
            </div>
          </button>

          {/* Centered Floating Glass Pill Menu (Desktop xl+ so tablets never crowd) */}
          <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-1 bg-[#162D1F]/80 backdrop-blur-md border border-[#E8DCC4]/20 rounded-full px-2 py-1.5 shadow-xl text-xs font-medium text-[#E8DCC4]/80">
            <button 
              type="button"
              onClick={() => scrollToSection('home')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                activeNav === 'home' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Home
            </button>
            <button 
              type="button"
              onClick={() => scrollToSection('story')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                activeNav === 'story' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Our story
            </button>
            <button 
              type="button"
              onClick={() => scrollToSection('menu')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                activeNav === 'menu' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              The menu
            </button>
            <button 
              type="button"
              onClick={() => scrollToSection('maison')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                activeNav === 'maison' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              The maison
            </button>
            <button 
              type="button"
              onClick={() => scrollToSection('visit')}
              className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                activeNav === 'visit' 
                  ? 'bg-[#E8DCC4]/20 text-[#E8DCC4] font-semibold' 
                  : 'hover:text-[#E8DCC4] hover:bg-[#E8DCC4]/10'
              }`}
            >
              Visit us
            </button>
            <button 
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="px-4 py-1.5 rounded-full transition-all cursor-pointer bg-[#E8DCC4]/20 hover:bg-[#E8DCC4] text-[#E8DCC4] hover:text-[#1F3D2B] font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles size={12} className="text-[#E8DCC4] group-hover:text-[#1F3D2B]" />
              <span>Dining Portal</span>
              <span>&rarr;</span>
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium text-[#E8DCC4]/80 hover:text-[#E8DCC4] bg-[#162D1F]/70 hover:bg-[#162D1F] border border-[#E8DCC4]/20 transition cursor-pointer whitespace-nowrap"
                title="Staff Operations & Management"
                aria-label="Staff Operations & Management"
              >
                <span>🔒</span>
                <span className="hidden sm:inline">Staff</span>
              </button>
            )}

            {((reservations && reservations.length > 0) || (orders && orders.length > 0)) && onOpenOrders && (
              <button
                type="button"
                onClick={() => onOpenOrders(reservations.length > 0 ? 'reservations' : 'orders')}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8DCC4]/20 hover:bg-[#E8DCC4] text-[#E8DCC4] hover:text-[#1F3D2B] border border-[#E8DCC4]/30 transition-all cursor-pointer whitespace-nowrap"
                title="View your active reservations and orders"
              >
                <Calendar size={12} />
                <span>My Bookings ({reservations.length})</span>
              </button>
            )}

            {onOpenAuth && (
              customerUser ? (
                <button
                  type="button"
                  onClick={onLogoutCustomer}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-[#E8DCC4] bg-[#244732] hover:bg-[#162D1F] border border-[#E8DCC4]/30 transition cursor-pointer whitespace-nowrap"
                  title="Signed in — click to sign out"
                >
                  <span className="max-w-[70px] sm:max-w-none truncate">Hi, {customerUser.name.split(' ')[0]}</span>
                  <span className="hidden sm:inline text-[10px] opacity-70">Sign out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-[#E8DCC4] bg-[#162D1F]/80 hover:bg-[#E8DCC4] hover:text-[#1F3D2B] border border-[#E8DCC4]/30 transition cursor-pointer whitespace-nowrap"
                >
                  <span className="sm:hidden">Sign In</span>
                  <span className="hidden sm:inline">Sign In / Join</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={onOpenReservation}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full border border-[#E8DCC4]/40 text-[#E8DCC4] hover:bg-[#E8DCC4] hover:text-[#1F3D2B] font-semibold text-xs transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <span>Reserve table</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </button>

            {/* Prominent Dining Portal Button */}
            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-bold text-[11px] sm:text-xs tracking-wide shadow-md hover:bg-[#F5EFE3] hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Portal</span>
              <span className="hidden sm:inline">Dining Portal</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

        </div>
      </header>

      <main className="relative z-10">
        
        {/* =========================================================================
            FIRST PAGE: HERO SECTION (Kept as user liked)
           ========================================================================= */}
        <section id="home" className="relative pt-16 sm:pt-24 lg:pt-28 pb-28 sm:pb-36 px-4 sm:px-6 lg:px-8 text-center max-w-6xl mx-auto">
          
          {/* Micro-Arrow Row */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm font-medium text-[#E8DCC4]/85 mb-8 sm:mb-10 animate-fade-in">
            <button 
              type="button"
              onClick={() => scrollToSection('story')}
              className="hover:text-[#E8DCC4] hover:underline underline-offset-4 flex items-center gap-1.5 transition cursor-pointer"
            >
              <span>&rarr;</span>
              <span>Our story</span>
            </button>
            <button 
              type="button"
              onClick={() => scrollToSection('menu')}
              className="hover:text-[#E8DCC4] hover:underline underline-offset-4 flex items-center gap-1.5 transition cursor-pointer"
            >
              <span>&rarr;</span>
              <span>Seasonal menu</span>
            </button>
            <button 
              type="button"
              onClick={() => scrollToSection('visit')}
              className="hover:text-[#E8DCC4] hover:underline underline-offset-4 flex items-center gap-1.5 transition cursor-pointer"
            >
              <span>&rarr;</span>
              <span>Opening hours</span>
            </button>
          </div>

          {/* Master Centered Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[80px] font-bold text-[#E8DCC4] tracking-[-0.035em] leading-[1.05] max-w-4xl mx-auto">
            Taste something slow,<br className="hidden sm:inline" /> one course at a time.
          </h1>

          {/* 2-line Subtitle */}
          <p className="text-[#E8DCC4]/80 text-sm sm:text-base md:text-lg max-w-lg mx-auto leading-relaxed font-normal mt-6 sm:mt-8 mb-8 sm:mb-10">
            Wood-fired, slow-simmered, and unhurried gastronomy.<br />
            At your reserved table or prepared for your exact arrival.
          </p>

          {/* Action Pill Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16">
            <button
              type="button"
              onClick={() => onEnterApp('dashboard')}
              className="px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#E8DCC4] text-[#1F3D2B] font-bold text-sm tracking-wide shadow-xl hover:bg-[#F5EFE3] hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <span>Enter Dining Portal</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('menu')}
              className="px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#1F3D2B]/70 hover:bg-[#1F3D2B] text-[#E8DCC4] border border-[#E8DCC4]/40 font-semibold text-sm tracking-wide backdrop-blur-md hover:border-[#E8DCC4] active:scale-95 transition-all cursor-pointer"
            >
              Explore Seasonal Menu
            </button>

            <button
              type="button"
              onClick={onOpenReservation}
              className="px-7 sm:px-8 py-3.5 sm:py-4 rounded-full bg-[#1F3D2B]/50 hover:bg-[#1F3D2B]/80 text-[#E8DCC4] border border-[#E8DCC4]/30 font-semibold text-sm tracking-wide backdrop-blur-md hover:border-[#E8DCC4]/60 active:scale-95 transition-all cursor-pointer"
            >
              Reserve a Table
            </button>
          </div>

          {/* Live Status Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#162D1F]/70 border border-[#E8DCC4]/20 backdrop-blur-md text-xs text-[#E8DCC4]/90 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#E8DCC4] animate-ping" />
            <span className="font-semibold">Live Hearth Status:</span>
            <span className="text-[#E8DCC4]/75">Embers Active · 6 Starlight Tables Open Tonight · Zero-Wait Timed Pickup</span>
          </div>

        </section>

        {/* =========================================================================
            TRANSITION GRADIENT: Softly diffuses Forest Green into Sand Beige
           ========================================================================= */}
        <div 
          className="w-full h-24 sm:h-36 pointer-events-none"
          style={{
            background: `linear-gradient(180deg, #1F3D2B 0%, rgba(31, 61, 43, 0.95) 20%, rgba(232, 220, 196, 0.5) 70%, #E8DCC4 100%)`
          }}
        />

        {/* =========================================================================
            SECTION 1 (FROM VIDEO): "GATHER. SAVOUR. STAY A LITTLE."
            "Good food. Beautiful moments."
           ========================================================================= */}
        <section id="story" className="bg-[#E8DCC4] text-[#1F3D2B] pt-8 pb-20 px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="max-w-7xl mx-auto space-y-12 sm:space-y-16">
            
            {/* Top Text Grid with Olive Twig Illustration */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              <div className="lg:col-span-7 space-y-4">
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.25em] font-semibold text-[#1F3D2B]/75 flex items-center gap-2">
                  <span className="w-6 h-px bg-[#1F3D2B]/40 inline-block" />
                  <span>Gather. Savour. Stay a little.</span>
                </span>
                
                <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[76px] text-[#1F3D2B] leading-[1.05] tracking-tight">
                  Good food.<br />
                  Beautiful<br />
                  <span className="italic font-normal">moments.</span>
                </h2>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between h-full pt-2 sm:pt-6 space-y-6">
                {/* Botanical Olive Twig SVG */}
                <div className="self-end hidden lg:block opacity-65">
                  <svg viewBox="0 0 100 120" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-20 h-24 text-[#1F3D2B]">
                    <path d="M50 110 C50 70, 75 40, 70 10" />
                    <path d="M53 85 C65 80, 75 88, 70 95 C62 98, 55 92, 53 85 Z" fill="#1F3D2B" fillOpacity="0.08" />
                    <path d="M48 65 C35 60, 25 68, 30 75 C38 78, 45 72, 48 65 Z" fill="#1F3D2B" fillOpacity="0.08" />
                    <path d="M58 45 C70 40, 80 48, 75 55 C67 58, 60 52, 58 45 Z" fill="#1F3D2B" fillOpacity="0.08" />
                    <path d="M64 28 C52 20, 45 28, 50 35 C58 38, 64 33, 64 28 Z" fill="#1F3D2B" fillOpacity="0.08" />
                    <path d="M70 10 C80 5, 88 12, 82 20 C75 22, 69 16, 70 10 Z" fill="#1F3D2B" fillOpacity="0.08" />
                  </svg>
                </div>

                <div className="space-y-4">
                  <p className="text-sm sm:text-base text-[#1F3D2B]/85 leading-relaxed font-normal">
                    Seasonal French cooking, heartfelt hospitality, and the simple pleasure of being together. Welcome to Maison Aurelia.
                  </p>
                  
                  <div>
                    <button
                      type="button"
                      onClick={() => scrollToSection('menu')}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1F3D2B] border-b border-[#1F3D2B] pb-0.5 hover:opacity-75 transition cursor-pointer"
                    >
                      <span>Discover our menu</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Panoramic Parisian Bistro Dining Room Image */}
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#1F3D2B]/15 shadow-2xl aspect-[16/10] sm:aspect-[16/9] group bg-[#1F3D2B]/5">
              <img
                src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1800&q=85"
                alt="Classic Parisian Dining Room with warm lamps and linen tables"
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-102"
                loading="eager"
              />

              {/* Bottom-left overlay text */}
              <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 z-20">
                <p className="font-serif italic text-2xl sm:text-4xl text-white drop-shadow-lg font-light tracking-wide">
                  Your table is waiting.
                </p>
              </div>

              {/* Floating Circular Stamp Badge: "COME ON IN ↗ RÉSERVEZ" */}
              <button
                type="button"
                onClick={onOpenReservation}
                className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-[#E8DCC4] text-[#1F3D2B] p-3 shadow-2xl flex flex-col items-center justify-center text-center cursor-pointer border border-[#1F3D2B]/20 hover:scale-108 hover:bg-[#F5EFE3] transition-all duration-300 group select-none z-20"
                title="Click to reserve your table"
              >
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#1F3D2B]/85 mb-0.5">
                  Come on in
                </span>
                <ArrowUpRight size={18} className="text-[#1F3D2B] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                <span className="font-serif italic text-xs sm:text-sm font-semibold text-[#1F3D2B] mt-0.5">
                  Réservez
                </span>
              </button>
            </div>

            {/* Three-Column Editorial Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[#1F3D2B]/20 py-6 text-[11px] sm:text-xs font-bold tracking-[0.18em] text-[#1F3D2B]/80 uppercase">
              <div className="py-2.5 sm:py-0 text-center md:text-left md:border-r border-[#1F3D2B]/20 md:pr-6">
                Parisian soul. Local heart.
              </div>
              <div className="py-2.5 sm:py-0 text-center md:border-r border-[#1F3D2B]/20 md:px-6">
                Made with the seasons, served with love
              </div>
              <div className="py-2.5 sm:py-0 text-center md:text-right flex items-center justify-center md:justify-end gap-1.5 md:pl-6">
                <span>A taste of the maison</span>
                <ArrowDown size={13} className="text-[#1F3D2B]" />
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================================
            SECTION 2 (FROM VIDEO): "FRESH FROM OUR KITCHEN"
            "The season, on a plate." with Category Tabs (Les entrées, Les plats, Les desserts)
           ========================================================================= */}
        <section id="menu" className="bg-[#E8DCC4] text-[#1F3D2B] py-20 sm:py-24 px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="max-w-7xl mx-auto space-y-10">
            
            {/* Header Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-[#1F3D2B]/15">
              <div className="space-y-2">
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.25em] font-bold text-[#1F3D2B]/75 block">
                  La Carte Saisonnière · Marché du Jour
                </span>
                <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1F3D2B] tracking-tight">
                  The season, on a plate.
                </h2>
              </div>

              <div className="max-w-md text-sm text-[#1F3D2B]/85 leading-relaxed space-y-1 md:text-right">
                <p>A few of our favourites. Thoughtfully sourced, lovingly prepared, always in season.</p>
                <p className="font-serif italic text-base text-[#1F3D2B] font-semibold">Bon appétit.</p>
              </div>
            </div>

            {/* Category Tabs: Tactile Capsule Pill Bar with Item Counts */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div 
                role="tablist"
                aria-label="Seasonal Menu Categories"
                className="inline-flex items-center p-1.5 rounded-full bg-[#DFD2B7] border border-[#1F3D2B]/20 shadow-inner"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeMenuCategory === 'entrees'}
                  onClick={() => setActiveMenuCategory('entrees')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                    activeMenuCategory === 'entrees'
                      ? 'bg-[#1F3D2B] text-[#E8DCC4] shadow-md font-bold'
                      : 'text-[#1F3D2B]/75 hover:text-[#1F3D2B]'
                  }`}
                >
                  <span>Les entrées</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    activeMenuCategory === 'entrees' ? 'bg-[#E8DCC4]/20 text-[#E8DCC4]' : 'bg-[#1F3D2B]/10 text-[#1F3D2B]'
                  }`}>3</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeMenuCategory === 'plats'}
                  onClick={() => setActiveMenuCategory('plats')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                    activeMenuCategory === 'plats'
                      ? 'bg-[#1F3D2B] text-[#E8DCC4] shadow-md font-bold'
                      : 'text-[#1F3D2B]/75 hover:text-[#1F3D2B]'
                  }`}
                >
                  <span>Les plats</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    activeMenuCategory === 'plats' ? 'bg-[#E8DCC4]/20 text-[#E8DCC4]' : 'bg-[#1F3D2B]/10 text-[#1F3D2B]'
                  }`}>3</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeMenuCategory === 'desserts'}
                  onClick={() => setActiveMenuCategory('desserts')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 cursor-pointer ${
                    activeMenuCategory === 'desserts'
                      ? 'bg-[#1F3D2B] text-[#E8DCC4] shadow-md font-bold'
                      : 'text-[#1F3D2B]/75 hover:text-[#1F3D2B]'
                  }`}
                >
                  <span>Les desserts</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    activeMenuCategory === 'desserts' ? 'bg-[#E8DCC4]/20 text-[#E8DCC4]' : 'bg-[#1F3D2B]/10 text-[#1F3D2B]'
                  }`}>3</span>
                </button>
              </div>

              {/* Provenance note on the right */}
              <div className="hidden lg:flex items-center gap-2 text-xs font-serif italic text-[#1F3D2B]/70">
                <span>Marché de Rungis & Producteurs Indépendants</span>
              </div>
            </div>

            {/* 3-Column Seasonal Dishes Grid: Editorial Bistro Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {currentDishList.map((dish) => (
                <article 
                  key={dish.id} 
                  className="group flex flex-col justify-between rounded-2xl bg-[#F4EDE0] border border-[#1F3D2B]/15 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 p-4 sm:p-5"
                >
                  <div className="space-y-4">
                    
                    {/* Dish Photography with Guaranteed Fallback & Provenance */}
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#1F3D2B]/10 relative shadow-inner">
                      <img 
                        src={dish.image} 
                        alt={dish.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80';
                        }}
                      />
                      
                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E8DCC4] text-[#1F3D2B] shadow-md">
                          {dish.tag}
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#1F3D2B]/85 text-[#E8DCC4] backdrop-blur-sm shadow-md">
                          {dish.terroir}
                        </span>
                      </div>

                      {/* Bottom Dietary Pill */}
                      <div className="absolute bottom-3 left-3 pointer-events-none">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#F4EDE0]/90 text-[#1F3D2B] backdrop-blur-sm border border-[#1F3D2B]/15">
                          {dish.dietary}
                        </span>
                      </div>
                    </div>

                    {/* Dish Title & Price */}
                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1F3D2B] tracking-tight leading-snug">
                          {dish.name}
                        </h3>
                      </div>
                      
                      {/* Price presentation */}
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-bold text-[#1F3D2B]">
                          {dish.price}
                        </span>
                        <span className="text-xs text-[#1F3D2B]/65 font-medium">
                          ({dish.priceEuro})
                        </span>
                      </div>
                    </div>

                    {/* Ingredients Description */}
                    <p className="text-xs sm:text-sm text-[#1F3D2B]/80 leading-relaxed font-normal">
                      {dish.desc}
                    </p>

                    {/* Poetic French Terroir Subtitle */}
                    <p className="font-serif italic text-xs text-[#1F3D2B]/75 border-l-2 border-[#1F3D2B]/30 pl-2.5 py-0.5">
                      "{dish.italicNote}"
                    </p>
                  </div>

                  {/* Interactive Quick Order Action */}
                  <div className="pt-5 mt-4 border-t border-[#1F3D2B]/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const full = DISHES.find(d => d.id === dish.id) || DISHES[0];
                        if (onQuickOrderDish) onQuickOrderDish(full);
                        if (onEnterApp) onEnterApp('menu');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer bg-[#1F3D2B] text-[#E8DCC4] hover:bg-[#162D1F] shadow-sm active:scale-95"
                    >
                      <span>Order in Portal</span>
                      <ArrowRight size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEnterApp('menu')}
                      className="text-[11px] font-semibold text-[#1F3D2B]/80 hover:text-[#1F3D2B] hover:underline transition-colors cursor-pointer"
                    >
                      Full Repertoire &rarr;
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Quality & Terroir Charter Strip */}
            <div className="pt-8 border-t border-[#1F3D2B]/15">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center sm:text-left">
                <div className="p-3 rounded-xl bg-[#DFD2B7]/50 border border-[#1F3D2B]/10">
                  <span className="block text-xs font-bold text-[#1F3D2B]">100% Farines Bio</span>
                  <span className="text-[10px] text-[#1F3D2B]/70">Moulins traditionnels</span>
                </div>
                <div className="p-3 rounded-xl bg-[#DFD2B7]/50 border border-[#1F3D2B]/10">
                  <span className="block text-xs font-bold text-[#1F3D2B]">Pêche Côtière Durable</span>
                  <span className="text-[10px] text-[#1F3D2B]/70">Ligne & criée bretonne</span>
                </div>
                <div className="p-3 rounded-xl bg-[#DFD2B7]/50 border border-[#1F3D2B]/10">
                  <span className="block text-xs font-bold text-[#1F3D2B]">Foyer & Bois de Chêne</span>
                  <span className="text-[10px] text-[#1F3D2B]/70">Cuisson vive à 480°C</span>
                </div>
                <div className="p-3 rounded-xl bg-[#DFD2B7]/50 border border-[#1F3D2B]/10">
                  <span className="block text-xs font-bold text-[#1F3D2B]">Zéro Additif de Synthèse</span>
                  <span className="text-[10px] text-[#1F3D2B]/70">Arômes 100% naturels</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* =========================================================================
            SECTION 3 (FROM VIDEO): "STAY FOR A WHILE"
            Arched Window with "Some places ask you to slow down. This is one of them."
           ========================================================================= */}
        <section id="maison" className="bg-[#E8DCC4] text-[#1F3D2B] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#1F3D2B]/15 relative z-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              
              {/* Left Column Narrative */}
              <div className="lg:col-span-6 space-y-7">
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.25em] font-semibold text-[#1F3D2B]/70 block">
                  Stay for a while
                </span>

                <h2 className="font-serif text-4xl sm:text-5xl lg:text-[56px] text-[#1F3D2B] leading-[1.12]">
                  Some places ask you to slow down.<br />
                  <span className="italic font-normal block mt-1">This is one of them.</span>
                </h2>

                <p className="text-[#1F3D2B]/85 text-sm sm:text-base leading-relaxed max-w-lg">
                  Sunlight on the table. A favourite record playing. The gentle hum of a room full of life.
                  From long lunches to candlelit evenings, there's always a little magic in the maison.
                </p>

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={onOpenReservation}
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#1F3D2B] text-[#E8DCC4] font-bold text-xs uppercase tracking-[0.15em] shadow-lg hover:bg-[#2A543A] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <span>Find your moment</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>

              {/* Right Column: Arched Window Image & Polaroid Tag */}
              <div className="lg:col-span-6 relative flex flex-col items-center">
                <div className="w-full max-w-md aspect-[3/4] rounded-t-[160px] sm:rounded-t-[220px] overflow-hidden border border-[#1F3D2B]/15 shadow-2xl relative bg-[#1F3D2B]/5">
                  <img
                    src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80"
                    alt="Sunlit Parisian dining alcove at Maison Aurelia"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>

                {/* Tilted Card with French inscription */}
                <div className="mt-4 sm:-mt-6 sm:self-end bg-[#FAF7F0] border border-[#1F3D2B]/15 px-6 py-3 rounded-xl shadow-lg rotate-[-2deg] hover:rotate-0 transition-transform select-none">
                  <span className="font-serif italic text-sm text-[#1F3D2B]">
                    Un petit coin de bonheur.
                  </span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION: INTERACTIVE 3D CULINARY SHOWCASE (Preserving feature power)
           ========================================================================= */}
        <section id="chef-selection" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#E8DCC4]/70 block">
              Le Studio Gastronomique
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#E8DCC4]">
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
            SECTION 4 (FROM VIDEO): "THERE'S A PLACE FOR YOU HERE"
            "Let's make an evening of it." in Forest Green #1F3D2B
           ========================================================================= */}
        <section id="visit" className="bg-[#1F3D2B] text-[#E8DCC4] py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative z-20 border-t border-[#E8DCC4]/15">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              
              {/* Left Column: Evening Call to Action */}
              <div className="lg:col-span-6 space-y-8">
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.25em] font-semibold text-[#E8DCC4]/70 block">
                  There's a place for you here
                </span>

                <h2 className="font-serif text-5xl sm:text-6xl lg:text-[76px] text-[#E8DCC4] leading-[1.05] tracking-tight">
                  Let's make an evening<br />
                  <span className="italic font-normal">of it.</span>
                </h2>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={onOpenReservation}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-sm border border-[#E8DCC4]/40 hover:border-[#E8DCC4] text-[#E8DCC4] hover:bg-[#E8DCC4] hover:text-[#1F3D2B] text-xs font-semibold tracking-wider transition-all duration-300 cursor-pointer"
                  >
                    <span>Reserve your table</span>
                    <ArrowUpRight size={13} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEnterApp('dashboard')}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-sm bg-[#E8DCC4] text-[#1F3D2B] hover:bg-[#F5EFE3] text-xs font-bold tracking-wider shadow-md transition-all duration-300 cursor-pointer"
                  >
                    <span>Open Dining Portal</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              {/* Right Column: Find the Maison & Opening Hours */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 pt-4 lg:pt-8 text-xs text-[#E8DCC4]/80 leading-relaxed">
                
                {/* Find the Maison */}
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[#E8DCC4]">
                    Find the Maison
                  </h3>
                  <div className="space-y-1 text-sm text-[#E8DCC4]/85">
                    <p>74 Royal Promenade, Luxury Hotel District</p>
                    <p>24 Rue des Petits Champs, Paris</p>
                  </div>
                  <div className="space-y-1 text-sm text-[#E8DCC4]/85 pt-2">
                    <p>bonjour@maisonaurelia.com</p>
                    <p>+1 (800) 888-AURELIA</p>
                    <p>+33 (0)1 42 60 18 24</p>
                  </div>
                  <p className="text-[10px] text-[#E8DCC4]/50 italic pt-2">
                    * Illustrative contact details
                  </p>
                </div>

                {/* Opening Hours */}
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[#E8DCC4]">
                    Opening Hours
                  </h3>
                  <div className="space-y-3 text-sm text-[#E8DCC4]/85">
                    <div>
                      <p className="font-semibold text-[#E8DCC4]">Tuesday – Saturday</p>
                      <p className="text-xs text-[#E8DCC4]/70">12:00 – 14:30</p>
                      <p className="text-xs text-[#E8DCC4]/70">19:00 – 22:30</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#E8DCC4]">Sunday</p>
                      <p className="text-xs text-[#E8DCC4]/70">12:00 – 15:00</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#E8DCC4]">Monday</p>
                      <p className="text-xs text-[#E8DCC4]/70 italic">A little rest</p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 5 (FROM VIDEO): DUAL-TONE SAND BEIGE BOTTOM FOOTER BAR
            "maison aurelia." · "À bientôt, at our table."
           ========================================================================= */}
        <footer className="bg-[#E8DCC4] text-[#1F3D2B] py-12 px-4 sm:px-6 lg:px-8 border-t border-[#1F3D2B]/10 relative z-20">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#1F3D2B]/15 pb-6">
              <span className="font-serif text-2xl font-bold tracking-tight text-[#1F3D2B]">
                maison aurelia.
              </span>
              <span className="font-serif italic text-lg text-[#1F3D2B]/90">
                À bientôt, at our table.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#1F3D2B]/75">
              <div className="flex items-center gap-3">
                <p>© 2026 Maison Aurelia. A restaurant design concept.</p>
                <span className="text-[#1F3D2B]/40">•</span>
                <button
                  type="button"
                  onClick={() => onEnterApp('dashboard')}
                  className="font-bold text-[#1F3D2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>✦ Enter Dining Portal</span>
                </button>
              </div>
              
              <button 
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-[#1F3D2B] font-semibold flex items-center gap-1 cursor-pointer transition"
              >
                <span>Back to the top</span>
                <span>↑</span>
              </button>

              <div className="flex items-center gap-4">
                {onOpenLegal && (
                  <button 
                    type="button" 
                    onClick={() => onOpenLegal('privacy')} 
                    className="hover:underline cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                )}
                <p className="italic">Made with care. Served with love.</p>
              </div>
            </div>
          </div>
        </footer>

      </main>

    </div>
  );
}
