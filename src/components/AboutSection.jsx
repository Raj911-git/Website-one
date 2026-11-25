import React from 'react';
import { Sparkles, Utensils, Award, Flame, Heart, ChefHat, CheckCircle2 } from 'lucide-react';

export default function AboutSection({ onExploreMenu, onOpenReservation }) {
  return (
    <div className="space-y-10">
      
      {/* Hero Story Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cream-200/90 shadow-card">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={14} />
              Our Culinary Heritage
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
              An Ode to Slow Embers & Royal Hearthside Feasts
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Conceived as an iconic architectural sanctuary for high-society dining and grand living, <strong>Maison Aurelia</strong> represents a harmonious marriage between artisanal hearth gastronomy, rare vintage reserves, and Michelin-caliber hospitality.
            </p>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
              Every dish that leaves our hearth carries a story — from whole spices dry-roasted on gentle cast-iron tawas to earthen clay handis sealed with wheat dough for our Awadhi dum biryanis.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-cream-100 border border-cream-200">
                <Flame size={20} className="text-rust-600 mb-1" />
                <h4 className="font-serif font-bold text-stone-900 text-sm">Wood & Charcoal</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">Authentic smoky flavors cooked on live embers.</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-cream-100 border border-cream-200">
                <ChefHat size={20} className="text-forest-800 mb-1" />
                <h4 className="font-serif font-bold text-stone-900 text-sm">Artisanal Mastery</h4>
                <p className="text-[11px] text-stone-500 mt-0.5">24-hour slow-simmered gravies & hand-stretched breads.</p>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={onOpenReservation}
                className="px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-semibold text-xs tracking-wide shadow-md transition"
              >
                Reserve Your Table
              </button>
              <button
                onClick={onExploreMenu}
                className="px-6 py-3 rounded-2xl bg-cream-200 hover:bg-cream-300 text-stone-800 font-semibold text-xs tracking-wide transition"
              >
                Explore Curated Menu
              </button>
            </div>
          </div>

          {/* Aesthetic Ambience Photo Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="relative group overflow-hidden rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80"
                alt="Classy Interior"
                className="h-48 sm:h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-2 left-2 bg-stone-950/70 text-cream-100 text-[10px] px-2 py-0.5 rounded-md backdrop-blur-sm">
                Fine Dining Hall
              </span>
            </div>

            <div className="relative group overflow-hidden rounded-2xl translate-y-3">
              <img
                src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80"
                alt="Artisanal Food Presentation"
                className="h-48 sm:h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-2 left-2 bg-stone-950/70 text-cream-100 text-[10px] px-2 py-0.5 rounded-md backdrop-blur-sm">
                Plated Delicacies
              </span>
            </div>

            <div className="relative group overflow-hidden rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80"
                alt="Cozy Dining Seating"
                className="h-48 sm:h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-2 left-2 bg-stone-950/70 text-cream-100 text-[10px] px-2 py-0.5 rounded-md backdrop-blur-sm">
                Intimate Booths
              </span>
            </div>

            <div className="relative group overflow-hidden rounded-2xl translate-y-3">
              <img
                src="https://images.unsplash.com/photo-1578474846511-04ba529f0b88?auto=format&fit=crop&w=600&q=80"
                alt="Chef Plating"
                className="h-48 sm:h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-2 left-2 bg-stone-950/70 text-cream-100 text-[10px] px-2 py-0.5 rounded-md backdrop-blur-sm">
                Tandoor Master
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* The 4 Pillars of Maison Aurelia */}
      <div className="space-y-4">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">Our Guiding Ethos</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">The 4 Culinary Commitments</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-cream-200 shadow-soft space-y-2">
            <span className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center font-bold text-sm">
              01
            </span>
            <h4 className="font-serif font-bold text-stone-900 text-base">Zero Preservatives</h4>
            <p className="text-xs text-stone-600 leading-relaxed">
              We never use artificial colors or premixes. Our gravies are thickened with cashew cream, melon seeds, and slow-cooked onions.
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-cream-200 shadow-soft space-y-2">
            <span className="w-10 h-10 rounded-xl bg-rust-50 text-rust-700 flex items-center justify-center font-bold text-sm">
              02
            </span>
            <h4 className="font-serif font-bold text-stone-900 text-base">Farm-Fresh Sourcing</h4>
            <p className="text-xs text-stone-600 leading-relaxed">
              Dairy, paneer, and poultry are sourced directly from trusted local farms in Lakhimpur and neighboring regions daily.
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-cream-200 shadow-soft space-y-2">
            <span className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center font-bold text-sm">
              03
            </span>
            <h4 className="font-serif font-bold text-stone-900 text-base">Timed Arrival Sync</h4>
            <p className="text-xs text-stone-600 leading-relaxed">
              We believe food is at its zenith the second it leaves the fire. Our kitchen syncs with your planned arrival time.
            </p>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-cream-200 shadow-soft space-y-2">
            <span className="w-10 h-10 rounded-xl bg-rust-50 text-rust-700 flex items-center justify-center font-bold text-sm">
              04
            </span>
            <h4 className="font-serif font-bold text-stone-900 text-base">Unmatched Hospitality</h4>
            <p className="text-xs text-stone-600 leading-relaxed">
              Warm Assamese courtesy meets refined fine dining etiquette. Every diner is received as an honored royal guest.
            </p>
          </div>
        </div>
      </div>

      {/* Chef's Philosophy Quote */}
      <div className="bg-forest-900 text-cream-100 rounded-3xl p-8 sm:p-12 text-center border border-forest-800 shadow-card space-y-4">
        <span className="text-rust-400 font-serif text-4xl block leading-none">“</span>
        <blockquote className="font-serif text-lg sm:text-2xl text-cream-50 max-w-2xl mx-auto italic leading-relaxed">
          True hospitality is when the aroma makes you feel at home, and the first morsel makes you close your eyes in gratitude.
        </blockquote>
        <div className="pt-2">
          <p className="text-xs font-bold text-rust-400 tracking-wider uppercase">— Head Chef & Culinary Director</p>
          <p className="text-[11px] text-cream-300">Maison Aurelia · 74 Royal Promenade</p>
        </div>
      </div>

    </div>
  );
}
