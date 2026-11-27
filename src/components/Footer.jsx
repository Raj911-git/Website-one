import React, { useState } from 'react';
import { RESTAURANT_INFO } from '../data/reviews';
import { MapPin, Phone, Mail, Clock, Heart, Sparkles, ExternalLink } from 'lucide-react';

export default function Footer({ setActiveTab, onOpenReservation, onOpenAdmin, onOpenLegal }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;
    const { submitNewsletterToBackend } = await import('../lib/api');
    await submitNewsletterToBackend(newsletterEmail);
    setSubscribed(true);
    setTimeout(() => {
      setSubscribed(false);
      setNewsletterEmail('');
    }, 4000);
  };
  return (
    <footer className="bg-forest-950 text-cream-200 mt-20 border-t border-forest-800">
      
      {/* Newsletter / Booking Bar */}
      <div className="border-b border-forest-800/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-stone-900 border border-amber-500/50 flex items-center justify-center text-amber-300 font-cinzel font-bold text-lg">
              A
            </div>
              <div>
                <h2 className="font-serif font-bold text-cream-50 text-base">
                  Join the Maison Aurelia Gastronomy Club
                </h2>
                <p className="text-xs text-cream-300">
                  Receive confidential chef tasting invitations and exclusive sommelier pairing notes.
                </p>
              </div>
          </div>

          <form onSubmit={handleSubscribe} className="flex w-full md:w-auto items-center gap-2">
            <label htmlFor="footer-newsletter-email" className="sr-only">Email address</label>
            <input
              id="footer-newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for Maison Aurelia Gastronomy Club"
              className="px-4 py-2.5 rounded-xl bg-forest-900 border border-forest-700 text-xs text-cream-100 placeholder-cream-400 focus:outline-none focus:ring-1 focus:ring-rust-500 w-full sm:w-64"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-rust-600 hover:bg-rust-700 text-white font-semibold text-xs whitespace-nowrap shadow-sm transition"
            >
              {subscribed ? 'Joined!' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-stone-900 border border-amber-500 flex items-center justify-center text-amber-300 font-cinzel font-bold">
                A
              </div>
              <span className="font-cinzel text-xl font-bold text-cream-50 tracking-wider">
                MAISON AURELIA
              </span>
            </div>
            <p className="text-xs text-cream-400 leading-relaxed">
              An international sanctuary of hearth gastronomy, sommelier cellar reserves, and luxury private dining pavilions.
            </p>
            <div className="pt-1">
              <span className="inline-block px-3 py-1 rounded-full bg-stone-900 text-amber-400 text-[11px] font-semibold border border-amber-500/30">
                ⭐ 4.95 Michelin Guide Selected
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-cream-100 text-sm tracking-wide">
              Quick Navigation
            </h3>
            <ul className="space-y-2 text-xs text-cream-300">
              <li>
                <button type="button" onClick={() => setActiveTab('dashboard')} className="hover:text-cream-100 transition py-1">
                  Home & Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('menu')} className="hover:text-cream-100 transition py-1">
                  Full Dining Menu
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('favorites')} className="hover:text-cream-100 transition py-1">
                  Your Favorites & Wishlist
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenReservation} className="hover:text-cream-100 transition py-1">
                  Reserve a Table
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('reviews')} className="hover:text-cream-100 transition py-1">
                  Customer Reviews
                </button>
              </li>
            </ul>
          </div>

          {/* Operational Hours */}
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-cream-100 text-sm tracking-wide">
              Dining Hours
            </h3>
            <div className="space-y-2 text-xs text-cream-300">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-rust-400 flex-shrink-0" aria-hidden="true" />
                <span>Monday – Sunday</span>
              </div>
              <p className="font-semibold text-cream-200 pl-6">
                10:00 AM – 10:30 PM
              </p>
              <p className="text-[11px] text-cream-300 pl-6">
                Kitchen closes for fresh orders at 10:00 PM
              </p>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-cream-100 text-sm tracking-wide">
              Concierge
            </h3>
            <div className="space-y-2.5 text-xs text-cream-300">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{RESTAURANT_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-amber-400 flex-shrink-0" aria-hidden="true" />
                <a href={`tel:${RESTAURANT_INFO.phone}`} className="hover:text-white transition">
                  {RESTAURANT_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-amber-400 flex-shrink-0" aria-hidden="true" />
                <span>{RESTAURANT_INFO.email}</span>
              </div>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold">
                  <span>Valet & Chauffeur Available 24/7</span>
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Credits & Legal Links */}
        <div className="mt-12 pt-6 border-t border-forest-800/60 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-cream-300">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>© {new Date().getFullYear()} Maison Aurelia Hospitality Group. All rights reserved.</p>
            {onOpenLegal && (
              <>
                <span className="text-forest-700 hidden sm:inline">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="text-cream-400 hover:text-white transition cursor-pointer hover:underline"
                >
                  Privacy Policy
                </button>
                <span className="text-forest-700">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="text-cream-400 hover:text-white transition cursor-pointer hover:underline"
                >
                  Terms of Dining
                </button>
                <span className="text-forest-700">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('refund')}
                  className="text-cream-400 hover:text-white transition cursor-pointer hover:underline"
                >
                  Cancellation & Refunds
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {onOpenAdmin && (
              <button 
                type="button"
                onClick={onOpenAdmin}
                className="hover:text-cream-200 transition text-xs flex items-center gap-1 cursor-pointer underline text-cream-400 py-1"
              >
                🔒 Staff & Kitchen Admin (PIN: 1419)
              </button>
            )}
            <p className="flex items-center gap-1">
              Crafted for <strong className="text-cream-300">Maison Aurelia</strong> with architectural elegance & refined taste.
            </p>
          </div>
        </div>
      </div>

    </footer>
  );
}
