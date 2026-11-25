import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose }) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-in max-w-sm">
      <div className={`rounded-2xl p-4 shadow-elevated flex items-center gap-3 border ${
        type === 'success'
          ? 'bg-forest-900 text-cream-100 border-forest-700'
          : 'bg-rust-700 text-white border-rust-600'
      }`}>
        {type === 'success' ? (
          <CheckCircle2 size={20} className="text-emerald-400 flex-shrink-0" />
        ) : (
          <AlertCircle size={20} className="text-cream-100 flex-shrink-0" />
        )}
        <div className="flex-1 text-xs sm:text-sm font-medium leading-snug">
          {message}
        </div>
        <button
          onClick={onClose}
          className="text-cream-300 hover:text-white p-1 rounded-lg"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
