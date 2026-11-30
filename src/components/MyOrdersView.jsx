import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  ChefHat, 
  MapPin, 
  ArrowRight, 
  RotateCcw,
  Sparkles,
  Printer,
  Phone,
  AlertCircle,
  X,
  Users,
  Trash2
} from 'lucide-react';

// Safe item parser to handle both structured array and text summary formats
function parseOrderItems(rawItems) {
  if (Array.isArray(rawItems)) {
    return rawItems.map(item => ({
      id: item.id,
      name: item.name || item.dish || 'Special Dish',
      quantity: Number(item.quantity || item.qty || 1),
      price: Number(item.price || 0),
      total: item.total || (Number(item.price || 0) * Number(item.quantity || item.qty || 1)),
      image: item.image || 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=200&q=80'
    }));
  }
  if (typeof rawItems === 'string') {
    return rawItems.split('·').map((part, idx) => {
      const trimmed = part.trim();
      const match = trimmed.match(/^(\d+)x\s+(.+?)(?:\s+\(₹?(\d+)\))?$/);
      if (match) {
        const qty = Number(match[1]);
        const name = match[2].trim();
        const total = match[3] ? Number(match[3]) : 0;
        const price = qty > 0 ? Math.round(total / qty) : total;
        return {
          id: idx + 100,
          name,
          quantity: qty,
          price,
          total,
          image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=200&q=80'
        };
      }
      return {
        id: idx + 100,
        name: trimmed,
        quantity: 1,
        price: 0,
        total: 0,
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=200&q=80'
      };
    });
  }
  return [];
}

