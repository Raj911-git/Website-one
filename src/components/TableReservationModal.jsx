import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Users, Sparkles, MapPin, CheckCircle2, ArrowLeft, Printer, AlertCircle, Phone } from 'lucide-react';
import confetti from 'canvas-confetti';
import { submitReservationToBackend, fetchTablesFromBackend } from '../lib/api';
import { autoFormatTime } from '../utils/timeFormat';

export default function TableReservationModal({
  isOpen,
  onClose,
  userProfile,
  onReservationSuccess,
  onViewReservations,
  isAuthenticatedCustomer = false,
  onOpenAuth
}) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('07:30 PM');
  const [guests, setGuests] = useState('2 Guests (Couple Table)');
  const [seatingArea, setSeatingArea] = useState('Indoor Fine Dining');
  const [occasion, setOccasion] = useState('Casual Dinner');
  const [contactName, setContactName] = useState(userProfile.name && userProfile.name !== 'Guest Diner' ? userProfile.name : '');
  const [contactPhone, setContactPhone] = useState(userProfile.phone || '');
  const [resError, setResError] = useState('');

  useEffect(() => {
    if (userProfile) {
      setContactName(userProfile.name && userProfile.name !== 'Guest Diner' ? userProfile.name : '');
      setContactPhone(userProfile.phone || '');
    }
  }, [userProfile]);
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCustomTime, setIsCustomTime] = useState(false);

  // Table inventory state
  const [tables, setTables] = useState([]);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [selectedTableName, setSelectedTableName] = useState('');

  // Fetch live table inventory on open
  useEffect(() => {
    if (isOpen) {
      fetchTablesFromBackend().then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setTables(data);
          const firstAvail = data.find(t => t.status === 'available');
          if (firstAvail) {
            setSelectedTableId(firstAvail.id);
            setSelectedTableName(firstAvail.name);
          }
        }
      });
    }
  }, [isOpen]);

  const availableTables = tables.filter(t => t.status === 'available');
  const isHouseFull = tables.length > 0 && availableTables.length === 0;

  // Close on ESC key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsSuccess(false);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Browser Back button / Mobile swipe back gesture
  useEffect(() => {
    if (!isOpen) return;
    window.history.pushState({ modal: 'table_reservation' }, '');
    const handlePopState = () => {
      handleClose();
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResError('');

    if (!isAuthenticatedCustomer) {
      setResError('Please sign in or create an account so your reservation is saved to your personal bookings.');
      if (onOpenAuth) onOpenAuth();
      return;
    }

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch(e) {}

    // Clean human-readable note without code brackets
    const noteParts = [];
    if (occasion && occasion !== 'Casual Dinner') {
      noteParts.push(`Occasion: ${occasion}`);
    }
    if (specialRequests.trim()) {
      noteParts.push(specialRequests.trim());
    }
    const cleanNotes = noteParts.length > 0 ? noteParts.join(' · ') : null;

    const reservationPayload = {
      guestName: contactName.trim(),
      guestPhone: contactPhone.trim(),
      reservationDate: date,
      timeSlot,
      partySize: guests,
      seatingArea,
      tableId: selectedTableId || null,
      tableName: selectedTableName || (selectedTableId ? `Table ${selectedTableId}` : null),
      occasion: occasion !== 'Casual Dinner' ? occasion : null,
      specialRequests: cleanNotes,
      status: 'Pending Approval'
    };

    try {
      const result = await submitReservationToBackend(reservationPayload);
      const recordedRes = (result && result.reservation) ? result.reservation : {
        ...reservationPayload,
        id: 'RES-' + Math.floor(1000 + Math.random() * 9000),
        status: 'Pending Approval'
      };

      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch(e) {}

      if (onReservationSuccess) {
        onReservationSuccess(recordedRes);
      }

      setIsSuccess(true);
    } catch (err) {
      setResError(err.message || 'Unable to submit reservation. Please try again.');
    }
  };

  return (
    <div 
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/75 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center animate-fade-in"
    >
      {/* Floating Side Back Button - Always visible on side */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        className="fixed top-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest-900/95 hover:bg-forest-800 text-cream-50 text-xs font-bold shadow-2xl border-2 border-rust-500/80 backdrop-blur-md transition-all cursor-pointer hover:scale-105 active:scale-95"
      >
        <ArrowLeft size={17} className="text-rust-400" />
        <span>← Back to Restaurant</span>
      </button>

      <div className="bg-cream-50 rounded-3xl w-full max-w-xl border border-cream-200 shadow-2xl overflow-hidden my-6 relative">
        
        {/* Header */}
        <div className="bg-forest-900 text-cream-100 p-6 relative">
          {/* Top Header Back Button with Arrow (Placed UP at top) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            className="absolute top-5 left-5 z-30 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold transition shadow-lg border border-forest-600 cursor-pointer active:scale-95"
          >
            <ArrowLeft size={16} className="text-rust-400" />
            <span>Back</span>
          </button>

          <button
            onClick={handleClose}
            aria-label="Close"
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-forest-800/80 hover:bg-forest-700 flex items-center justify-center text-cream-200 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-1.5 text-rust-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} />
            <span>Classy Dining Experience</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-cream-50 mt-1">
            {isSuccess ? 'Reservation Inquiry Sent' : 'Reserve Your Table'}
          </h2>
          <p className="text-cream-300 text-xs sm:text-sm mt-1">
            {isSuccess ? 'Your table booking inquiry has been forwarded to our manager for seating approval.' : 'Experience our aesthetic atmosphere, candlelit tables, and royal culinary treats.'}
          </p>
        </div>

        {/* Content */}
        {isSuccess ? (
          <div className="p-6 sm:p-8 space-y-5">
            {/* Print Stylesheet for Booking Voucher */}
            <style>{`
              @media print {
                body * { visibility: hidden !important; }
                #printable-booking-slip, #printable-booking-slip * { visibility: visible !important; }
                #printable-booking-slip {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 24px !important;
                  box-shadow: none !important;
                  border: 1px solid #ddd !important;
                  background: #fff !important;
                }
                .no-print-booking { display: none !important; }
              }
            `}</style>

            <div className="text-center space-y-2 no-print-booking">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
                <Clock size={36} className="animate-pulse" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-stone-900">
                Reservation Inquiry Submitted!
              </h3>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Your request has been sent to the Maître d' at Maison Aurelia. We will review table seating availability for <strong>{contactName}</strong> and confirm your reservation.
              </p>
            </div>

            {/* Reservation Invoice / Summary Card */}
            <div id="printable-booking-slip" className="bg-white rounded-2xl p-4 sm:p-6 border border-cream-300 space-y-3 shadow-xs">
              <div className="border-b border-stone-200 pb-3 text-center space-y-1">
                <h2 className="font-serif text-xl font-bold tracking-wider text-forest-950 uppercase">
                  MAISON AURELIA · TABLE RESERVATION VOUCHER
                </h2>
                <p className="text-[11px] text-stone-500">
                  74 Royal Promenade, Luxury Hotel District · Concierge Desk: +91 9101414193
                </p>
              </div>

              <div className="flex items-center justify-between border-b border-cream-200 pb-2.5">
                <span className="text-xs font-bold text-rust-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar size={14} />
                  <span>Official Booking Slip</span>
                </span>
                <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                  Awaiting Approval
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Guest Name</span>
                  <span className="font-bold text-stone-800">{contactName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Phone Number</span>
                  <span className="font-bold text-stone-800">{contactPhone}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Date & Time</span>
                  <span className="font-bold text-stone-800">{date} at {timeSlot}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Party Size</span>
                  <span className="font-bold text-stone-800">{guests}</span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Reserved Table</span>
                  <span className="font-bold text-emerald-700">{selectedTableName || (selectedTableId ? `Table ${selectedTableId}` : 'Assigned on Arrival')}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-stone-400 uppercase font-semibold block">Seating Area</span>
                  <span className="font-bold text-stone-800">{seatingArea}</span>
                </div>
                {occasion && occasion !== 'Casual Dinner' && (
                  <div className="col-span-2">
                    <span className="text-[10px] text-stone-400 uppercase font-semibold block">Special Occasion</span>
                    <span className="font-bold text-rust-700">{occasion}</span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-stone-500 pt-1 border-t border-cream-100 flex items-center gap-1.5">
                <MapPin size={12} className="text-rust-600 flex-shrink-0" />
                <span>Maison Aurelia · 74 Royal Promenade, Luxury Hotel District</span>
              </p>
            </div>

            {/* Action buttons with prominent Back and Track Booking buttons */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="py-3 px-4 rounded-xl border border-cream-300 bg-white hover:bg-cream-100 text-stone-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition flex-1 cursor-pointer"
                >
                  <Printer size={15} />
                  <span>Print Booking Slip</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    if (onViewReservations) onViewReservations();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-100 font-bold text-xs tracking-wide shadow-md flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <span>Track Status in My Bookings →</span>
                </button>
              </div>

              {/* Prominent Back to Restaurant Button */}
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-3 rounded-xl border-2 border-forest-800/40 bg-white hover:bg-cream-100 text-forest-900 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
              >
                <ArrowLeft size={16} />
                <span>← Back to Restaurant / Dining Menu</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            
            {/* Live House-Full Indicator Banner */}
            {isHouseFull && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1.5 animate-pulse">
                <div className="flex items-center gap-2 font-bold text-rose-800">
                  <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
                  <span>House Full: All Tables Currently Reserved for This Slot</span>
                </div>
                <p className="text-[11px] text-rose-700 leading-relaxed">
                  Our dining room is fully occupied at this time. Please pick another date or call our reservation hotline directly at <a href="tel:+919101414193" className="font-bold underline text-rose-900">+91 9101414193</a> for emergency VIP table seating.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Reservation Date
                </label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-2.5 text-stone-400" />
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Preferred Time Slot
                </label>
                <div className="space-y-1.5">
                  <div className="relative">
                    <Clock size={15} className="absolute left-3 top-2.5 text-stone-400" />
                    <select
                      value={isCustomTime ? 'custom' : timeSlot}
                      onChange={(e) => {
                        if (e.target.value === 'custom') {
                          setIsCustomTime(true);
                        } else {
                          setIsCustomTime(false);
                          setTimeSlot(e.target.value);
                        }
                      }}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
                    >
                      <option value="12:30 PM">12:30 PM (Lunch)</option>
                      <option value="01:30 PM">01:30 PM (Lunch)</option>
                      <option value="02:30 PM">02:30 PM (Lunch)</option>
                      <option value="07:00 PM">07:00 PM (Dinner)</option>
                      <option value="07:30 PM">07:30 PM (Dinner)</option>
                      <option value="08:00 PM">08:00 PM (Dinner)</option>
                      <option value="08:30 PM">08:30 PM (Dinner)</option>
                      <option value="09:00 PM">09:00 PM (Dinner)</option>
                      <option value="09:30 PM">09:30 PM (Dinner)</option>
                      <option value="custom">✍️ Type Custom Time (e.g. 830pm)...</option>
                    </select>
                  </div>

                  {isCustomTime && (
                    <div className="animate-fade-in">
                      <input
                        type="text"
                        value={timeSlot}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/(am|pm)$/i.test(val.trim())) {
                            setTimeSlot(autoFormatTime(val));
                          } else {
                            setTimeSlot(val);
                          }
                        }}
                        onBlur={(e) => {
                          if (e.target.value.trim()) {
                            setTimeSlot(autoFormatTime(e.target.value));
                          }
                        }}
                        placeholder="e.g. 830pm → 8:30 PM"
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-rust-300 text-xs text-stone-800 font-semibold focus:outline-none focus:ring-1 focus:ring-rust-500"
                      />
                      <span className="text-[10px] text-rust-700 block mt-0.5">
                        💡 Type "830pm" or "830" → auto specifies as 8:30 PM
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Party Size
                </label>
                <div className="relative">
                  <Users size={15} className="absolute left-3 top-2.5 text-stone-400" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
                  >
                    <option value="1 Guest (Solo Dining)">1 Guest (Solo Dining)</option>
                    <option value="2 Guests (Couple Table)">2 Guests (Couple Table)</option>
                    <option value="4 Guests (Family Table)">4 Guests (Family Table)</option>
                    <option value="6 Guests (Large Table)">6 Guests (Large Table)</option>
                    <option value="8+ Guests (Celebration / Banquet)">8+ Guests (Celebration / Banquet)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Seating Zone
                </label>
                <select
                  value={seatingArea}
                  onChange={(e) => setSeatingArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
                >
                  <option value="Indoor Fine Dining (AC)">Indoor Fine Dining (AC)</option>
                  <option value="Garden Courtyard (Alfresco)">Garden Courtyard (Alfresco)</option>
                  <option value="Private Heritage Booth">Private Heritage Booth</option>
                </select>
              </div>
            </div>

            {/* Table Number Selection with Live Availability */}
            <div className="bg-white p-3.5 rounded-2xl border border-cream-300 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-rust-500" />
                  <span>Choose Table Number (Live Seating)</span>
                </label>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  availableTables.length > 0 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                    : 'bg-rose-100 text-rose-800 border border-rose-200'
                }`}>
                  {availableTables.length} / {tables.length || 10} Tables Available
                </span>
              </div>

              <select
                value={selectedTableId}
                disabled={isHouseFull}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedTableId(id);
                  const tbl = tables.find(t => t.id === id);
                  setSelectedTableName(tbl ? tbl.name : '');
                }}
                className={`w-full px-3 py-2 rounded-xl bg-cream-50 border text-xs text-stone-800 font-medium focus:outline-none focus:ring-1 focus:ring-rust-500 ${
                  isHouseFull ? 'opacity-50 cursor-not-allowed border-rose-300' : 'border-cream-300'
                }`}
              >
                {tables.length > 0 ? (
                  tables.map(tbl => {
                    const isAvail = tbl.status === 'available';
                    return (
                      <option 
                        key={tbl.id} 
                        value={tbl.id} 
                        disabled={!isAvail}
                      >
                        {isAvail ? '🟢 Available: ' : '🔴 [Reserved] '}
                        {tbl.name} ({tbl.capacity} Seats · {tbl.zone})
                      </option>
                    );
                  })
                ) : (
                  <option value="T1">Table 1 (Couple Candlelight - 2 Guests)</option>
                )}
              </select>
              <p className="text-[10px] text-stone-500">
                🔒 Locked exclusively for you once confirmed. Prevents double-booking across guests.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Occasion & Special Requests (Optional)
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Birthday celebration, anniversary flowers, quiet corner..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-cream-300 text-xs text-stone-800"
              />
            </div>

            {!isAuthenticatedCustomer && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2">
                <span>Sign in or create a free account to save & track your table reservation.</span>
                {onOpenAuth && (
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="px-3 py-1 rounded-full bg-[#1F3D2B] text-[#E8DCC4] font-bold text-[11px] cursor-pointer"
                  >
                    Sign In / Join →
                  </button>
                )}
              </div>
            )}

            {resError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
                <AlertCircle size={14} className="text-rose-600 flex-shrink-0" />
                <span>{resError}</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-cream-300 bg-white text-xs font-semibold text-stone-700 hover:bg-cream-100"
              >
                Cancel
              </button>
              
              {isHouseFull ? (
                <a
                  href="tel:+919101414193"
                  className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold tracking-wide shadow-md transition flex items-center gap-1.5"
                >
                  <Phone size={14} />
                  <span>House Full · Call Hotline</span>
                </a>
              ) : (
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-rust-600 hover:bg-rust-700 text-white text-xs font-bold tracking-wide shadow-md transition"
                >
                  Send Reservation Inquiry
                </button>
              )}
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
