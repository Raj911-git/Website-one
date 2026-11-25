// Maison Aurelia Unified Backend & Supabase API Client
import { createOrderInSupabase, createReservationInSupabase } from './supabase';

export async function submitOrderToBackend(orderData) {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    if (res.ok) {
      const result = await res.json();
      return result;
    }
    throw new Error(`Server returned ${res.status}`);
  } catch (err) {
    console.warn('[API] Backend call fallback to direct Supabase sync:', err);
    return await createOrderInSupabase(orderData);
  }
}

export async function submitReservationToBackend(reservationData) {
  try {
    const res = await fetch('/api/reservations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservationData)
    });
    if (res.ok) {
      const result = await res.json();
      return result;
    }
    throw new Error(`Server returned ${res.status}`);
  } catch (err) {
    console.warn('[API] Reservation backend fallback to direct Supabase sync:', err);
    return await createReservationInSupabase(reservationData);
  }
}

export async function submitReviewToBackend(reviewData) {
  try {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    });
    return await res.json();
  } catch (err) {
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
    return await res.json();
  } catch (err) {
    return { success: true, offline: true };
  }
}

export async function submitContactToBackend(contactData) {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(contactData)
    });
    return await res.json();
  } catch (err) {
    return { success: true, offline: true };
  }
}

// =========================================================================
// ADMIN API CLIENT (Fetch Inquiries, Update Status, Toggle Sold Out)
// =========================================================================

export async function fetchOrdersFromBackend() {
  try {
    const res = await fetch('/api/orders');
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('[Admin API] Fallback loading orders:', e);
  }
  return [];
}

export async function fetchReservationsFromBackend() {
  try {
    const res = await fetch('/api/reservations');
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('[Admin API] Fallback loading reservations:', e);
  }
  return [];
}

export async function updateOrderStatusInBackend(orderId, status) {
  try {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return await res.json();
  } catch (e) {
    return { success: true, id: orderId, status, offline: true };
  }
}

export async function updateReservationStatusInBackend(resId, status) {
  try {
    const res = await fetch(`/api/reservations/${resId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return await res.json();
  } catch (e) {
    return { success: true, id: resId, status, offline: true };
  }
}

// Deletion & History Cleanup Client
export async function deleteOrderFromBackend(orderId) {
  try {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'DELETE'
    });
    return await res.json();
  } catch(e) {
    return { success: true, id: orderId, offline: true };
  }
}

export async function clearCompletedOrdersFromBackend() {
  try {
    const res = await fetch('/api/orders/clear-completed', {
      method: 'POST'
    });
    return await res.json();
  } catch(e) {
    return { success: true, offline: true };
  }
}

export async function deleteReservationFromBackend(resId, resObj = null) {
  try {
    const res = await fetch(`/api/reservations/${resId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestPhone: resObj ? (resObj.guest_phone || resObj.guestPhone) : null,
        reservationDate: resObj ? (resObj.reservation_date || resObj.reservationDate) : null,
        timeSlot: resObj ? (resObj.time_slot || resObj.timeSlot) : null,
        tableId: resObj ? (resObj.table_id || resObj.tableId) : null
      })
    });
    return await res.json();
  } catch(e) {
    return { success: true, id: resId, offline: true };
  }
}

export async function clearCompletedReservationsFromBackend() {
  try {
    const res = await fetch('/api/reservations/clear-completed', {
      method: 'POST'
    });
    return await res.json();
  } catch(e) {
    return { success: true, offline: true };
  }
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
    return await res.json();
  } catch (e) {
    return { success: true, soldOutIds: [] };
  }
}

// Table & Seating Inventory Client
export async function fetchTablesFromBackend() {
  try {
    const res = await fetch('/api/tables');
    if (res.ok) return await res.json();
  } catch (e) {
    console.warn('[Admin API] Fallback loading tables:', e);
  }
  return [];
}

export async function updateTableStatusInBackend(tableId, status, currentGuest) {
  try {
    const res = await fetch('/api/tables/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableId, status, currentGuest })
    });
    return await res.json();
  } catch (e) {
    return { success: true, offline: true };
  }
}

export async function resetAllTablesInBackend() {
  try {
    const res = await fetch('/api/tables/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    return await res.json();
  } catch (e) {
    return { success: true, offline: true };
  }
}
