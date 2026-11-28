import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, Clock, ShieldCheck, Tag } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateCartQty,
  onClearCart,
  onProceedToCheckout
}) {
  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gst = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + gst;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity animate-fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md h-[100dvh] max-h-[100dvh] bg-cream-50 text-stone-900 shadow-2xl flex flex-col justify-between border-l border-cream-200 overflow-hidden">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-cream-200 bg-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-forest-800 text-cream-100 flex items-center justify-center">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-stone-900">Your Dining Cart</h2>
                <p className="text-xs text-stone-500">
                  {cart.reduce((total, i) => total + i.quantity, 0)} items in your order
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-cream-200 flex items-center justify-center text-stone-500 hover:text-stone-800 transition"
              aria-label="Close cart"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cart.length > 0 ? (
              <>
                <div className="flex items-center justify-between text-xs text-stone-500 pb-1">
                  <span>Selected Dishes</span>
                  <button
                    onClick={onClearCart}
                    className="text-rust-600 hover:underline flex items-center gap-1 font-medium"
                  >
                    <Trash2 size={12} /> Clear all
                  </button>
                </div>

                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl p-2.5 sm:p-3 border border-cream-200/90 shadow-xs flex items-center gap-2 sm:gap-3"
                    >
                      {/* Thumbnail */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover bg-cream-100 flex-shrink-0"
                      />

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif font-bold text-xs sm:text-sm text-stone-900 truncate">
                          {item.name}
                        </h4>
                        <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 text-xs text-stone-500">
                          <span className="font-semibold text-rust-600">₹{item.price}</span>
                          <span>·</span>
                          <span className="flex items-center gap-1 text-[11px] truncate">
                            <Clock size={11} /> {item.prepTime}
                          </span>
                        </div>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-1 sm:gap-1.5 bg-cream-100 rounded-xl p-1 shrink-0">
                        <button
                          onClick={() => onUpdateCartQty(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-cream-200 flex items-center justify-center text-stone-800 shadow-xs"
                          aria-label="Reduce"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-bold px-1.5 min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateCartQty(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-lg bg-white hover:bg-cream-200 flex items-center justify-center text-stone-800 shadow-xs"
                          aria-label="Increase"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Item Total */}
                      <div className="text-right pl-1 shrink-0">
                        <span className="text-sm font-bold text-stone-900">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pre-order notification banner */}
                <div className="p-3.5 rounded-2xl bg-forest-900 text-cream-100 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-rust-400">
                    <Clock size={14} />
                    <span>Timed Arrival Scheduling</span>
                  </div>
                  <p className="text-cream-300 leading-relaxed text-[11px]">
                    In the next step, you can select your exact arrival time at Maison Aurelia so your food is cooked and served hot without waiting.
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-cream-200 flex items-center justify-center mx-auto text-stone-400">
                  <ShoppingBag size={28} />
                </div>
                <h3 className="font-serif text-lg font-bold text-stone-800">Your cart is empty</h3>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Browse through our chef's signature dishes, curries, and pizzas to start your order.
                </p>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-forest-800 text-cream-100 text-xs font-semibold hover:bg-forest-900 transition"
                >
                  Browse Menu Now
                </button>
              </div>
            )}
          </div>

          {/* Footer & Checkout Button */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-white border-t border-cream-200 space-y-3 shrink-0">
              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-stone-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span className="font-medium text-stone-900">₹{gst}</span>
                </div>
                <div className="flex justify-between">
                  <span>Restaurant Packaging & Dining Service</span>
                  <span className="font-medium text-emerald-700">FREE</span>
                </div>
                <div className="flex justify-between text-base font-bold text-stone-900 pt-2 border-t border-cream-200">
                  <span>Total Amount</span>
                  <span className="font-serif text-rust-600 text-lg">₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full py-3.5 px-6 rounded-2xl bg-rust-600 hover:bg-rust-700 active:scale-95 text-white font-semibold text-sm tracking-wide shadow-md flex items-center justify-center gap-2 transition"
              >
                <span>Select Arrival Time & Checkout</span>
                <ArrowRight size={18} />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
