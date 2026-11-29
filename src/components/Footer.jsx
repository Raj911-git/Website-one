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
    <footer className="bg-[#162B1E] text-[#E8DCC4] border-t border-[#E8DCC4]/15">
      
      {/* Newsletter / Booking Bar */}
      <div className="border-b border-[#E8DCC4]/15 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#1F3D2B] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4] font-bold text-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-[#E8DCC4]">
                <path d="M7 20h10" />
                <path d="M10 20c0-4.5 1.5-8 5-11" />
                <path d="M12 9c2-3 5-4 7-4 0 3-1 6-4 7" />
                <path d="M12 14c-2-2-4-2.5-6-2.5 0 2.5 1.5 4.5 3.5 5.5" />
              </svg>
            </div>
            <div>
              <h2 className="font-bold text-[#E8DCC4] text-base">
                Join the Maison Aurelia Gastronomy Club
              </h2>
              <p className="text-xs text-[#E8DCC4]/70">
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
              className="px-4 py-2.5 rounded-full bg-[#1F3D2B] border border-[#E8DCC4]/30 text-xs text-[#E8DCC4] placeholder-[#E8DCC4]/50 focus:outline-none focus:ring-1 focus:ring-[#E8DCC4] w-full sm:w-64"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#E8DCC4] hover:bg-[#F5EFE3] text-[#1F3D2B] font-bold text-xs whitespace-nowrap shadow-sm transition active:scale-95 cursor-pointer"
            >
              {subscribed ? 'Joined!' : 'Join Club'}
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
              <div className="w-8 h-8 rounded-full bg-[#1F3D2B] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4] font-bold text-sm">
                A
              </div>
              <span className="text-lg font-bold text-[#E8DCC4] tracking-wider">
                MAISON AURELIA
              </span>
            </div>
            <p className="text-xs text-[#E8DCC4]/75 leading-relaxed">
              An international sanctuary of hearth gastronomy, sommelier cellar reserves, and luxury private dining pavilions.
            </p>
            <div className="pt-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#1F3D2B] text-[#E8DCC4] text-[11px] font-semibold border border-[#E8DCC4]/30">
                ⭐ 4.95 Michelin Guide Selected
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#E8DCC4] text-sm tracking-wide">
              Quick Navigation
            </h3>
            <ul className="space-y-2 text-xs text-[#E8DCC4]/75">
              <li>
                <button type="button" onClick={() => setActiveTab('dashboard')} className="hover:text-[#E8DCC4] transition py-1">
                  Home & Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('menu')} className="hover:text-[#E8DCC4] transition py-1">
                  Full Dining Menu
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveTab('favorites')} className="hover:text-[#E8DCC4] transition py-1">
                  Wishlist & Signatures
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenReservation} className="hover:text-[#E8DCC4] transition py-1">
                  Table Reservations
                </button>
              </li>
            </ul>
          </div>

          {/* Experiences & Hours */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#E8DCC4] text-sm tracking-wide">
              Dining Hours
            </h3>
            <div className="space-y-2 text-xs text-[#E8DCC4]/75">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-[#E8DCC4] flex-shrink-0" aria-hidden="true" />
                <span>Mon – Sun: 10:00 AM – 10:30 PM</span>
              </div>
              <p className="text-[11px] text-[#E8DCC4]/60 pl-6">
                Kitchen orders close at 10:00 PM
              </p>
              <div className="pt-2">
                <span className="font-semibold text-[#E8DCC4] block mb-1">Sommelier Cellar Hours:</span>
                <span className="text-[11px]">12:00 PM – Midnight daily</span>
              </div>
            </div>
          </div>

          {/* Contact & Location */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#E8DCC4] text-sm tracking-wide">
              Concierge Desk
            </h3>
            <div className="space-y-2 text-xs text-[#E8DCC4]/75">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-[#E8DCC4] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{RESTAURANT_INFO.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-[#E8DCC4] flex-shrink-0" aria-hidden="true" />
                <a href={`tel:${RESTAURANT_INFO.phone}`} className="hover:text-[#E8DCC4] transition">
                  {RESTAURANT_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-[#E8DCC4] flex-shrink-0" aria-hidden="true" />
                <span>{RESTAURANT_INFO.email}</span>
              </div>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1.5 text-[#E8DCC4] text-xs font-semibold">
                  <span>Valet & Chauffeur Available 24/7</span>
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Credits & Legal Links */}
        <div className="mt-12 pt-6 border-t border-[#E8DCC4]/15 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#E8DCC4]/70">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>© {new Date().getFullYear()} Maison Aurelia Hospitality Group. All rights reserved.</p>
            {onOpenLegal && (
              <>
                <span className="text-[#E8DCC4]/30 hidden sm:inline">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-[#E8DCC4] transition cursor-pointer hover:underline"
                >
                  Privacy Policy
                </button>
                <span className="text-[#E8DCC4]/30">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-[#E8DCC4] transition cursor-pointer hover:underline"
                >
                  Terms of Dining
                </button>
                <span className="text-[#E8DCC4]/30">·</span>
                <button
                  type="button"
                  onClick={() => onOpenLegal('refund')}
                  className="hover:text-[#E8DCC4] transition cursor-pointer hover:underline"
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
                className="hover:text-[#E8DCC4] transition text-xs flex items-center gap-1 cursor-pointer underline py-1"
              >
                🔒 Staff & Kitchen Admin (PIN: 1419)
              </button>
            )}
            <p className="flex items-center gap-1">
              Crafted for <strong className="text-[#E8DCC4]">Maison Aurelia</strong> with architectural elegance.
            </p>
          </div>
        </div>
      </div>

    </footer>
  );
}
