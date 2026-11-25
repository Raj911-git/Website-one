import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dmqoqlujyeztaqchihht.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtcW9xbHVqeWV6dGFxY2hpaGh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzUwNDIsImV4cCI6MjExMTAxMTA0Mn0.fWwb9LLq_f0Oqowi2SsyzckECsTCX-9CrCvuLtQrtrg';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseAnonKey.startsWith('ey')
);

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Database Helper functions with clean human-readable formatting
export async function createOrderInSupabase(orderData) {
  if (!isSupabaseConfigured || !supabase) {
    console.log('[Supabase] Offline/Local mode: Saving order to local state.');
    return { data: orderData, error: null };
  }

  try {
    // Format items as a clean, human-readable text string without any JSON brackets or keys
    const itemsSummary = (orderData.items || []).map(item => {
      const name = (item.name || item.dish || 'Special Dish').trim();
      const qty = Number(item.quantity || item.qty || 1);
      const price = Number(item.price || 0);
      const total = price * qty;
      return `${qty}x ${name} (₹${total > 0 ? total : price})`;
    }).join(' · ');

    const { data, error } = await supabase
      .from('orders')
      .insert([
        {
          id: orderData.orderId,
          customer_name: (orderData.customerName || '').trim(),
          customer_phone: (orderData.customerPhone || '').trim(),
          customer_email: orderData.customerEmail ? orderData.customerEmail.trim() : null,
          order_type: orderData.orderType || 'takeaway',
          order_date: orderData.orderDate || 'Today',
          order_time: orderData.orderTime,
          arrival_time: orderData.arrivalTime,
          items: itemsSummary || 'No items listed',
          subtotal: Number(orderData.subtotal || 0),
          discount: Number(orderData.discountAmount || 0),
          gst: Number(orderData.gst || 0),
          grand_total: Number(orderData.grandTotal || 0),
          payment_method: orderData.paymentMethod || 'counter',
          special_instructions: orderData.specialInstructions ? orderData.specialInstructions.trim() : null,
          status: orderData.status || 'Preparing in Kitchen'
        }
      ])
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] Order insert notice:', error.message);
    } else {
      console.log('✅ [Supabase] Order successfully synced to remote database:', data?.id);
    }

    return { data, error };
  } catch (err) {
    console.error('[Supabase] Insert order failed:', err);
    return { data: null, error: err };
  }
}

export async function createReservationInSupabase(reservationData) {
  if (!isSupabaseConfigured || !supabase) {
    console.log('[Supabase] Offline/Local mode: Table reservation stored locally.');
    return { data: reservationData, error: null };
  }

  try {
    // Clean any brackets or trailing spaces from special requests
    let notes = reservationData.specialRequests || reservationData.special_requests || null;
    if (typeof notes === 'string') {
      notes = notes.replace(/\[Casual Dinner\]\s*/gi, '').trim() || null;
    }

    const { data, error } = await supabase
      .from('reservations')
      .insert([
        {
          guest_name: (reservationData.guestName || reservationData.name || '').trim(),
          guest_phone: (reservationData.guestPhone || reservationData.phone || '').trim(),
          reservation_date: reservationData.reservationDate || reservationData.date || new Date().toISOString().split('T')[0],
          time_slot: reservationData.timeSlot || reservationData.time_slot || '07:30 PM',
          party_size: reservationData.partySize || reservationData.guests || '2 Guests',
          seating_area: reservationData.seatingArea || reservationData.seating_area || 'Indoor Fine Dining',
          special_requests: notes
        }
      ])
      .select()
      .single();

    if (error) {
      console.warn('[Supabase] Reservation notice:', error.message);
    } else {
      console.log('✅ [Supabase] Reservation successfully synced to remote database for:', data?.guest_name);
    }

    return { data, error };
  } catch (err) {
    console.error('[Supabase] Insert reservation failed:', err);
    return { data: null, error: err };
  }
}
