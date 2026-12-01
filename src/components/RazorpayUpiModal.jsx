import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  QrCode,
  Smartphone,
  CheckCircle2,
  XCircle,
  X,
  Lock,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { verifyRazorpayPayment } from '../lib/api';

/**
 * RazorpayUpiModal
 * Interactive Razorpay UPI Test Simulator used when no RAZORPAY_KEY_ID is configured yet.
 * Mirrors the exact Razorpay UPI QR + VPA verification flow against the real backend endpoints.
 */
export default function RazorpayUpiModal({
  isOpen,
  paymentSession,
  customerInfo,
  onSuccess,
  onCancel
}) {
  const [upiTab, setUpiTab] = useState('qr'); // 'qr' | 'vpa'
  const [vpaInput, setVpaInput] = useState('success@razorpay');
  const [selectedApp, setSelectedApp] = useState('GPay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setIsProcessing(false);
    }
  }, [isOpen]);

  if (!isOpen || !paymentSession) return null;

  const amountRupees = paymentSession.displayAmount || Math.round((paymentSession.amount || 0) / 100);

  const handleConfirmPayment = async (outcome = 'success') => {
    setIsProcessing(true);
    setErrorMsg('');

    try {
      const targetVpa = outcome === 'failed'
        ? 'failure@razorpay'
        : (upiTab === 'vpa' ? vpaInput.trim() || 'success@razorpay' : `${selectedApp.toLowerCase()}@razorpay`);

      // Small realistic UPI handoff delay for test preview
      await new Promise(r => setTimeout(r, 900));

      const verifyRes = await verifyRazorpayPayment({
        orderId: paymentSession.orderId,
        razorpay_order_id: paymentSession.razorpayOrderId,
        mode: 'sandbox',
        outcome,
        upiId: targetVpa
      });

      if (verifyRes?.verified) {
        onSuccess({
          orderId: paymentSession.orderId,
          transactionRef: verifyRes.transactionRef,
          razorpayOrderId: paymentSession.razorpayOrderId,
          upiVpa: targetVpa
        });
      }
    } catch (err) {
      setErrorMsg(err.message || 'UPI Payment declined. Please retry.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-stone-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in">
      <div className="bg-white text-stone-900 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-stone-200">
        {/* Razorpay-Style Branded Header */}
        <div className="bg-[#0B2D52] text-white p-5 relative">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            aria-label="Cancel payment"
            className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
          >
            <X size={15} />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#1F3D2B] border border-[#E8DCC4]/50 flex items-center justify-center font-serif font-bold text-lg text-[#E8DCC4]">
              A
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base tracking-wide">Maison Aurelia</h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-400 text-stone-950 font-extrabold uppercase">
                  Test Mode
                </span>
              </div>
              <p className="text-[11px] text-sky-200">
                Order #{paymentSession.orderId} · {customerInfo?.customerPhone}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/15 flex items-baseline justify-between">
            <span className="text-xs text-sky-200">Payable Total</span>
            <span className="text-2xl font-bold tracking-tight">₹{amountRupees}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
            <ShieldCheck size={15} className="text-amber-700 flex-shrink-0" />
            <span>
              <strong>Razorpay UPI Sandbox:</strong> No account or real money required. Test both payment success and failure right here.
            </span>
          </div>

          {/* Tabs: Scan QR vs Enter UPI ID */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-stone-100 border border-stone-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setUpiTab('qr')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                upiTab === 'qr' ? 'bg-white text-[#0B2D52] shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <QrCode size={14} />
              <span>UPI QR / Apps</span>
            </button>
            <button
              type="button"
              onClick={() => setUpiTab('vpa')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                upiTab === 'vpa' ? 'bg-white text-[#0B2D52] shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Smartphone size={14} />
              <span>Enter UPI ID</span>
            </button>
          </div>

          {upiTab === 'qr' ? (
            <div className="space-y-4">
              {/* Clean Vector Test QR Card */}
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-24 h-24 rounded-xl bg-white border border-stone-300 p-2 flex-shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 64 64" className="w-full h-full text-stone-900" aria-label="Sample Test UPI QR Code">
                    <rect x="4" y="4" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="10" y="10" width="6" height="6" fill="currentColor" />
                    <rect x="42" y="4" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="48" y="10" width="6" height="6" fill="currentColor" />
                    <rect x="4" y="42" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="10" y="48" width="6" height="6" fill="currentColor" />
                    <rect x="28" y="8" width="6" height="6" fill="currentColor" />
                    <rect x="28" y="20" width="8" height="8" fill="currentColor" />
                    <rect x="8" y="28" width="10" height="6" fill="currentColor" />
                    <rect x="24" y="34" width="10" height="6" fill="currentColor" />
                    <rect x="42" y="28" width="14" height="6" fill="currentColor" />
                    <rect x="30" y="46" width="12" height="10" fill="currentColor" />
                    <rect x="48" y="44" width="10" height="12" fill="currentColor" />
                  </svg>
                </div>
                <div className="text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    UPI Sandbox Ready
                  </span>
                  <p className="font-bold text-stone-900">Select UPI App to Simulate</p>
                  <p className="text-[11px] text-stone-500">
                    Merchant VPA: <span className="font-mono text-stone-700">{paymentSession.merchantVpa || 'maisonaurelia@razorpay'}</span>
                  </p>
                </div>
              </div>

              {/* Popular UPI Apps Selector */}
              <div className="grid grid-cols-4 gap-2 text-[11px] font-bold">
                {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className={`py-2.5 px-2 rounded-xl border transition cursor-pointer ${
                      selectedApp === app
                        ? 'border-[#0B2D52] bg-sky-50 text-[#0B2D52] shadow-xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {app}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Enter UPI ID / VPA
                </label>
                <input
                  type="text"
                  value={vpaInput}
                  onChange={(e) => setVpaInput(e.target.value)}
                  placeholder="success@razorpay"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-xs sm:text-sm font-mono text-stone-900 focus:outline-none focus:ring-1 focus:ring-[#0B2D52]"
                />
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setVpaInput('success@razorpay')}
                  className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold cursor-pointer hover:bg-emerald-100"
                >
                  Use success@razorpay
                </button>
                <button
                  type="button"
                  onClick={() => setVpaInput('failure@razorpay')}
                  className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 font-semibold cursor-pointer hover:bg-rose-100"
                >
                  Use failure@razorpay
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
              <XCircle size={15} className="text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => handleConfirmPayment('success')}
              className="w-full py-3.5 px-4 rounded-xl bg-[#0B2D52] hover:bg-[#08223F] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Verifying UPI Transaction...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  <span>
                    {upiTab === 'qr'
                      ? `Simulate ${selectedApp} Payment (₹${amountRupees})`
                      : `Pay ₹${amountRupees} via UPI`}
                  </span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handleConfirmPayment('failed')}
                className="py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100 text-rose-800 font-semibold text-xs transition cursor-pointer"
              >
                Test Failure
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={onCancel}
                className="py-2.5 px-3 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-700 font-semibold text-xs transition cursor-pointer"
              >
                Cancel / Pay Later
              </button>
            </div>
          </div>

          <p className="text-[10px] text-stone-400 flex items-center justify-center gap-1 pt-1">
            <Lock size={10} />
            <span>Secured · Ready for Razorpay Live Keys anytime</span>
          </p>
        </div>
      </div>
    </div>
  );
}
