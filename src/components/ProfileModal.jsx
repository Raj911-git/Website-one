import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, Award, Check } from 'lucide-react';

export default function ProfileModal({ isOpen, onClose, userProfile, onUpdateProfile }) {
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);
  const [address, setAddress] = useState(userProfile.address || 'Suite 402, 74 Royal Promenade');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(userProfile.name || '');
    setEmail(userProfile.email || '');
    setPhone(userProfile.phone || '');
    setAddress(userProfile.address || 'Suite 402, 74 Royal Promenade');
  }, [userProfile]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      name,
      email,
      phone,
      address
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-md border border-cream-200 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-forest-900 text-cream-100 p-5 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-forest-800 hover:bg-forest-700 flex items-center justify-center text-cream-200"
          >
            <X size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-cream-100 text-forest-900 flex items-center justify-center font-bold text-lg border-2 border-rust-500">
              {name.charAt(0)}
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-cream-50">{name}</h3>
              <p className="text-xs text-cream-300">{userProfile.tier} Member · {userProfile.points} pts</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name</label>
            <div className="relative">
              <User size={15} className="absolute left-3 top-2.5 text-stone-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-2.5 text-stone-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number</label>
            <div className="relative">
              <Phone size={15} className="absolute left-3 top-2.5 text-stone-400" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Default Address</label>
            <div className="relative">
              <MapPin size={15} className="absolute left-3 top-2.5 text-stone-400" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-cream-300 bg-white text-stone-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-cream-100 text-xs font-bold transition flex items-center gap-1.5"
            >
              {saved ? <><Check size={14} /> Saved!</> : 'Save Profile'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
