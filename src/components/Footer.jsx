import React, { useState } from 'react';
import { RESTAURANT_INFO } from '../data/reviews';
import { MapPin, Phone, Mail, Clock, Heart, Sparkles, ExternalLink } from 'lucide-react';

export default function Footer({ setActiveTab, onOpenReservation, onOpenAdmin, onOpenLegal }) {
  return (
    <footer className="bg-[#162B1E] text-[#E8DCC4] border-t border-[#E8DCC4]/15">
      
      {/* VIP Dining & Sommelier Concierge Bar */}
      <div className="border-b border-[#E8DCC4]/15 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-full bg-[#1F3D2B] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4] flex-shrink-0 shadow-sm">
              <Sparkles size={22} className="text-[#E8DCC4]" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-[#E8DCC4] tracking-wide">
                Private Dining & VIP Table Concierge
              </h2>
              <p className="text-xs text-[#E8DCC4]/75 max-w-xl">
                Planning an intimate celebration, wine cellar pairing, or business banquet? Our Maître d' coordinates tailored suites and candlelit tables.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenReservation}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E8DCC4] hover:bg-[#F5EFE3] text-[#1F3D2B] font-bold text-xs tracking-wider shadow-md transition active:scale-95 cursor-pointer"
            >
              <span>Reserve a Table</span>
              <span className="text-sm">→</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (setActiveTab) setActiveTab('menu');
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#E8DCC4]/40 hover:border-[#E8DCC4] text-[#E8DCC4] font-semibold text-xs transition cursor-pointer"
            >
              <span>Explore Menu Repertoire</span>
            </button>
          </div>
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
                🔒 Staff & Kitchen Admin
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
