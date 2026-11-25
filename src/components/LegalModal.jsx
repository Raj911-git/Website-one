import React, { useState, useEffect } from 'react';
import { ShieldCheck, FileText, AlertCircle, X, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';

export default function LegalModal({ isOpen, onClose, initialTab = 'privacy' }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-md p-3 sm:p-6 animate-fade-in"
    >
      <div className="min-h-full flex items-center justify-center py-4 sm:py-6">
        <div className="bg-white rounded-3xl w-full max-w-2xl border border-cream-300 shadow-2xl overflow-hidden my-auto relative space-y-0">
          
          {/* Header */}
          <div className="bg-forest-950 text-cream-100 p-6 relative">
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-forest-900 hover:bg-forest-800 text-cream-300 hover:text-white flex items-center justify-center transition cursor-pointer"
            >
              <X size={16} />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-900/90 text-amber-400 text-xs font-semibold border border-amber-500/30 mb-2">
              <ShieldCheck size={14} className="text-amber-400" />
              <span>Maison Aurelia · Hospitality & Compliance</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-cream-50">
              Legal & Dining Policies
            </h2>
            <p className="text-xs sm:text-sm text-cream-300 mt-1">
              Transparent dining guidelines, data privacy standards, and guest safety policies.
            </p>

            {/* Navigation Tabs */}
            <div className="flex border-b border-forest-800 gap-2 overflow-x-auto pt-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className={`pb-2.5 px-3 flex items-center gap-1.5 border-b-2 transition whitespace-nowrap cursor-pointer ${
                  activeTab === 'privacy'
                    ? 'border-rust-500 text-rust-400 font-bold'
                    : 'border-transparent text-cream-400 hover:text-cream-100'
                }`}
              >
                <Lock size={14} />
                <span>Privacy Policy</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('terms')}
                className={`pb-2.5 px-3 flex items-center gap-1.5 border-b-2 transition whitespace-nowrap cursor-pointer ${
                  activeTab === 'terms'
                    ? 'border-rust-500 text-rust-400 font-bold'
                    : 'border-transparent text-cream-400 hover:text-cream-100'
                }`}
              >
                <FileText size={14} />
                <span>Terms of Dining</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('refund')}
                className={`pb-2.5 px-3 flex items-center gap-1.5 border-b-2 transition whitespace-nowrap cursor-pointer ${
                  activeTab === 'refund'
                    ? 'border-rust-500 text-rust-400 font-bold'
                    : 'border-transparent text-cream-400 hover:text-cream-100'
                }`}
              >
                <AlertCircle size={14} />
                <span>Refund & Cancellation</span>
              </button>
            </div>
          </div>

          {/* Modal Content */}
          <div className="p-6 sm:p-8 space-y-6 text-stone-800 text-xs sm:text-sm leading-relaxed max-h-[60vh] overflow-y-auto">
            
            {activeTab === 'privacy' && (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                  <ShieldCheck size={20} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-wide">
                      Our Privacy Commitment
                    </h4>
                    <p className="text-xs text-emerald-900 mt-0.5">
                      Maison Aurelia respects your privacy. We collect only what is strictly necessary to prepare your order, coordinate arrival timing, and confirm table seating. We never sell or lease your personal information.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">1. Information We Collect</h4>
                  <ul className="list-disc pl-5 space-y-1 text-stone-600 text-xs">
                    <li><strong>Contact Identifiers:</strong> Name, phone number, and optional email address provided during checkout or reservation inquiry.</li>
                    <li><strong>Dining Specifications:</strong> Selected dishes, scheduled customer arrival time, dietary requests (e.g. "medium spice"), and party size.</li>
                    <li><strong>Device & Interaction:</strong> Standard browser metadata used strictly to deliver smooth interactive ordering and mobile navigation.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">2. How Your Data Is Used</h4>
                  <p className="text-stone-600 text-xs">
                    Your details are utilized exclusively for restaurant operations:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-stone-600 text-xs">
                    <li>Relaying orders to the kitchen line cooks to begin preparation for your scheduled arrival.</li>
                    <li>Notifying you via SMS or phone call regarding inquiry approval, cooking progress, or table seating availability.</li>
                    <li>Generating physical kitchen order tickets (KOT) and official dining invoices.</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">3. Data Security & Storage</h4>
                  <p className="text-stone-600 text-xs">
                    All communication between your device and our servers is encrypted using 256-bit SSL encryption. Data is safely stored in compliant PostgreSQL instances with automated backups.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">4. Your Data Rights</h4>
                  <p className="text-stone-600 text-xs">
                    You may request deletion or review of your contact records at any time by contacting us at <strong>concierge@maisonaurelia.com</strong> or calling our restaurant desk at <strong>+91 9101414193</strong>.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'terms' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">1. Order Inquiry & Approval Flow</h4>
                  <p className="text-stone-600 text-xs">
                    Orders and table reservations placed via this website constitute an <em>operational inquiry</em>. The restaurant management reserves the right to review kitchen capacity and table availability before confirming your order. Once approved by the chef, preparation commences on traditional charcoal embers.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">2. Scheduled Arrival & Service Timings</h4>
                  <p className="text-stone-600 text-xs">
                    To maintain the authentic aroma, temperature, and texture of our royal dum biryanis and clay-tandoor items, guests are requested to arrive at the restaurant within <strong>15 minutes</strong> of their scheduled arrival time.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">3. Menu Pricing & Taxation</h4>
                  <p className="text-stone-600 text-xs">
                    All prices listed on the digital menu are in Indian Rupees (₹ INR). Applicable Goods & Services Tax (GST 5% as per Indian restaurant regulations) is calculated and itemized clearly on the order slip.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">4. Dining Atmosphere & Guidelines</h4>
                  <p className="text-stone-600 text-xs">
                    Maison Aurelia is a refined fine dining destination. Outside food and beverages are not permitted inside the premises.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'refund' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">1. Cancellation Prior to Kitchen Approval</h4>
                  <p className="text-stone-600 text-xs">
                    You may cancel any pending order inquiry or table booking inquiry free of charge at any time before the restaurant manager approves and schedules preparation.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">2. After Cooking Has Begun</h4>
                  <p className="text-stone-600 text-xs">
                    Because our dishes are prepared fresh to order using artisanal spices and slow embers, orders cannot be cancelled or altered once the status changes to <strong>"Approved & Cooking"</strong>.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">3. Quality Guarantee & Replacements</h4>
                  <p className="text-stone-600 text-xs">
                    We take immense pride in our culinary heritage. In the unlikely event that an item received does not match your order specifications or quality expectations, please notify our manager upon arrival, and we will promptly replace the dish or provide full dining credit.
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-serif font-bold text-stone-900 text-base">4. Contact Desk</h4>
                  <p className="text-stone-600 text-xs">
                    For any cancellation requests or billing queries, contact our desk immediately at <strong>+91 9101414193</strong> or visit the concierge counter at 74 Royal Promenade.
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* Footer Controls */}
          <div className="bg-cream-100 px-6 py-4 border-t border-cream-200 flex items-center justify-between">
            <span className="text-[11px] text-stone-500">
              Maison Aurelia Hospitality Group · Global Fine Dining & Luxury Suites
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-forest-900 hover:bg-forest-950 text-cream-50 font-bold text-xs transition cursor-pointer active:scale-95 shadow-sm"
            >
              Close & Continue
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
