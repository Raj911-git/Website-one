/**
 * Default Master Restaurant Configuration (Maison Aurelia)
 * ─────────────────────────────────────────────────────────────────
 * Serves as the default configuration baseline.
 * When white-labeling or onboarding a new restaurant, provide a new configuration
 * without modifying any component source code.
 */
export const DEFAULT_RESTAURANT_CONFIG = {
  id: '00000000-0000-0000-0000-000000000001',
  slug: 'maison-aurelia',
  name: 'Maison Aurelia',
  subtitle: 'Grand Dining, Rooftop Lounge & Luxury Suites',
  tagline: 'Where Epicurean Mastery Meets Grand Hospitality',
  currency: '₹',
  contact: {
    phone: '+1 (800) 888-AURELIA',
    mobile: '+91 98200 12345',
    whatsapp: '+91 98200 12345',
    email: 'concierge@maisonaurelia.com',
    address: '74 Royal Promenade, Luxury Hotel District',
    city: 'Metropolis',
    mapsUrl: 'https://maps.google.com/?q=Maison+Aurelia'
  },
  operatingHours: {
    days: 'Monday – Sunday',
    hours: '10:00 AM – 10:30 PM',
    kitchenCloses: '10:00 PM',
    status: 'Dining Room Active · Champagne Courtyard & Starlight Pavilion Open'
  },
  branding: {
    monogram: 'A',
    paletteName: 'luxury-amber',
    theme: {
      bgMain: '#0F0904',
      bgCard: '#1E1206',
      accentPrimary: '#C05800',
      accentHover: '#9A4600',
      textPrimary: '#FDFBD4',
      textMuted: 'rgba(253, 251, 212, 0.75)',
      fontFamilyCinzel: '"Cinzel", serif',
      fontFamilySerif: '"Playfair Display", Georgia, serif'
    }
  },
  settings: {
    allowPreOrders: true,
    allowReservations: true,
    gstPercentage: 5,
    orderPrefix: 'MA-',
    reservationPrefix: 'RES-'
  }
};
