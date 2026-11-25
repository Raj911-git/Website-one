import React, { useState } from 'react';
import { RESTAURANT_INFO } from '../data/reviews';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Navigation, 
  ExternalLink, 
  Car, 
  Wifi, 
  Wind, 
  CheckCircle2, 
  ChevronDown, 
  MessageCircle,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';

export default function LocationSection({ onOpenReservation }) {
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: "How does the 'Arrival-Time Pre-Ordering' feature work?",
      a: "When checking out on our website, you can specify the exact time you plan to reach Maison Aurelia (for takeaway or dine-in). Our kitchen will time the live culinary hearth so that your order is finished minutes prior to your arrival. When you step in, your tasting is ready immediately with zero waiting time!"
    },
    {
      q: "Do I need a reservation to dine at Maison Aurelia?",
      a: "Walk-ins are warmly welcomed for our Courtyard Salon. However, for weekend dinners, private salons, or grand tasting banquets, we recommend reserving a table in advance through our concierge portal."
    },
    {
      q: "Are dietary preferences and vegetarian selections accommodated?",
      a: "Yes, exquisitely. We maintain dedicated master stations and specialized utensils for plant-based and allergy-sensitive degustation menus."
    },
    {
      q: "Is private valet parking available at Maison Aurelia?",
      a: "Yes. Maison Aurelia provides complimentary private white-glove valet parking directly at the 74 Royal Promenade portico."
    },
    {
      q: "What payment methods are accepted?",
      a: "We accept all international cards (Amex Centurion, Visa Infinite, Mastercard World Elite), major UPI platforms, Apple Pay, and hotel room billing."
    }
  ];

  return (
    <div className="space-y-10">
      
      {/* Top Location Showcase Card */}
      <div className="bg-forest-900 text-cream-100 rounded-3xl p-6 sm:p-10 border border-forest-800 shadow-elevated">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-800 text-amber-400 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
              <MapPin size={13} />
              <span>Royal Promenade Sanctuary</span>
              <span className="text-cream-400">·</span>
              <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Open Now
              </span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-cream-50 leading-tight">
              Visit Maison Aurelia
            </h2>

            <p className="text-cream-300 text-xs sm:text-sm leading-relaxed">
              Majestically situated at 74 Royal Promenade in the Luxury Hotel District, Maison Aurelia is an iconic culinary sanctuary for world travelers, dignitaries, and patrons of fine gastronomy.
            </p>

            <div className="space-y-3 text-xs sm:text-sm pt-2">
              <div className="flex items-start gap-3 bg-forest-800/80 p-3 rounded-2xl border border-forest-700">
                <MapPin size={18} className="text-rust-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-cream-100 block">Complete Address:</span>
                  <span className="text-cream-300 leading-snug block mt-0.5">
                    {RESTAURANT_INFO.address}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 bg-forest-800/80 p-3 rounded-2xl border border-forest-700">
                  <Clock size={18} className="text-rust-400 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-cream-100 block">Timings:</span>
                    <span className="text-cream-300 text-xs">{RESTAURANT_INFO.timings}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-forest-800/80 p-3 rounded-2xl border border-forest-700">
                  <Phone size={18} className="text-rust-400 flex-shrink-0" />
                  <div>
                    <span className="font-bold text-cream-100 block">Phone Desk:</span>
                    <a href={`tel:${RESTAURANT_INFO.phone}`} className="text-cream-300 text-xs hover:text-white underline">
                      {RESTAURANT_INFO.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(RESTAURANT_INFO.googleMapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rust-600 hover:bg-rust-700 text-white font-semibold text-xs tracking-wide shadow-md transition"
              >
                <Navigation size={14} />
                <span>Get Google Maps Directions</span>
              </a>

              <a
                href={`https://wa.me/919101414193?text=${encodeURIComponent('Hello Maison Aurelia Concierge, I would like to inquire about fine dining reservations.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs tracking-wide shadow-md transition"
              >
                <MessageCircle size={14} />
                <span>Chat with Concierge</span>
              </a>

              <a
                href={RESTAURANT_INFO.justdialLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-200 text-xs border border-forest-700 transition"
              >
                <span>Justdial Verified</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          {/* Interactive Visual Map Card */}
          <div className="bg-forest-950 rounded-2xl p-4 border border-forest-800 text-cream-200 space-y-4">
            <div className="aspect-[16/10] bg-stone-900 rounded-xl overflow-hidden relative border border-forest-700 flex items-center justify-center">
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-60 scale-105"
                style={{ backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80')` }}
              />
              <div className="relative z-10 text-center p-5 bg-stone-950/85 backdrop-blur-md rounded-2xl border border-cream-200/20 max-w-xs space-y-1.5 shadow-xl">
                <div className="w-10 h-10 rounded-full bg-rust-600 text-white flex items-center justify-center mx-auto mb-1 animate-bounce">
                  <MapPin size={20} />
                </div>
                <h5 className="font-serif font-bold text-cream-100 text-base">Maison Aurelia</h5>
                <p className="text-xs text-cream-300">74 Royal Promenade, Luxury Hotel District</p>
                <p className="text-[11px] text-amber-400 font-bold">⭐ 4.95 Michelin Discovery 2026</p>
                <div className="pt-1">
                  <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800">
                    Dine-In · Takeaway · Timed Pickup
                  </span>
                </div>
              </div>
            </div>

            {/* Travel Distances */}
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="bg-forest-900/80 p-2.5 rounded-xl border border-forest-700">
                <span className="font-bold text-cream-100 block">5 Mins</span>
                <span className="text-cream-400 text-[10px]">Grand Opera</span>
              </div>
              <div className="bg-forest-900/80 p-2.5 rounded-xl border border-forest-700">
                <span className="font-bold text-cream-100 block">15 Mins</span>
                <span className="text-cream-400 text-[10px]">Airport Heliport</span>
              </div>
              <div className="bg-forest-900/80 p-2.5 rounded-xl border border-forest-700">
                <span className="font-bold text-cream-100 block">2 Mins</span>
                <span className="text-cream-400 text-[10px]">Aurelia Suites</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Guest Amenities & Facilities */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200/90 shadow-card space-y-4">
        <div>
          <span className="text-xs font-bold text-rust-600 uppercase tracking-widest">Diner Comforts</span>
          <h3 className="font-serif text-2xl font-bold text-stone-900 mt-0.5">Amenities & Dining Zones</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-cream-100/70 border border-cream-200 text-center space-y-1">
            <Car size={22} className="text-rust-600 mx-auto" />
            <h5 className="font-bold text-xs text-stone-900">Complimentary Parking</h5>
            <p className="text-[10px] text-stone-500">Dedicated bays for four-wheelers & bikes</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100/70 border border-cream-200 text-center space-y-1">
            <Wind size={22} className="text-forest-800 mx-auto" />
            <h5 className="font-bold text-xs text-stone-900">Air Conditioned</h5>
            <p className="text-[10px] text-stone-500">Climate-controlled fine dining hall</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100/70 border border-cream-200 text-center space-y-1">
            <Wifi size={22} className="text-rust-600 mx-auto" />
            <h5 className="font-bold text-xs text-stone-900">High-Speed Wi-Fi</h5>
            <p className="text-[10px] text-stone-500">Complimentary guest broadband</p>
          </div>

          <div className="p-4 rounded-2xl bg-cream-100/70 border border-cream-200 text-center space-y-1">
            <ShieldCheck size={22} className="text-forest-800 mx-auto" />
            <h5 className="font-bold text-xs text-stone-900">100% Hygienic</h5>
            <p className="text-[10px] text-stone-500">Open kitchen cleanliness standards</p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions Accordion */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200/90 shadow-card space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle size={20} className="text-rust-600" />
          <h3 className="font-serif text-2xl font-bold text-stone-900">
            Frequently Asked Questions
          </h3>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx} 
                className="rounded-2xl border border-cream-200 overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full text-left p-4 bg-cream-50 hover:bg-cream-100/80 flex items-center justify-between gap-3 text-sm font-bold text-stone-900 transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown 
                    size={18} 
                    className={`text-rust-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
                  />
                </button>
                {isOpen && (
                  <div className="p-4 bg-white text-xs sm:text-sm text-stone-600 leading-relaxed border-t border-cream-200 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
