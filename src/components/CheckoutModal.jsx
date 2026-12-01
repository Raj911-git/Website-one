import React, { useState, useEffect } from 'react';
import { 
  X, 
  Clock, 
  Calendar, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  UtensilsCrossed, 
  ShoppingBag, 
  CreditCard, 
  Sparkles, 
  Tag, 
  AlertCircle,
  CheckCircle2,
  Car,
  ArrowLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { autoFormatTime } from '../utils/timeFormat';
import { createRazorpayOrder, verifyRazorpayPayment } from '../lib/api';
import RazorpayUpiModal from './RazorpayUpiModal';

function loadRazorpaySdk() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  userProfile,
  onOrderSuccess,
  isAuthenticatedCustomer = false,
  onOpenAuth
}) {
  // Close on ESC key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Browser Back button / Mobile swipe back gesture
  useEffect(() => {
    if (!isOpen) return;
    window.history.pushState({ modal: 'checkout' }, '');
    const handlePopState = () => {
      onClose();
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isOpen, onClose]);

  // Format helper for HH:MM AM/PM
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const now = new Date();
  const defaultOrderTime = formatTime(now);

  // Calculate default arrival 30 mins from now
  const thirtyMinsLater = new Date(now.getTime() + 30 * 60000);
  const defaultArrivalTime = formatTime(thirtyMinsLater);

  // Form State (never pre-filled with demo user data)
  const [customerName, setCustomerName] = useState(userProfile.name && userProfile.name !== 'Guest Diner' ? userProfile.name : '');
  const [customerPhone, setCustomerPhone] = useState(userProfile.phone || '');
  const [customerEmail, setCustomerEmail] = useState(userProfile.email || '');
  const [orderType, setOrderType] = useState('takeaway'); // 'takeaway' | 'dine-in' | 'delivery'
  
  // Specific requirements: Date, Ordered Time, and Customer Arrival Time at Restaurant
  const [orderDate, setOrderDate] = useState('Today'); // 'Today', 'Tomorrow', 'Custom'
  const [customDate, setCustomDate] = useState(new Date().toISOString().split('T')[0]);
  const [orderTime, setOrderTime] = useState(defaultOrderTime);
  const [arrivalTime, setArrivalTime] = useState(defaultArrivalTime);
  const [arrivalPreset, setArrivalPreset] = useState('30m');

  const [tableNumber, setTableNumber] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('counter'); // 'upi' | 'card' | 'counter'

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMessage, setCouponMessage] = useState(null);

  // Razorpay payment flow state
  const [isInitiatingPayment, setIsInitiatingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [pendingOrderData, setPendingOrderData] = useState(null);
  const [sandboxSession, setSandboxSession] = useState(null);

  // Sync checkout guest details when user signs in or logs out
  useEffect(() => {
    if (userProfile) {
      setCustomerName(userProfile.name && userProfile.name !== 'Guest Diner' ? userProfile.name : '');
      setCustomerPhone(userProfile.phone || '');
      setCustomerEmail(userProfile.email || '');
    }
  }, [userProfile]);

  if (!isOpen) return null;

  // Handle Preset Arrival Time calculation
  const handlePresetArrival = (minutes, presetKey) => {
    setArrivalPreset(presetKey);
    const targetDate = new Date(Date.now() + minutes * 60000);
    setArrivalTime(formatTime(targetDate));
  };

  // Subtotal and Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const discountedSubtotal = subtotal - discountAmount;
  const gst = Math.round(discountedSubtotal * 0.05); // 5% GST
  const grandTotal = discountedSubtotal + gst;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (code === 'AURELIA15') {
      setDiscountPercent(15);
      setCouponMessage({ type: 'success', text: '15% Royal Privileges discount applied successfully!' });
    } else if (code === 'WELCOME50') {
      setDiscountPercent(10);
      setCouponMessage({ type: 'success', text: 'Special Welcome 10% Discount applied!' });
    } else {
      setCouponMessage({ type: 'error', text: 'Invalid invitation code. Try "AURELIA15"' });
    }
  };

  const finalizeOrderWithConfetti = (finalOrderData) => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#143A2C', '#C85227', '#F59E0B', '#FFFFFF']
      });
    } catch (err) {}
    onOrderSuccess(finalOrderData);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPaymentError('');

    if (!isAuthenticatedCustomer) {
      setPaymentError('Please sign in or create an account so your order is saved to your personal history.');
      if (onOpenAuth) onOpenAuth();
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setPaymentError("Please provide your name and phone number so the kitchen can confirm your order.");
      return;
    }

    if (!arrivalTime.trim()) {
      setPaymentError("Please select the expected arrival time at Maison Aurelia.");
      return;
    }

    const orderData = {
      orderId: 'RK-' + Math.floor(1000 + Math.random() * 9000),
      items: [...cart],
      customerName,
      customerPhone,
      customerEmail,
      orderType,
      orderDate: orderDate === 'Today' ? 'Today (' + new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ')' : orderDate === 'Tomorrow' ? 'Tomorrow' : customDate,
      orderTime,
      arrivalTime,
      tableNumber: orderType === 'dine-in' ? (tableNumber || 'Table assigned upon arrival') : null,
      specialInstructions,
      paymentMethod,
      paymentStatus: paymentMethod === 'counter' ? 'pay_on_arrival' : 'pending_payment',
      subtotal,
      discountAmount,
      gst,
      grandTotal,
      placedAt: new Date().toISOString(),
      status: 'Pending Approval'
    };

    if (paymentMethod === 'counter') {
      finalizeOrderWithConfetti(orderData);
      return;
    }

    // Razorpay UPI / Card Flow
    setIsInitiatingPayment(true);
    try {
      const rzpSession = await createRazorpayOrder({
        orderId: orderData.orderId,
        amount: grandTotal,
        currency: 'INR',
        paymentMethod,
        customerName,
        customerEmail,
        customerPhone
      });

      if (rzpSession.mode === 'razorpay' && rzpSession.keyId) {
        const sdkLoaded = await loadRazorpaySdk();
        if (!sdkLoaded || !window.Razorpay) {
          throw new Error('Could not load Razorpay Checkout SDK. Please try again or pay on arrival.');
        }

        const rzp = new window.Razorpay({
          key: rzpSession.keyId,
          amount: rzpSession.amount,
          currency: rzpSession.currency || 'INR',
          name: 'Maison Aurelia',
          description: `Order #${orderData.orderId}`,
          order_id: rzpSession.razorpayOrderId,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone
          },
          theme: { color: '#1F3D2B' },
          handler: async (response) => {
            try {
              const verified = await verifyRazorpayPayment({
                orderId: orderData.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                mode: 'razorpay'
              });
              finalizeOrderWithConfetti({
                ...orderData,
                paymentStatus: 'paid_verified',
                transactionRef: verified.transactionRef
              });
            } catch (verifyErr) {
              setPaymentError(verifyErr.message || 'Payment verification failed.');
            }
          }
        });
        rzp.open();
      } else {
        // Built-in UPI Sandbox Test Mode (works immediately without Razorpay account)
        setPendingOrderData(orderData);
        setSandboxSession(rzpSession);
      }
    } catch (err) {
      setPaymentError(err.message || 'Could not start UPI payment. You can switch to Pay on Arrival.');
    } finally {
      setIsInitiatingPayment(false);
    }
  };

  return (
    <div 
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-sm p-2 sm:p-6 flex items-start sm:items-center justify-center animate-fade-in"
    >
      {/* Floating Side Back Button (Desktop only to avoid mobile overlap) */}
      <button
        type="button"
        onClick={onClose}
        className="hidden md:flex fixed top-6 left-6 z-50 items-center gap-2 px-4 py-2.5 rounded-full bg-forest-900/95 hover:bg-forest-800 text-cream-50 text-xs font-bold shadow-2xl border border-cream-200/40 backdrop-blur-md transition-all cursor-pointer hover:scale-105"
      >
        <ArrowLeft size={16} className="text-rust-400" />
        <span>← Back to Menu</span>
      </button>

      <div className="bg-cream-50 rounded-2xl sm:rounded-3xl w-full max-w-2xl border border-cream-200 shadow-2xl overflow-hidden my-2 sm:my-6 relative flex flex-col max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh]">
        
        {/* Header */}
        <div className="bg-forest-900 text-cream-100 p-4 sm:p-6 relative shrink-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-forest-800/90 hover:bg-forest-700 text-cream-100 text-xs font-bold transition shadow-md border border-forest-700 cursor-pointer"
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-forest-800/80 hover:bg-forest-700 flex items-center justify-center text-cream-200 hover:text-white transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex items-center gap-2 text-rust-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} />
            <span>Maison Aurelia Dining & Concierge</span>
          </div>

          <h2 className="font-serif text-xl sm:text-3xl font-bold text-cream-50 mt-1">
            Complete Your Order
          </h2>
          <p className="text-cream-300 text-xs sm:text-sm mt-1">
            Schedule your order placement and exact arrival time so your meal is cooked to perfection.
          </p>
        </div>

        {/* Order Form */}
        <form onSubmit={handlePlaceOrder} className="p-4 sm:p-6 space-y-5 sm:space-y-6 flex-1 min-h-0 overflow-y-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          
          {/* Order Type Selector */}
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
              Select Dining Mode
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setOrderType('takeaway')}
                className={`py-3 px-3 rounded-2xl border text-center transition flex flex-col items-center gap-1 ${
                  orderType === 'takeaway'
                    ? 'bg-forest-900 border-forest-900 text-cream-100 shadow-md font-semibold'
                    : 'bg-white border-cream-300 text-stone-700 hover:bg-cream-100'
                }`}
              >
                <ShoppingBag size={18} className={orderType === 'takeaway' ? 'text-rust-400' : 'text-stone-500'} />
                <span className="text-xs font-bold">Self-Pickup</span>
                <span className="text-[10px] opacity-80">Grab hot at counter</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderType('dine-in')}
                className={`py-3 px-3 rounded-2xl border text-center transition flex flex-col items-center gap-1 ${
                  orderType === 'dine-in'
                    ? 'bg-forest-900 border-forest-900 text-cream-100 shadow-md font-semibold'
                    : 'bg-white border-cream-300 text-stone-700 hover:bg-cream-100'
                }`}
              >
                <UtensilsCrossed size={18} className={orderType === 'dine-in' ? 'text-rust-400' : 'text-stone-500'} />
                <span className="text-xs font-bold">Dine-In</span>
                <span className="text-[10px] opacity-80">Reserved table service</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                className={`py-3 px-3 rounded-2xl border text-center transition flex flex-col items-center gap-1 ${
                  orderType === 'delivery'
                    ? 'bg-forest-900 border-forest-900 text-cream-100 shadow-md font-semibold'
                    : 'bg-white border-cream-300 text-stone-700 hover:bg-cream-100'
                }`}
              >
                <Car size={18} className={orderType === 'delivery' ? 'text-rust-400' : 'text-stone-500'} />
                <span className="text-xs font-bold">Delivery</span>
                <span className="text-[10px] opacity-80">City Center & Suites</span>
              </button>
            </div>
          </div>

          {/* CRITICAL FEATURE: Ordered Time & Customer Arrival Time */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-soft space-y-4">
            <div className="flex items-center gap-2 border-b border-cream-200 pb-2">
              <Clock size={18} className="text-rust-600" />
              <h3 className="font-serif font-bold text-stone-900 text-base">
                Order Timing & Scheduled Restaurant Arrival
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* 1. Time When Ordered */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1">
                  <span>1. Time When Ordered:</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={orderTime}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/(am|pm)$/i.test(val.trim())) {
                        setOrderTime(autoFormatTime(val));
                      } else {
                        setOrderTime(val);
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value.trim()) {
                        setOrderTime(autoFormatTime(e.target.value));
                      }
                    }}
                    className="w-full bg-cream-100 border border-cream-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-stone-800 font-semibold focus:outline-none focus:ring-1 focus:ring-forest-800"
                    placeholder="e.g. 830pm → 8:30 PM"
                  />
                  <span className="absolute right-3 top-2.5 text-[10px] bg-forest-800 text-cream-100 px-1.5 py-0.5 rounded font-medium">
                    Order Time
                  </span>
                </div>
                <p className="text-[10px] text-stone-400 mt-1">
                  Recorded order placement timestamp.
                </p>
              </div>

              {/* Date Selection */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1">
                  <span>Dining / Pickup Date:</span>
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {['Today', 'Tomorrow', 'Custom'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setOrderDate(d)}
                      className={`py-2 px-1 text-xs rounded-xl font-medium transition ${
                        orderDate === d 
                          ? 'bg-forest-900 text-white font-bold' 
                          : 'bg-cream-100 text-stone-700 hover:bg-cream-200'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                {orderDate === 'Custom' && (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="w-full mt-2 bg-cream-100 border border-cream-300 rounded-xl px-3 py-1 text-xs text-stone-800"
                  />
                )}
              </div>
            </div>

            {/* 2. Time When Customer Will Reach The Restaurant */}
            <div className="pt-2 border-t border-cream-200">
              <label className="block text-xs font-bold text-rust-700 uppercase tracking-wide mb-2 flex items-center justify-between">
                <span>2. Time When You Will Reach Maison Aurelia:</span>
                <span className="text-[11px] font-normal text-stone-500 normal-case">
                  Target: <strong className="text-forest-900">{arrivalTime}</strong>
                </span>
              </label>

              {/* Quick Arrival Presets */}
              <div className="grid grid-cols-4 gap-2 mb-3">
                {[
                  { label: 'In 15 Min', mins: 15, key: '15m' },
                  { label: 'In 30 Min', mins: 30, key: '30m' },
                  { label: 'In 45 Min', mins: 45, key: '45m' },
                  { label: 'In 1 Hour', mins: 60, key: '60m' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handlePresetArrival(item.mins, item.key)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                      arrivalPreset === item.key
                        ? 'bg-rust-600 text-white shadow-sm'
                        : 'bg-cream-100 text-stone-700 hover:bg-cream-200'
                    }`}
                  >
                    <Clock size={12} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Exact Time Input */}
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={arrivalTime}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/(am|pm)$/i.test(val.trim())) {
                          setArrivalTime(autoFormatTime(val));
                        } else {
                          setArrivalTime(val);
                        }
                        setArrivalPreset('custom');
                      }}
                      onBlur={(e) => {
                        if (e.target.value.trim()) {
                          setArrivalTime(autoFormatTime(e.target.value));
                        }
                      }}
                      placeholder="e.g. 830pm → 8:30 PM"
                      className="w-full bg-cream-100 border border-cream-300 rounded-xl px-3.5 py-2 text-sm text-stone-800 font-semibold focus:outline-none focus:ring-1 focus:ring-rust-500"
                    />
                  </div>
                  <div className="text-xs text-stone-500 bg-cream-200/80 px-3 py-2 rounded-xl flex items-center gap-1.5">
                    <MapPin size={13} className="text-rust-600" />
                    <span>Maison Aurelia Grand Dining</span>
                  </div>
                </div>
                <p className="text-[11px] text-rust-700 font-medium">
                  💡 Type time shortcut like <span className="font-mono bg-rust-100 text-rust-800 px-1 rounded font-bold">830pm</span> or <span className="font-mono bg-rust-100 text-rust-800 px-1 rounded font-bold">830</span> — auto specified as <strong>8:30 PM</strong>!
                </p>
              </div>

              {/* Helpful Kitchen Guarantee Note */}
              <div className="mt-2.5 p-2.5 rounded-xl bg-forest-50 border border-forest-200 text-forest-900 text-xs flex items-start gap-2">
                <CheckCircle2 size={16} className="text-forest-700 flex-shrink-0 mt-0.5" />
                <p className="leading-snug">
                  <strong>Piping Hot Guarantee:</strong> Our tandoor master and head chef time your cooking so the kebabs and curries are taken off the fire exactly when you reach the restaurant!
                </p>
              </div>
            </div>

          </div>

          {/* Customer Details Form */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-soft space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif font-bold text-stone-900 text-base">
                Guest Contact Information
              </h3>
              {!isAuthenticatedCustomer && onOpenAuth && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-[11px] font-bold text-[#1F3D2B] bg-[#E8DCC4]/60 hover:bg-[#E8DCC4] px-3 py-1 rounded-full transition cursor-pointer"
                >
                  Sign In / Create Account →
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-2.5 text-stone-400" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-1 focus:ring-forest-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Phone Number * (For order confirmation)
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3 top-2.5 text-stone-400" />
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-1 focus:ring-forest-800"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Email Address (For receipt & loyalty points)
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-2.5 text-stone-400" />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-1 focus:ring-forest-800"
                  />
                </div>
              </div>
            </div>

            {orderType === 'dine-in' && (
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Table Preference / Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Window booth, Garden section, or Table 4"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-1 focus:ring-forest-800"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Special Kitchen Instructions / Food Allergies (Optional)
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Medium spice, extra mint dip, celebrate birthday..."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-1 focus:ring-forest-800"
              />
            </div>
          </div>

          {/* Promo Code & Discounts */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-soft">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag size={16} className="absolute left-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Apply coupon code (Try AURELIA15)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs sm:text-sm uppercase tracking-wider font-semibold text-stone-800 focus:outline-none focus:ring-1 focus:ring-rust-500"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs tracking-wide transition"
              >
                Apply
              </button>
            </div>

            {couponMessage && (
              <p className={`text-xs mt-2 font-medium ${couponMessage.type === 'success' ? 'text-emerald-700' : 'text-red-600'}`}>
                {couponMessage.text}
              </p>
            )}
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-soft space-y-2">
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
              Payment Preference
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label 
                className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition ${
                  paymentMethod === 'counter' 
                    ? 'border-forest-800 bg-forest-50/70 text-forest-950 font-bold' 
                    : 'border-cream-300 bg-cream-100/50 text-stone-700'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'counter'}
                  onChange={() => setPaymentMethod('counter')}
                  className="text-forest-800 focus:ring-forest-800"
                />
                <span className="text-xs">Pay on Arrival</span>
              </label>

              <label 
                className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition ${
                  paymentMethod === 'upi' 
                    ? 'border-forest-800 bg-forest-50/70 text-forest-950 font-bold' 
                    : 'border-cream-300 bg-cream-100/50 text-stone-700'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  className="text-forest-800 focus:ring-forest-800"
                />
                <span className="text-xs">UPI / GPay / PhonePe</span>
              </label>

              <label 
                className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition ${
                  paymentMethod === 'card' 
                    ? 'border-forest-800 bg-forest-50/70 text-forest-950 font-bold' 
                    : 'border-cream-300 bg-cream-100/50 text-stone-700'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  className="text-forest-800 focus:ring-forest-800"
                />
                <span className="text-xs">Credit / Debit Card</span>
              </label>
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="bg-cream-100 rounded-2xl p-4 border border-cream-300 space-y-1.5 text-xs text-stone-700">
            <div className="flex justify-between">
              <span>Items Subtotal ({cart.length} types)</span>
              <span className="font-medium text-stone-900">₹{subtotal}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Special Promo Discount ({discountPercent}%)</span>
                <span>- ₹{discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span className="font-medium text-stone-900">₹{gst}</span>
            </div>
            <div className="flex justify-between">
              <span>Service & Dining Setup</span>
              <span className="font-bold text-emerald-700">COMPLIMENTARY</span>
            </div>
            <div className="flex justify-between text-base font-bold text-stone-900 pt-2 border-t border-cream-300">
              <span>Final Payable Amount</span>
              <span className="font-serif text-rust-600 text-xl font-bold">₹{grandTotal}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            {paymentError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                <AlertCircle size={14} className="text-rose-600 flex-shrink-0" />
                <span>{paymentError}</span>
              </div>
            )}
            <p className="text-[11px] text-stone-500 text-center">
              ℹ️ Your inquiry will be sent directly to the kitchen manager for approval before cooking begins.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-5 rounded-xl border border-cream-300 bg-white hover:bg-cream-100 text-stone-700 font-semibold text-xs transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isInitiatingPayment}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-rust-600 hover:bg-rust-700 disabled:opacity-60 active:scale-95 text-white font-bold text-sm tracking-wide shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isInitiatingPayment
                    ? 'Connecting Payment Gateway...'
                    : paymentMethod === 'upi'
                      ? `Pay ₹${grandTotal} via Razorpay UPI`
                      : paymentMethod === 'card'
                        ? `Pay ₹${grandTotal} via Card`
                        : `Send Order Inquiry (₹${grandTotal})`}
                </span>
                <Sparkles size={16} />
              </button>
            </div>
          </div>

        </form>

      </div>

      {/* Built-in Razorpay UPI Sandbox Modal (Auto-active when no live Razorpay keys are set) */}
      <RazorpayUpiModal
        isOpen={Boolean(sandboxSession)}
        paymentSession={sandboxSession}
        customerInfo={{ customerName, customerPhone, customerEmail }}
        onCancel={() => {
          setSandboxSession(null);
          setPendingOrderData(null);
        }}
        onSuccess={({ transactionRef, upiVpa }) => {
          const completedOrder = {
            ...pendingOrderData,
            paymentStatus: 'paid_verified',
            transactionRef,
            upiVpa,
            paymentProvider: 'razorpay_upi_sandbox'
          };
          setSandboxSession(null);
          setPendingOrderData(null);
          finalizeOrderWithConfetti(completedOrder);
        }}
      />
    </div>
  );
}
