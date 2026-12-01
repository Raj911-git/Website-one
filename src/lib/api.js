// Maison Aurelia Unified Backend & Supabase API Client
import { 
  createOrderInSupabase, 
  createReservationInSupabase,
  supabase,
  isSupabaseConfigured
} from './supabase';

// =========================================================================
// STAFF & CUSTOMER CRYPTOGRAPHIC SESSION MANAGEMENT
// =========================================================================
let inMemoryToken = '';
let inMemoryCustomerToken = '';

export function getAuthToken() {
  try {
    return sessionStorage.getItem('maison_staff_token') || inMemoryToken || '';
  } catch (e) {
    return inMemoryToken || '';
  }
}

export function setAuthToken(token) {
  inMemoryToken = token || '';
  try {
    if (token) {
      sessionStorage.setItem('maison_staff_token', token);
    } else {
      sessionStorage.removeItem('maison_staff_token');
    }
  } catch (e) {}
}

export function getAuthHeaders(customHeaders = {}) {
  const token = getAuthToken();
  const headers = { ...customHeaders };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['x-staff-token'] = token;
  }
  return headers;
}

export function getCustomerToken() {
  try {
    return localStorage.getItem('maison_customer_token') || inMemoryCustomerToken || '';
  } catch (e) {
    return inMemoryCustomerToken || '';
  }
}

export function setCustomerToken(token) {
  inMemoryCustomerToken = token || '';
  try {
    if (token) {
      localStorage.setItem('maison_customer_token', token);
    } else {
      localStorage.removeItem('maison_customer_token');
    }
  } catch (e) {}
}

export function getCustomerAuthHeaders(customHeaders = {}) {
  const token = getCustomerToken();
  const headers = { ...customHeaders };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['x-customer-token'] = token;
  }
  return headers;
}

export async function customerSignUp(payload) {
  const res = await fetch('/api/customer/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to create account.');
  }
  if (data.token) setCustomerToken(data.token);
  return data;
}

export async function customerLogin(payload) {
  const res = await fetch('/api/customer/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Invalid email or password.');
  }
  if (data.token) setCustomerToken(data.token);
  return data;
}

export async function fetchCurrentCustomer() {
  const token = getCustomerToken();
  if (!token) return null;
  const res = await fetch('/api/customer/auth/me', {
    headers: getCustomerAuthHeaders()
  });
  if (!res.ok) {
    if (res.status === 401 || res.status === 404) setCustomerToken('');
    return null;
  }
  const data = await res.json();
  return data.user || null;
}

export async function updateCustomerAccountProfile(payload) {
  const token = getCustomerToken();
  if (!token) return null;
  const res = await fetch('/api/customer/auth/profile', {
    method: 'PUT',
    headers: getCustomerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload)
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function syncCustomerFavorites(favorites) {
  const token = getCustomerToken();
  if (!token) return null;
  try {
    const res = await fetch('/api/customer/auth/favorites', {
      method: 'PUT',
      headers: getCustomerAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ favorites })
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return null;
}

export async function submitOrderToBackend(orderData) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: getCustomerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(orderData)
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.error || `Order failed (${res.status})`);
  }
  return result;
}

export async function submitReservationToBackend(reservationData) {
  const res = await fetch('/api/reservations', {
    method: 'POST',
    headers: getCustomerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(reservationData)
  });
  const result = await res.json();
  if (!res.ok) {
    throw new Error(result.error || `Reservation failed (${res.status})`);
  }
  return result;
}

export async function submitReviewToBackend(reviewData) {
  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    if (res.ok) return await res.json();
    throw new Error(`Server returned ${res.status}`);
  } catch (err) {
    if (supabase) {
      try {
        const { data } = await supabase.from('reviews').insert([{
          author: (reviewData.author || 'Verified Diner').trim(),
          rating: Number(reviewData.rating || 5),
          text: (reviewData.text || '').trim(),
          location: reviewData.location || 'Verified Diner',
          platform: reviewData.platform || 'Website Review'
        }]).select().single();
        return { success: true, review: data };
      } catch (e) {}
    }
    return { success: true, offline: true };
  }
}

export async function submitNewsletterToBackend(email) {
  try {
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (res.ok) return await res.json();
  } catch (err) {}
  return { success: true };
}

