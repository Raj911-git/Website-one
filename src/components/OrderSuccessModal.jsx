import React, { useEffect } from 'react';
import { 
  Printer, 
  ArrowLeft, 
  X, 
  Clock, 
  ArrowRight,
  MapPin,
  Phone
} from 'lucide-react';

export default function OrderSuccessModal({
  isOpen = true,
  order,
  onClose,
  onViewOrders
}) {
  if (!isOpen || !order) return null;

  // Handle ESC key to go back / close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Handle Browser Back button / Mobile swipe back gesture
  useEffect(() => {
    window.history.pushState({ modal: 'order_success' }, '');
    const handlePopState = () => {
      onClose();
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [onClose]);

  const handlePrint = () => {
    window.print();
  };

  // Safe item parser to handle both array and text string formats
  const displayItems = Array.isArray(order.items)
    ? order.items.map(item => ({
        name: item.name || item.dish || 'Special Dish',
        quantity: Number(item.quantity || item.qty || 1),
        price: Number(item.price || 0),
        total: item.total || (Number(item.price || 0) * Number(item.quantity || item.qty || 1))
      }))
    : typeof order.items === 'string'
      ? order.items.split('·').map(part => {
          const trimmed = part.trim();
          const match = trimmed.match(/^(\d+)x\s+(.+?)(?:\s+\(₹?(\d+)\))?$/);
          if (match) {
            const qty = Number(match[1]);
            const name = match[2].trim();
            const total = match[3] ? Number(match[3]) : 0;
            const price = qty > 0 ? Math.round(total / qty) : total;
            return { name, quantity: qty, price, total };
          }
          return { name: trimmed, quantity: 1, price: 0, total: 0 };
        })
      : [];

  const subtotal = Number(order.subtotal || order.grandTotal || 0);
  const gst = Number(order.gst || Math.round(subtotal * 0.05));
  const grandTotal = Number(order.grandTotal || order.grand_total || (subtotal + gst));

  return (
    <div 
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md p-3 sm:p-6 animate-fade-in"
    >
      {/* Print Stylesheet: Ensures ONLY the clean white invoice sheet prints */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-tax-invoice, #printable-tax-invoice * {
            visibility: visible !important;
          }
          #printable-tax-invoice {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            box-shadow: none !important;
            border: 1px solid #ddd !important;
            background: #ffffff !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Wrapper that guarantees full vertical scrollability with zero top/bottom cropping */}
      <div className="min-h-full flex items-center justify-center py-4 sm:py-6">
        
        {/* Floating Side Back Button (Visible on desktop) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="no-print fixed top-5 left-5 z-50 hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest-900/95 hover:bg-forest-800 text-cream-50 text-xs font-bold shadow-2xl border-2 border-rust-500/80 backdrop-blur-md transition-all cursor-pointer hover:scale-105 active:scale-95"
        >
          <ArrowLeft size={16} className="text-rust-400" />
          <span>← Back to Menu</span>
        </button>

        <div className="w-full max-w-xl relative space-y-3.5 my-auto">
          
          {/* Top Control Bar for Diners (No-Print) */}
          <div className="no-print flex items-center justify-between bg-forest-950 text-cream-100 px-4 py-2.5 rounded-2xl border border-forest-800 shadow-lg">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-xs font-bold text-cream-100 transition cursor-pointer active:scale-95"
            >
              <ArrowLeft size={15} className="text-rust-400" />
              <span>← Back to Website</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-1.5 rounded-xl bg-rust-600 hover:bg-rust-700 text-white text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer active:scale-95"
              >
                <Printer size={14} />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-forest-900 hover:bg-forest-800 text-cream-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* ===================================================================
              OFFICIAL RESTAURANT INVOICE & GUEST FOLIO
             =================================================================== */}
          <div 
            id="printable-tax-invoice"
            className="bg-white text-stone-900 rounded-3xl p-5 sm:p-7 border border-stone-200 shadow-2xl font-sans relative overflow-hidden space-y-5"
          >
            {/* Top decorative accent line */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-forest-900 via-rust-600 to-forest-900" />

            {/* Restaurant Letterhead (Authentic - No fake statutory numbers) */}
            <div className="text-center space-y-1 border-b border-dashed border-stone-300 pb-4 pt-1">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-forest-900 text-amber-300 font-serif font-bold text-xl border-2 border-amber-500 shadow-sm mx-auto mb-1">
                A
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-wider text-forest-950 uppercase">
                MAISON AURELIA
              </h1>
              <p className="text-[11px] uppercase tracking-widest text-amber-700 font-semibold">
                Grand Dining · Sommelier Cellar · Bespoke Suites
              </p>
              <p className="text-xs text-stone-600">
                74 Royal Promenade, Luxury Hotel District
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-stone-600 pt-1">
                <span><strong>Concierge:</strong> +91 9101414193</span>
                <span><strong>Email:</strong> concierge@maisonaurelia.com</span>
              </div>
            </div>

            {/* Invoice Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-3 text-xs border-b border-dashed border-stone-300 pb-4">
              <div>
                <span className="text-[10px] text-stone-400 uppercase font-semibold block">Order Slip No:</span>
                <strong className="font-mono text-sm text-forest-950 font-bold">#{order.orderId}</strong>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 uppercase font-semibold block">Date & Time:</span>
                <span className="text-stone-800 font-medium">{order.orderDate || 'Today'} · {order.orderTime}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 uppercase font-semibold block">Order Type:</span>
                <span className="font-bold text-stone-900 uppercase">
                  {order.orderType === 'dine-in' ? '🍽️ Dine-In' : '🥡 Takeaway (Self-Pickup)'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 uppercase font-semibold block">Billed To (Guest):</span>
                <strong className="text-stone-900">{order.customerName}</strong>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 uppercase font-semibold block">Contact Number:</span>
                <span className="font-mono text-stone-800">{order.customerPhone}</span>
              </div>
              <div>
                <span className="text-[10px] text-rust-700 uppercase font-bold block">Scheduled Arrival:</span>
                <strong className="text-rust-700 font-bold bg-rust-50 px-2 py-0.5 rounded border border-rust-200">
                  {order.arrivalTime}
                </strong>
              </div>
            </div>

            {/* Responsive Itemized Table (Zero Clipping) */}
            <div className="space-y-1">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider">
                      <th className="py-2 pr-2 font-bold w-6">#</th>
                      <th className="py-2 pr-3 font-bold">Dish Description</th>
                      <th className="py-2 px-2 text-center font-bold w-12">Qty</th>
                      <th className="py-2 px-2 text-right font-bold w-16">Rate</th>
                      <th className="py-2 pl-2 text-right font-bold w-20">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {displayItems.map((item, idx) => (
                      <tr key={idx} className="text-stone-800">
                        <td className="py-2 pr-2 text-stone-400 font-mono text-[11px]">{idx + 1}</td>
                        <td className="py-2 pr-3 font-medium text-stone-900 break-words">{item.name}</td>
                        <td className="py-2 px-2 text-center font-bold text-stone-700 font-mono">{item.quantity}</td>
                        <td className="py-2 px-2 text-right text-stone-600 font-mono">₹{item.price}</td>
                        <td className="py-2 pl-2 text-right font-bold text-stone-900 font-mono">
                          ₹{item.total > 0 ? item.total : item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Totals & Calculations */}
            <div className="border-t-2 border-stone-800 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Item Subtotal</span>
                <span className="font-mono font-semibold">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Taxes & GST (5%)</span>
                <span className="font-mono font-semibold">₹{gst}</span>
              </div>
              {Number(order.discount || 0) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Special Privilege Offer</span>
                  <span className="font-mono font-semibold">-₹{order.discount}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-forest-950 pt-2 border-t border-dashed border-stone-300">
                <span>Total Amount Payable</span>
                <span className="font-serif text-xl font-bold text-rust-600">₹{grandTotal}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-stone-500">
                <span>
                  Payment Option: <strong className="uppercase text-stone-800">{order.paymentMethod || 'Pay at Counter (Cash / UPI)'}</strong>
                </span>
                {order.paymentStatus === 'paid_verified' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-300">
                    ✓ Paid & Verified {order.transactionRef ? `(${order.transactionRef})` : ''}
                  </span>
                )}
              </div>
            </div>

            {/* Official Kitchen Status Notice */}
            <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300 flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest block">
                  Kitchen Dispatch Status
                </span>
                <strong className="text-amber-900 font-bold text-sm flex items-center gap-1.5">
                  <Clock size={16} className="text-amber-700 animate-pulse flex-shrink-0" />
                  <span>{order.status || 'Order Inquiry Received · Awaiting Kitchen Approval'}</span>
                </strong>
                <p className="text-[11px] text-amber-800/90">
                  Chef will prepare dishes piping hot for your arrival at <strong>{order.arrivalTime}</strong>.
                </p>
              </div>

              <div className="hidden sm:block text-center flex-shrink-0 border-2 border-amber-600 text-amber-800 px-3 py-1.5 rounded-xl uppercase font-serif font-bold text-[10px] tracking-wider rotate-[-2deg] select-none shadow-xs">
                <span>Maison Aurelia</span><br />
                <span className="text-[8px] tracking-normal font-sans">ORDER REGISTERED</span>
              </div>
            </div>

            {/* Terms & Footer Note */}
            <div className="text-[11px] text-stone-500 text-center space-y-0.5 pt-1 border-t border-stone-200">
              <p>
                Thank you for choosing <strong>Maison Aurelia</strong>. Every dish is slow-simmered on traditional embers.
              </p>
              <p>
                Please arrive at the scheduled time ({order.arrivalTime}). For queries, call <strong>+91 9101414193</strong>.
              </p>
            </div>

          </div>

          {/* Bottom Prominent Actions (No-Print) */}
          <div className="no-print space-y-2 pt-1">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 py-3 px-4 rounded-2xl bg-white hover:bg-cream-100 text-stone-800 font-bold text-xs border border-cream-300 shadow-sm flex items-center justify-center gap-2 transition cursor-pointer active:scale-95"
              >
                <Printer size={16} className="text-stone-600" />
                <span>Print Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onViewOrders) onViewOrders();
                }}
                className="flex-1 py-3 px-4 rounded-2xl bg-forest-900 hover:bg-forest-950 text-cream-50 font-bold text-xs shadow-md flex items-center justify-center gap-2 transition cursor-pointer active:scale-95"
              >
                <span>Track in My Orders</span>
                <ArrowRight size={16} className="text-rust-400" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-4 rounded-2xl bg-cream-200 hover:bg-cream-300 text-stone-800 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer border border-cream-300 active:scale-95"
            >
              <ArrowLeft size={16} />
              <span>← Return to Restaurant & Order Menu</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