export default function MyOrdersView({
  orders = [],
  reservations = [],
  onExploreMenu,
  onReorder,
  onOpenReservation,
  onDeleteOrder,
  onDeleteReservation,
  initialSubTab = 'orders'
}) {
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab); // 'orders' | 'reservations'
  const [selectedVoucherRes, setSelectedVoucherRes] = useState(null);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-cream-200">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
            My Orders & Bookings
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Track live kitchen progress for food orders and seating status for table reservations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeSubTab === 'orders' ? (
            <button
              onClick={onExploreMenu}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-semibold text-xs tracking-wide shadow-sm transition cursor-pointer"
            >
              <span>Order More Dishes</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              onClick={onOpenReservation}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rust-600 hover:bg-rust-700 text-white font-semibold text-xs tracking-wide shadow-sm transition cursor-pointer"
            >
              <Calendar size={15} />
              <span>Book Another Table</span>
            </button>
          )}
        </div>
      </div>

      {/* Segment Switcher Tabs: Food Orders vs Table Bookings */}
      <div className="flex items-center gap-2 bg-cream-200/70 p-1.5 rounded-2xl max-w-md border border-cream-300">
        <button
          type="button"
          onClick={() => setActiveSubTab('orders')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'orders'
              ? 'bg-white text-forest-900 shadow-sm'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <ShoppingBag size={15} />
          <span>Food Orders</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
            activeSubTab === 'orders' ? 'bg-forest-900 text-cream-50' : 'bg-cream-300 text-stone-700'
          }`}>
            {orders.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('reservations')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'reservations'
              ? 'bg-white text-forest-900 shadow-sm'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Calendar size={15} />
          <span>Table Bookings</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
            activeSubTab === 'reservations' ? 'bg-rust-600 text-white' : 'bg-cream-300 text-stone-700'
          }`}>
            {reservations.length}
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: FOOD ORDERS LIST
         ========================================================================= */}
      {activeSubTab === 'orders' && (
        orders.length > 0 ? (
          <div className="space-y-5">
            {orders.map((order, idx) => (
              <div
                key={order.orderId || idx}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-200/90 shadow-card space-y-4 hover:border-forest-300 transition"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-forest-100 text-forest-900 flex items-center justify-center font-bold">
                      <ShoppingBag size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-stone-900 text-base">
                          Order #{order.orderId}
                        </span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-forest-900 text-cream-100 uppercase tracking-wider">
                          {order.orderType === 'dine-in' ? '🍽️ Dine-In' : '🥡 Takeaway'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Placed on {order.orderDate}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-stone-500 block">Total Amount</span>
                    <span className="font-serif text-xl font-bold text-rust-600">
                      ₹{order.grandTotal}
                    </span>
                  </div>
                </div>

                {/* TIMING BANNER: Ordered Time vs Scheduled Arrival Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-cream-100/80 rounded-2xl p-3.5 border border-cream-300/60">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white text-stone-700 flex items-center justify-center shadow-xs">
                      <Clock size={16} className="text-stone-500" />
                    </div>
                    <div>
                      <span className="text-[11px] text-stone-500 block">Time When Ordered:</span>
                      <span className="text-xs font-bold text-stone-900">{order.orderTime}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:border-l sm:border-cream-300/80 sm:pl-4">
                    <div className="w-8 h-8 rounded-xl bg-rust-100 text-rust-700 flex items-center justify-center shadow-xs">
                      <ChefHat size={16} />
                    </div>
                    <div>
                      <span className="text-[11px] text-rust-700 block font-semibold">Your Arrival Time at Maison Aurelia:</span>
                      <span className="text-xs font-bold text-rust-800 text-sm">{order.arrivalTime}</span>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-stone-700 block">Ordered Items:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {parseOrderItems(order.items).map((item, i) => (
                      <div key={i} className="flex items-center gap-2.5 p-2 rounded-xl bg-cream-50 border border-cream-200">
                        <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-white" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-stone-900 truncate">{item.name}</p>
                          <p className="text-[11px] text-stone-500">{item.quantity} × ₹{item.price}</p>
                        </div>
                        <span className="text-xs font-semibold text-stone-800">
                          ₹{item.total > 0 ? item.total : (item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status and Action */}
                <div className="pt-2 border-t border-cream-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  {(() => {
                    const s = (order.status || '').toLowerCase();
                    const isPending = s.includes('pending') || s.includes('inquiry');
                    const isDeclined = s.includes('decline') || s.includes('cancel') || s.includes('reject');
                    const isReady = s.includes('ready');
                    
                    const pillClass = isPending 
                      ? 'bg-amber-50 text-amber-800 border-amber-300' 
                      : isDeclined 
                        ? 'bg-rose-50 text-rose-800 border-rose-300' 
                        : isReady 
                          ? 'bg-purple-50 text-purple-800 border-purple-300' 
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300';
                    
                    const dotClass = isPending 
                      ? 'bg-amber-500 animate-pulse' 
                      : isDeclined 
                        ? 'bg-rose-500' 
                        : 'bg-emerald-500 animate-ping';

                    return (
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
                        <span className="font-semibold text-stone-800">Status:</span>
                        <span className={`px-2.5 py-1 rounded-lg font-bold border ${pillClass}`}>
                          {order.status || 'Pending Approval'}
                        </span>
                      </div>
                    );
                  })()}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onReorder(parseOrderItems(order.items))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-stone-800 font-semibold transition cursor-pointer"
                    >
                      <RotateCcw size={13} />
                      <span>Re-Order Items</span>
                    </button>
                    {onDeleteOrder && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Remove Order #${order.orderId} from your order history?`)) {
                            onDeleteOrder(order.orderId);
                          }
                        }}
                        title="Remove Order from History"
                        className="p-2 rounded-xl bg-white hover:bg-rose-50 text-stone-400 hover:text-rose-600 border border-cream-200 hover:border-rose-200 transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/80 rounded-3xl p-12 text-center border border-cream-300 max-w-lg mx-auto my-12 space-y-4">
            <div className="w-16 h-16 rounded-full bg-cream-200 flex items-center justify-center mx-auto text-stone-400">
              <ShoppingBag size={28} />
            </div>
            <h3 className="font-serif text-2xl font-bold text-stone-900">No Orders Placed Yet</h3>
            <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
              You haven't placed a food inquiry today. Browse our menu, pick your favorite dishes, and schedule your arrival time!
            </p>
            <button
              onClick={onExploreMenu}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-semibold text-xs tracking-wide shadow-md transition cursor-pointer"
            >
              <span>Explore Dining Menu</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )
      )}

      {/* =========================================================================
          TAB 2: TABLE RESERVATIONS LIST & LIVE STATUS TRACKING
         ========================================================================= */}
      {activeSubTab === 'reservations' && (
        reservations.length > 0 ? (
          <div className="space-y-5">
            {reservations.map((res, idx) => {
              const resId = res.id || `RES-${1000 + idx}`;
              const s = (res.status || '').toLowerCase();
              const isPending = s.includes('pending') || s.includes('inquiry') || s.includes('review');
              const isConfirmed = s.includes('confirm') || s.includes('approved') || s.includes('ready');
              const isDeclined = s.includes('decline') || s.includes('cancel') || s.includes('reject');
              const isSeated = s.includes('seated') || s.includes('complete');

              const statusBadgeBg = isPending
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : isConfirmed
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : isDeclined
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : 'bg-purple-100 text-purple-800 border-purple-300';

              const statusNote = isPending
                ? 'Manager is reviewing table availability. You will see confirmation shortly.'
                : isConfirmed
                  ? 'Your table is confirmed & reserved! Please arrive 10 minutes before your time slot.'
                  : isDeclined
                    ? 'All tables for this time slot are booked. Please pick another date or call our hotline.'
                    : 'You have been seated. Enjoy your culinary experience at Maison Aurelia!';

              return (
                <div
                  key={resId}
                  className={`bg-white rounded-3xl p-5 sm:p-6 border shadow-card space-y-4 transition ${
                    isPending 
                      ? 'border-amber-300' 
                      : isConfirmed 
                        ? 'border-emerald-300' 
                        : isDeclined 
                          ? 'border-rose-300' 
                          : 'border-cream-200'
                  }`}
                >
                  {/* Reservation Top Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold ${
                        isPending 
                          ? 'bg-amber-100 text-amber-800' 
                          : isConfirmed 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : isDeclined 
                              ? 'bg-rose-100 text-rose-800' 
                              : 'bg-purple-100 text-purple-800'
                      }`}>
                        <Calendar size={22} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-stone-900 text-base">
                            Reservation #{resId}
                          </span>
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${statusBadgeBg}`}>
                            {isPending && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />}
                            {isConfirmed && <CheckCircle2 size={13} className="text-emerald-600" />}
                            {isDeclined && <AlertCircle size={13} className="text-rose-600" />}
                            <span>{res.status || 'Pending Approval'}</span>
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Booked under <strong>{res.guest_name || res.guestName}</strong> ({res.guest_phone || res.guestPhone})
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-stone-400 uppercase font-semibold block">Reserved Table</span>
                      <span className="font-serif text-base font-bold text-forest-900">
                        {res.table_name || res.tableName || (res.table_id ? `Table ${res.table_id}` : 'Assigned on Arrival')}
                      </span>
                    </div>
                  </div>

                  {/* Status Banner / Explanation */}
                  <div className={`p-3 rounded-2xl border text-xs flex items-center gap-2.5 ${
                    isPending 
                      ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
                      : isConfirmed 
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' 
                        : isDeclined 
                          ? 'bg-rose-50/80 border-rose-200 text-rose-900' 
                          : 'bg-purple-50/80 border-purple-200 text-purple-900'
                  }`}>
                    {isPending && <Clock size={16} className="text-amber-600 flex-shrink-0 animate-pulse" />}
                    {isConfirmed && <CheckCircle2 size={16} className="text-emerald-600 flex-shrink-0" />}
                    {isDeclined && <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />}
                    {isSeated && <Sparkles size={16} className="text-purple-600 flex-shrink-0" />}
                    <p className="font-medium leading-relaxed">{statusNote}</p>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-cream-100/70 p-3.5 rounded-2xl border border-cream-300/60 text-xs">
                    <div>
                      <span className="text-[10px] text-stone-500 uppercase font-semibold block">Date</span>
                      <strong className="text-stone-900 text-xs sm:text-sm">
                        {res.reservation_date || res.reservationDate}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 uppercase font-semibold block">Time Slot</span>
                      <strong className="text-rust-700 text-xs sm:text-sm">
                        {res.time_slot || res.timeSlot}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 uppercase font-semibold block">Party Size</span>
                      <strong className="text-stone-900">
                        {res.party_size || res.partySize}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 uppercase font-semibold block">Seating Area</span>
                      <strong className="text-stone-900 truncate block">
                        {res.seating_area || res.seatingArea}
                      </strong>
                    </div>
                  </div>

                  {/* Notes / Special Requests */}
                  {(res.special_requests || res.specialRequests) && (
                    <div className="text-xs text-stone-600 bg-cream-50 p-2.5 rounded-xl border border-cream-200">
                      <strong>Special Note:</strong> {res.special_requests || res.specialRequests}
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="pt-2 border-t border-cream-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-1.5 text-stone-500">
                      <MapPin size={13} className="text-rust-600" />
                      <span>74 Royal Promenade, Luxury Hotel District</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href="tel:+919101414193"
                        className="px-3.5 py-1.5 rounded-xl border border-cream-300 bg-white hover:bg-cream-100 text-stone-700 font-semibold flex items-center gap-1.5 transition"
                      >
                        <Phone size={13} />
                        <span>Call Restaurant</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setSelectedVoucherRes(res)}
                        className="px-4 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                      >
                        <Printer size={13} />
                        <span>View / Print Voucher</span>
                      </button>

                      {onDeleteReservation && (
                        <button
                          type="button"
                          onClick={() => {
                            const isPending = (res.status || '').toLowerCase().includes('pending');
                            const confirmMsg = isPending 
                              ? `Cancel and remove table booking inquiry #${resId}?`
                              : `Remove reservation #${resId} from your history?`;
                            if (window.confirm(confirmMsg)) {
                              onDeleteReservation(res.id || resId, res);
                            }
                          }}
                          title="Cancel or Remove Booking"
                          className="p-1.5 rounded-xl bg-white hover:bg-rose-50 text-stone-400 hover:text-rose-600 border border-cream-300 hover:border-rose-200 transition cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white/80 rounded-3xl p-12 text-center border border-cream-300 max-w-lg mx-auto my-12 space-y-4">
            <div className="w-16 h-16 rounded-full bg-cream-200 flex items-center justify-center mx-auto text-stone-400">
              <Calendar size={28} />
            </div>
            <h3 className="font-serif text-2xl font-bold text-stone-900">No Table Bookings Yet</h3>
            <p className="text-xs sm:text-sm text-stone-500 max-w-sm mx-auto">
              Experience our aesthetic candlelit tables, garden courtyards, and royal private booths. Reserve your table online in seconds!
            </p>
            <button
              onClick={onOpenReservation}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-rust-600 hover:bg-rust-700 text-white font-semibold text-xs tracking-wide shadow-md transition cursor-pointer"
            >
              <Calendar size={15} />
              <span>Reserve a Classy Table</span>
            </button>
          </div>
        )
      )}

      {/* =========================================================================
          PRINTABLE RESERVATION VOUCHER MODAL
         ========================================================================= */}
      {selectedVoucherRes && (
        <div 
          onClick={() => setSelectedVoucherRes(null)}
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-cream-50 rounded-3xl w-full max-w-lg border border-cream-200 shadow-2xl overflow-hidden relative p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-rust-600" />
                <span className="font-serif font-bold text-forest-950 text-lg uppercase tracking-wide">
                  Official Dining Voucher
                </span>
              </div>
              <button
                onClick={() => setSelectedVoucherRes(null)}
                className="w-8 h-8 rounded-full bg-cream-200 hover:bg-cream-300 flex items-center justify-center text-stone-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div id="customer-printable-voucher" className="bg-white rounded-2xl p-5 border border-cream-300 space-y-3.5 shadow-xs">
              <div className="text-center border-b border-stone-200 pb-3 space-y-1">
                <h3 className="font-serif font-bold text-lg text-forest-950 tracking-wider">
                  MAISON AURELIA · TABLE RESERVATION
                </h3>
                <p className="text-[11px] text-stone-500">
                  74 Royal Promenade, Luxury Hotel District · Concierge: +91 9101414193
                </p>
              </div>

              <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                <span className="text-xs font-bold text-stone-800">
                  Voucher #{selectedVoucherRes.id || 'RES-CONFIRMED'}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {selectedVoucherRes.status || 'Confirmed'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Guest Name</span>
                  <span className="font-bold text-stone-800">{selectedVoucherRes.guest_name || selectedVoucherRes.guestName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Phone</span>
                  <span className="font-bold text-stone-800">{selectedVoucherRes.guest_phone || selectedVoucherRes.guestPhone}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Date & Time</span>
                  <span className="font-bold text-stone-800">
                    {selectedVoucherRes.reservation_date || selectedVoucherRes.reservationDate} at {selectedVoucherRes.time_slot || selectedVoucherRes.timeSlot}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Party Size</span>
                  <span className="font-bold text-stone-800">{selectedVoucherRes.party_size || selectedVoucherRes.partySize}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Table Reserved</span>
                  <span className="font-bold text-emerald-700">
                    {selectedVoucherRes.table_name || selectedVoucherRes.tableName || (selectedVoucherRes.table_id ? `Table ${selectedVoucherRes.table_id}` : 'Assigned on Arrival')}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Seating Zone</span>
                  <span className="font-bold text-stone-800">{selectedVoucherRes.seating_area || selectedVoucherRes.seatingArea}</span>
                </div>
              </div>

              <p className="text-[11px] text-stone-500 pt-2 border-t border-cream-100 flex items-center gap-1.5">
                <MapPin size={12} className="text-rust-600 flex-shrink-0" />
                <span>Please present this slip at reception on your arrival. Table is held for 15 mins.</span>
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl border border-cream-300 bg-white hover:bg-cream-100 text-stone-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Printer size={15} />
                <span>Print Slip</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedVoucherRes(null)}
                className="flex-1 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-bold text-xs transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
