import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { customerSignUp, customerLogin } from '../lib/api';

/**
 * AuthModal
 * Customer Sign Up & Sign In modal backed by Supabase Auth + Server HMAC Sessions.
 */
export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'signup',
  currentFavorites = []
}) {
  const [mode, setMode] = useState(initialMode); // 'signup' | 'login'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode || 'signup');
      setErrorMsg('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      let result;
      if (mode === 'signup') {
        result = await customerSignUp({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          favorites: currentFavorites
        });
      } else {
        result = await customerLogin({
          email: email.trim(),
          password
        });
      }

      if (result?.user && onAuthSuccess) {
        onAuthSuccess(result.user, mode);
      }
      setPassword('');
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/75 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in"
    >
      <div className="bg-[#FDFBF7] rounded-3xl w-full max-w-md border border-[#1F3D2B]/20 shadow-2xl overflow-hidden my-4">
        {/* Header */}
        <div className="bg-[#1F3D2B] text-[#E8DCC4] p-6 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#162D1F] hover:bg-[#E8DCC4] hover:text-[#1F3D2B] flex items-center justify-center transition cursor-pointer"
          >
            <X size={16} />
          </button>

          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#E8DCC4]/80">
            <Sparkles size={13} />
            <span>Maison Aurelia Guest Club</span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#F5EFE3] mt-1">
            {mode === 'signup' ? 'Create Your Guest Account' : 'Welcome Back, Guest'}
          </h2>
          <p className="text-xs text-[#E8DCC4]/75 mt-1">
            {mode === 'signup'
              ? 'Save your favorite dishes, earn 250 welcome points, and track bookings across devices.'
              : 'Sign in to access your saved dining favorites, past orders, and table reservations.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EAE2D0] border border-[#1F3D2B]/15 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setMode('signup'); setErrorMsg(''); }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#1F3D2B] text-[#E8DCC4] shadow-sm'
                  : 'text-[#1F3D2B]/70 hover:text-[#1F3D2B]'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); }}
              className={`py-2 rounded-lg transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#1F3D2B] text-[#E8DCC4] shadow-sm'
                  : 'text-[#1F3D2B]/70 hover:text-[#1F3D2B]'
              }`}
            >
              Sign In
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-3 text-stone-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Phone Number *</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-3 text-stone-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Email Address *</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-3 text-stone-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Password * <span className="text-[11px] font-normal text-stone-400">(Min 6 characters)</span>
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-3 text-stone-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream-100 border border-cream-300 text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#1F3D2B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
              <AlertCircle size={15} className="flex-shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'signup' && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-700 flex-shrink-0" />
              <span>Includes <strong>250 Imperial Loyalty Points</strong> & persistent favorites sync.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-[#1F3D2B] hover:bg-[#162D1F] disabled:opacity-60 text-[#E8DCC4] font-bold text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>
              {isLoading
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create Account & Continue'
                  : 'Sign In to Account'}
            </span>
            <ArrowRight size={14} />
          </button>
        </form>
      </div>
    </div>
  );
}