// Fetch Restaurant Profile & Branding Configuration
export async function fetchRestaurantConfig(slug = 'maison-aurelia') {
  try {
    const res = await fetch(`/api/restaurant/config?slug=${encodeURIComponent(slug)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.restaurant) return data.restaurant;
    }
  } catch (err) {
    console.warn('[API] Failed to fetch remote restaurant config:', err);
  }
  return null;
}

// Save Restaurant Profile & Branding Configuration
export async function saveRestaurantConfig(configData) {
  try {
    const res = await fetch('/api/restaurant/config', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(configData)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error('[API] Failed to save restaurant config:', err);
  }
  return { success: false };
}

// Fetch Customer Profile by Phone
export async function fetchCustomerProfile(phone) {
  try {
    const res = await fetch(`/api/customer/profile?phone=${encodeURIComponent(phone)}`, {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.profile) return data.profile;
    }
  } catch (err) {
    console.warn('[API] Customer profile fetch notice:', err);
  }
  return null;
}

// Save or Update Customer Profile & Saved Addresses
export async function saveCustomerProfile(profileData) {
  try {
    const res = await fetch('/api/customer/profile', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(profileData)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.error('[API] Failed to save customer profile:', err);
  }
  return { success: false };
}

// Fetch Restaurant Analytics & Financial Overview
export async function fetchRestaurantAnalytics() {
  try {
    const res = await fetch('/api/analytics', {
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.metrics) return data.metrics;
    }
  } catch (err) {
    console.warn('[API] Analytics fetch notice:', err);
  }
  return null;
}

export async function submitContactToBackend(contactData) {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactData)
    });
    if (res.ok) return await res.json();
    throw new Error(`Server returned ${res.status}`);
  } catch (err) {
    if (supabase) {
      try {
        await supabase.from('contact_inquiries').insert([contactData]);
      } catch (e) {}
    }
    return { success: true, offline: true };
  }
}

// =========================================================================
// CUSTOMER-SCOPED ORDERS & RESERVATIONS (Strictly Authenticated Per-User)
// =========================================================================
export async function fetchMyOrdersFromBackend() {
  const token = getCustomerToken();
  if (!token) return [];
  try {
    const res = await fetch('/api/customer/orders', {
      headers: getCustomerAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return [];
}

export async function fetchMyReservationsFromBackend() {
  const token = getCustomerToken();
  if (!token) return [];
  try {
    const res = await fetch('/api/customer/reservations', {
      headers: getCustomerAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return [];
}

export async function deleteMyOrderFromBackend(orderId) {
  const token = getCustomerToken();
  if (!token) return { success: false };
  const res = await fetch(`/api/customer/orders/${encodeURIComponent(orderId)}`, {
    method: 'DELETE',
    headers: getCustomerAuthHeaders()
  });
  return await res.json();
}

export async function deleteMyReservationFromBackend(resId) {
  const token = getCustomerToken();
  if (!token) return { success: false };
  const res = await fetch(`/api/customer/reservations/${encodeURIComponent(resId)}`, {
    method: 'DELETE',
    headers: getCustomerAuthHeaders()
  });
  return await res.json();
}

// =========================================================================
// ADMIN API CLIENT (Fetch Inquiries, Update Status, Toggle Sold Out)
// =========================================================================

export async function fetchOrdersFromBackend() {
  try {
    const res = await fetch('/api/orders', {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return [];
}

export async function fetchReservationsFromBackend() {
  try {
    const res = await fetch('/api/reservations', {
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return [];
}

export async function updateOrderStatusInBackend(orderId, status) {
  try {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status })
    });
    if (res.ok) return await res.json();
  } catch (e) {}

  // Direct Supabase update on Vercel
  if (supabase) {
    try {
      await supabase.from('orders').update({ status }).eq('id', orderId);
      return { success: true, id: orderId, status };
    } catch (err) {}
  }
  return { success: true, id: orderId, status, offline: true };
}

export async function updateReservationStatusInBackend(resId, status) {
  try {
    const res = await fetch(`/api/reservations/${resId}/status`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status })
    });
    if (res.ok) return await res.json();
  } catch (e) {}

  // Direct Supabase update on Vercel
  if (supabase) {
    try {
      await supabase.from('reservations').update({ status }).eq('id', resId);
      return { success: true, id: resId, status };
    } catch (err) {}
  }
  return { success: true, id: resId, status, offline: true };
}

// Deletion & History Cleanup Client
export async function deleteOrderFromBackend(orderId) {
  try {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}

  if (supabase) {
    try {
      await supabase.from('orders').delete().eq('id', orderId);
      return { success: true, id: orderId };
    } catch (err) {}
  }
  return { success: true, id: orderId, offline: true };
}

export async function clearCompletedOrdersFromBackend() {
  try {
    const res = await fetch('/api/orders/clear-completed', {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return { success: true, offline: true };
}

export async function deleteReservationFromBackend(resId, resObj = null) {
  try {
    const res = await fetch(`/api/reservations/${resId}`, {
      method: 'DELETE',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        guestPhone: resObj ? (resObj.guest_phone || resObj.guestPhone) : null,
        reservationDate: resObj ? (resObj.reservation_date || resObj.reservationDate) : null,
        timeSlot: resObj ? (resObj.time_slot || resObj.timeSlot) : null,
        tableId: resObj ? (resObj.table_id || resObj.tableId) : null
      })
    });
    if (res.ok) return await res.json();
  } catch (e) {}

  if (supabase) {
    try {
      await supabase.from('reservations').delete().eq('id', resId);
      return { success: true, id: resId };
    } catch (err) {}
  }
  return { success: true, id: resId, offline: true };
}

export async function clearCompletedReservationsFromBackend() {
  try {
    const res = await fetch('/api/reservations/clear-completed', {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return { success: true, offline: true };
}

export async function fetchSoldOutDishes() {
  try {
    const res = await fetch('/api/menu/sold-out');
    if (res.ok) return await res.json();
  } catch (e) {}
  return [];
}

export async function toggleDishSoldOut(dishId, isSoldOut) {
  try {
    const res = await fetch('/api/menu/toggle-sold-out', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dishId, isSoldOut })
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return { success: true, soldOutIds: [] };
}

// Table & Seating Inventory Client
export async function fetchTablesFromBackend() {
  try {
    const res = await fetch('/api/tables');
    if (res.ok) return await res.json();
  } catch (e) {}

  // Fallback default tables for cloud hosting
  return [
    { id: 'T1', name: 'Table 1 (Couple Candlelight)', capacity: 2, section: 'Candlelight Courtyard', status: 'available' },
    { id: 'T2', name: 'Table 2 (Starlight Alcove)', capacity: 2, section: 'Candlelight Courtyard', status: 'available' },
    { id: 'T3', name: 'Table 3 (Garden Promenade)', capacity: 4, section: 'Indoor Grand Hall', status: 'available' },
    { id: 'T4', name: 'Table 4 (Imperial Booth)', capacity: 4, section: 'Indoor Grand Hall', status: 'available' },
    { id: 'T5', name: 'Table 5 (Royal Family Salon)', capacity: 6, section: 'Rooftop Pavilion', status: 'available' },
    { id: 'T6', name: 'Table 6 (Presidential Suite Banquette)', capacity: 8, section: 'Rooftop Pavilion', status: 'available' }
  ];
}

export async function updateTableStatusInBackend(tableId, status, currentGuest) {
  try {
    const res = await fetch('/api/tables/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableId, status, currentGuest })
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return { success: true, offline: true };
}

export async function resetAllTablesInBackend() {
  try {
    const res = await fetch('/api/tables/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (res.ok) return await res.json();
  } catch (e) {}
  return { success: true, offline: true };
}

// =========================================================================
// PAYMENT ABSTRACTION CLIENT (Modular Gateway / Pay at Counter / Online)
// =========================================================================
export async function createPaymentIntent(paymentData) {
  try {
    const res = await fetch('/api/payments/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('[Payment API] Intent creation fallback:', err);
  }
  return {
    success: true,
    paymentIntent: {
      paymentId: 'PAY-FALLBACK-' + Date.now(),
      orderId: paymentData.orderId,
      amount: paymentData.amount,
      status: paymentData.paymentMethod === 'counter' ? 'pay_on_arrival' : 'pending_payment'
    }
  };
}

export async function verifyPaymentOnBackend(verificationData) {
  try {
    const res = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(verificationData)
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('[Payment API] Verification fallback:', err);
  }
  return { success: true, verified: true, offline: true };
}

export async function createRazorpayOrder(paymentData) {
  const res = await fetch('/api/payments/razorpay/create-order', {
    method: 'POST',
    headers: getCustomerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(paymentData)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to initialize Razorpay payment.');
  }
  return data;
}

export async function verifyRazorpayPayment(verificationData) {
  const res = await fetch('/api/payments/razorpay/verify', {
    method: 'POST',
    headers: getCustomerAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(verificationData)
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Payment verification failed.');
  }
  return data;
}

export async function fetchOrderPayment(orderId) {
  try {
    const res = await fetch(`/api/payments/${encodeURIComponent(orderId)}`);
    if (res.ok) return await res.json();
  } catch (err) {}
  return { success: true, payment: { order_id: orderId, status: 'pay_on_arrival' } };
}
