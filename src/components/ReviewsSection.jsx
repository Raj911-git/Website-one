import React, { useState } from 'react';
import { REVIEWS, RESTAURANT_INFO } from '../data/reviews';
import { Star, CheckCircle, MessageSquare, ThumbsUp } from 'lucide-react';
import { submitReviewToBackend } from '../lib/api';

export default function ReviewsSection() {
  const [reviewsList, setReviewsList] = useState(REVIEWS);
  const [newAuthor, setNewAuthor] = useState('');
  const [newText, setNewText] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newText.trim()) return;

    const newRev = {
      id: Date.now(),
      author: newAuthor,
      location: 'Verified Diner',
      rating: newRating,
      date: 'Just now',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`,
      text: newText,
      verified: true,
      platform: 'Direct Review'
    };

    setReviewsList([newRev, ...reviewsList]);
    submitReviewToBackend(newRev);
    setNewAuthor('');
    setNewText('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Title & Overall Rating Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cream-200/90 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-rust-600 uppercase tracking-widest">
            Verified Guest Sentiment
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 mt-1">
            Ratings & Reviews
          </h2>
          <p className="text-stone-500 text-xs sm:text-sm mt-1 max-w-lg">
            What esteemed food critics, international travelers, and dining patrons say about our culinary artistry, cellar, and service.
          </p>
        </div>

        <div className="flex items-center gap-5 bg-cream-100 rounded-2xl p-4 sm:p-5 border border-cream-200 flex-shrink-0">
          <div className="text-center">
            <span className="font-serif text-4xl sm:text-5xl font-bold text-stone-900">
              {RESTAURANT_INFO.rating}
            </span>
            <div className="flex justify-center text-amber-500 my-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className="fill-amber-500" />
              ))}
            </div>
            <span className="text-[11px] text-stone-500">
              out of 5.0 stars
            </span>
          </div>

          <div className="h-12 w-px bg-cream-300" />

          <div className="text-xs text-stone-600 space-y-0.5">
            <p className="font-bold text-forest-900">Google & Justdial Verified</p>
            <p>{RESTAURANT_INFO.totalReviews}+ Happy Diners</p>
            <a 
              href={RESTAURANT_INFO.justdialLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-rust-600 hover:underline font-semibold block pt-0.5"
            >
              View on Justdial ↗
            </a>
          </div>
        </div>
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviewsList.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-3xl p-5 sm:p-6 border border-cream-200/90 shadow-soft hover:shadow-card transition flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.author}
                    className="w-11 h-11 rounded-full object-cover border border-cream-300"
                  />
                  <div>
                    <h4 className="font-serif font-bold text-stone-900 text-sm">
                      {rev.author}
                    </h4>
                    <span className="text-[11px] text-stone-400 block">
                      {rev.location} · {rev.date}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full text-amber-700 text-xs font-bold border border-amber-200">
                  <Star size={13} className="fill-amber-500 text-amber-500" />
                  <span>{rev.rating}.0</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                "{rev.text}"
              </p>
            </div>

            <div className="pt-3 border-t border-cream-100 flex items-center justify-between text-[11px] text-stone-400">
              <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle size={12} /> Verified Dining Experience
              </span>
              <span className="font-medium text-stone-500">{rev.platform}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Leave a review card */}
      <div className="bg-forest-900 text-cream-100 rounded-3xl p-6 sm:p-8 border border-forest-800 shadow-card">
        <div className="max-w-xl">
          <span className="text-rust-400 text-xs font-bold tracking-widest uppercase">
            Share Your Experience
          </span>
          <h3 className="font-serif text-2xl font-bold text-cream-50 mt-1">
            Dined with us recently?
          </h3>
          <p className="text-cream-300 text-xs sm:text-sm mt-1 mb-5">
            We value every guest's review. Help other foodies discover our slow-cooked delicacies.
          </p>

          {submitted ? (
            <div className="p-4 rounded-xl bg-forest-800 text-emerald-400 text-sm font-semibold flex items-center gap-2">
              <CheckCircle size={18} />
              <span>Thank you! Your review has been submitted and published.</span>
            </div>
          ) : (
            <form onSubmit={handleAddReview} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-forest-800/80 border border-forest-700 text-cream-100 placeholder-cream-400 text-xs focus:outline-none focus:ring-1 focus:ring-rust-500"
                />
                <select
                  value={newRating}
                  onChange={(e) => setNewRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-forest-800/80 border border-forest-700 text-cream-100 text-xs focus:outline-none focus:ring-1 focus:ring-rust-500"
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5 Stars - Exceptional)</option>
                  <option value={4}>⭐⭐⭐⭐ (4 Stars - Very Good)</option>
                  <option value={3}>⭐⭐⭐ (3 Stars - Good)</option>
                </select>
              </div>

              <textarea
                rows="3"
                required
                placeholder="Share your experience about the dishes, ambiance, or pickup timing..."
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-forest-800/80 border border-forest-700 text-cream-100 placeholder-cream-400 text-xs focus:outline-none focus:ring-1 focus:ring-rust-500"
              />

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-rust-600 hover:bg-rust-700 text-white font-semibold text-xs tracking-wide shadow-md transition"
              >
                Submit Review
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
