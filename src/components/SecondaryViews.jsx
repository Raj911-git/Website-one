import React, { useState } from 'react';
import { 
  MapPin, 
  Plus, 
  CreditCard, 
  Bell, 
  Gift, 
  Settings, 
  Trash2, 
  Check, 
  Sparkles, 
  Copy, 
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export function AddressesView({ onShowToast }) {
  const [addresses, setAddresses] = useState([
    { id: 1, label: 'Grand Suite / Residence', address: 'Suite 402, 74 Royal Promenade, Central Luxury District', isDefault: true },
    { id: 2, label: 'Private Office / Embassy', address: 'Floor 18, Aurelia Financial Tower, Diplomatic Quarter', isDefault: false },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newLabel || !newAddress) return;
    setAddresses([...addresses, { id: Date.now(), label: newLabel, address: newAddress, isDefault: false }]);
    setNewLabel('');
    setNewAddress('');
    setShowAdd(false);
    onShowToast('New delivery/pickup address added!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-cream-200">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">Saved Addresses</h1>
          <p className="text-stone-500 text-sm mt-0.5">Manage your delivery and billing locations for Maison Aurelia orders.</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 rounded-xl bg-forest-800 text-cream-100 text-xs font-semibold hover:bg-forest-900 transition flex items-center gap-1.5"
        >
          <Plus size={15} /> <span>Add Address</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-cream-300 shadow-soft space-y-3">
          <h4 className="font-serif font-bold text-stone-900 text-sm">Add New Address</h4>
          <input
            type="text"
            required
            placeholder="Label (e.g. Guest House, Friends Home)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs text-stone-900"
          />
          <textarea
            required
            placeholder="Full address details with landmarks (e.g. Royal Promenade, Suite number)..."
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-cream-100 border border-cream-300 text-xs text-stone-900"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-rust-600 text-white rounded-xl text-xs font-semibold">Save Address</button>
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 bg-cream-200 text-stone-700 rounded-xl text-xs">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div key={addr.id} className="bg-white p-5 rounded-3xl border border-cream-200 shadow-soft space-y-2 relative">
            {addr.isDefault && (
              <span className="absolute top-4 right-4 bg-forest-100 text-forest-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                Primary
              </span>
            )}
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-rust-600" />
              <h4 className="font-serif font-bold text-stone-900 text-sm">{addr.label}</h4>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{addr.address}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaymentMethodsView({ onShowToast }) {
  const [methods] = useState([
    { id: 1, type: 'UPI Handle', title: 'Google Pay / PhonePe', detail: 'alex.morgan@okaxis', isDefault: true },
    { id: 2, type: 'Card', title: 'HDFC Bank Visa Signature', detail: '•••• •••• •••• 4289', isDefault: false },
    { id: 3, type: 'Offline', title: 'Pay at Concierge Desk', detail: 'Cash or Card upon reaching Maison Aurelia', isDefault: false },
  ]);

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-cream-200">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Payment Methods</h1>
        <p className="text-stone-500 text-sm mt-0.5">Your connected payment profiles for quick checkout.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {methods.map((m) => (
          <div key={m.id} className="bg-white p-5 rounded-3xl border border-cream-200 shadow-soft flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cream-100 text-forest-900 flex items-center justify-center font-bold">
                <CreditCard size={18} />
              </div>
              <div>
                <h4 className="font-serif font-bold text-stone-900 text-sm">{m.title}</h4>
                <p className="text-xs text-stone-500">{m.detail}</p>
              </div>
            </div>
            {m.isDefault && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Active
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotificationsView({ notifications, onClear }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-cream-200">
        <div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">Notifications</h1>
          <p className="text-stone-500 text-sm mt-0.5">Stay updated on seasonal menus, order status, and rewards.</p>
        </div>
        {notifications.length > 0 && (
          <button onClick={onClear} className="text-xs text-rust-600 font-semibold hover:underline">
            Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div key={n.id} className="bg-white p-4 rounded-2xl border border-cream-200 shadow-xs flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-forest-100 text-forest-800 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Bell size={15} />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-serif font-bold text-stone-900 text-sm">{n.title}</h4>
                <span className="text-[10px] text-stone-400">{n.time}</span>
              </div>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">{n.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RewardsView({ onApplyPromo, onShowToast }) {
  const coupons = [
    { code: 'AURELIA15', discount: '15% OFF', desc: 'Flat 15% Royal Privileges discount on orders above ₹400.', validUntil: 'Valid this week' },
    { code: 'WELCOME50', discount: '₹50 OFF', desc: 'Welcome bonus on your first online pre-order.', validUntil: 'Always valid' },
    { code: 'ROYALFEAST', discount: 'Free Kulfi Dessert', desc: 'Complimentary Saffron Pistachio Kulfi with any Biryani order.', validUntil: 'Weekend Special' }
  ];

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    onShowToast(`Coupon code ${code} copied to clipboard!`);
  };

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-cream-200">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Rewards & Offers</h1>
        <p className="text-stone-500 text-sm mt-0.5">Apply coupons during checkout to enjoy exquisite culinary savings.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.code} className="bg-white rounded-3xl p-5 border border-cream-200 shadow-card flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="inline-block px-3 py-1 rounded-full bg-rust-50 text-rust-700 text-xs font-bold border border-rust-200">
                {c.discount}
              </div>
              <h4 className="font-serif font-bold text-base text-stone-900">{c.code}</h4>
              <p className="text-xs text-stone-600 leading-relaxed">{c.desc}</p>
            </div>

            <div className="pt-2 border-t border-cream-100 flex items-center justify-between">
              <span className="text-[10px] text-stone-400">{c.validUntil}</span>
              <button
                onClick={() => handleCopy(c.code)}
                className="px-3 py-1 rounded-xl bg-forest-800 text-cream-100 text-xs font-semibold hover:bg-forest-900 transition flex items-center gap-1"
              >
                <Copy size={12} /> <span>Copy</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsView({ onShowToast }) {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [dietPref, setDietPref] = useState('All');

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="pb-2 border-b border-cream-200">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Account Settings</h1>
        <p className="text-stone-500 text-sm mt-0.5">Manage dietary preferences and notification alerts.</p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-cream-200 shadow-soft space-y-5">
        <h3 className="font-serif font-bold text-base text-stone-900">Dining Preferences</h3>
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-2">Default Dietary Filter</label>
          <div className="flex gap-2">
            {['All Cuisines', 'Pure Vegetarian', 'Non-Vegetarian'].map((pref) => (
              <button
                key={pref}
                onClick={() => { setDietPref(pref); onShowToast(`Dietary preference set to ${pref}`); }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  dietPref === pref ? 'bg-forest-900 text-white' : 'bg-cream-100 text-stone-700 hover:bg-cream-200'
                }`}
              >
                {pref}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-cream-200 space-y-3">
          <h3 className="font-serif font-bold text-base text-stone-900">Order Alerts & Reminders</h3>
          
          <label className="flex items-center justify-between p-3 rounded-xl bg-cream-50 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-stone-800 block">SMS Arrival Timing Reminders</span>
              <span className="text-[11px] text-stone-500">Receive SMS alert 10 mins before your scheduled arrival.</span>
            </div>
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={() => setSmsAlerts(!smsAlerts)}
              className="w-4 h-4 text-forest-800 rounded focus:ring-forest-800"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-cream-50 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-stone-800 block">Email Invoices & Receipts</span>
              <span className="text-[11px] text-stone-500">Automatically send paid invoice copy with detailed breakdown.</span>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={() => setEmailAlerts(!emailAlerts)}
              className="w-4 h-4 text-forest-800 rounded focus:ring-forest-800"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
