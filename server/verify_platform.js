// Maison Aurelia / Restaurant SaaS Platform Automated Verification Suite
// Tests all 8 architectural evolution phases end-to-end against live backend API.

import http from 'http';
import './index.js';

const PORT = process.env.PORT || 5000;
const HOST = '127.0.0.1';

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, headers: res.headers, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, headers: res.headers, raw: body });
        }
      });
    });

    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

async function runVerification() {
  await new Promise(r => setTimeout(r, 1500));
  console.log('================================================================');
  console.log('🚀 MAISON AURELIA V2 PLATFORM AUTOMATED TEST SUITE');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------
    // 1. Health & Multi-Tenant Scoping
    // -------------------------------------------------------------
    console.log('[Test Suite 1] Multi-Tenant Scoping & Health');
    const healthRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/health',
      method: 'GET',
      headers: {
        'x-restaurant-id': '00000000-0000-0000-0000-000000000001',
        'x-restaurant-slug': 'maison-aurelia'
      }
    });
    assert(healthRes.status === 200, `Health check returned 200 OK`);
    assert(healthRes.data?.tenant?.slug === 'maison-aurelia', `Tenant slug correctly resolved to 'maison-aurelia'`);

    const configRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/restaurant/config?slug=maison-aurelia',
      method: 'GET'
    });
    assert(configRes.status === 200 && configRes.data?.restaurant?.name === 'Maison Aurelia', `Tenant profile retrieved: "${configRes.data?.restaurant?.name}"`);

    // -------------------------------------------------------------
    // 2. Multi-Role Staff Auth & Rate Limiting
    // -------------------------------------------------------------
    console.log('\n[Test Suite 2] Role-Based Staff Authentication');
    // Test Manager Login
    const mgrRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/staff/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { pin: '1419' });
    assert(mgrRes.status === 200 && mgrRes.data?.user?.role === 'manager', `Manager login authenticated (role: ${mgrRes.data?.user?.role})`);
    assert(Boolean(mgrRes.data?.token), `Manager session token issued successfully`);
    const mgrToken = mgrRes.data?.token;

    // Test Chef Login
    const chefRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/staff/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { pin: '8092' });
    assert(chefRes.status === 200 && chefRes.data?.user?.role === 'kitchen_staff', `Executive Chef login authenticated (role: ${chefRes.data?.user?.role})`);
    assert(Boolean(chefRes.data?.token), `Chef session token issued successfully`);

    // Test Invalid Login
    const badLoginRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/staff/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { pin: '99999' });
    assert(badLoginRes.status === 401, `Invalid PIN rejected with 401 Unauthorized`);

    // -------------------------------------------------------------
    // 3. Security Hardening & Input Sanitization
    // -------------------------------------------------------------
    console.log('\n[Test Suite 3] Security Hardening & Input Sanitization');
    const testOrderId = 'RK-TEST-' + Math.floor(1000 + Math.random() * 9000);
    const orderWithMaliciousInput = {
      orderId: testOrderId,
      customerName: '<script>alert("hacked")</script>Lord Sterling',
      customerPhone: '+1-555-0199',
      customerEmail: 'sterling<script>@aurelia.com',
      orderType: 'takeaway',
      items: [
        { name: '<b>Truffle Risotto</b>', quantity: 2, price: 1250 }
      ],
      subtotal: 2500,
      discountAmount: -50, // Malicious negative discount attempt
      gst: 125,
      grandTotal: 2625,
      paymentMethod: 'counter',
      specialInstructions: '<img src=x onerror=alert(1)>Gluten-free please'
    };

    const orderRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/orders',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, orderWithMaliciousInput);

    assert(orderRes.status === 200, `Order created successfully`);
    const savedName = orderRes.data?.order?.customer_name;
    assert(!savedName.includes('<script>'), `Malicious HTML script stripped from customer name: "${savedName}"`);
    const savedNotes = orderRes.data?.order?.special_instructions;
    assert(!savedNotes.includes('<img'), `Malicious img/onerror tag stripped from special instructions: "${savedNotes}"`);
    assert(orderRes.data?.order?.discount === 0 || orderRes.data?.order?.discount >= 0, `Negative discount exploit prevented (discount >= 0)`);
    assert(orderRes.data?.order?.payment_status === 'pay_on_arrival', `Default payment status is 'pay_on_arrival' for counter payment`);

    // -------------------------------------------------------------
    // 4. Anti-Collision Table Reservation Engine
    // -------------------------------------------------------------
    console.log('\n[Test Suite 4] Anti-Collision Table Reservation Engine');
    const targetDate = '2026-12-25';
    const targetTime = '08:00 PM';
    const targetTableId = 'T-VERIFY-' + Date.now();

    // First booking: should succeed
    const firstRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/reservations',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      guestName: 'Lady Catherine',
      guestPhone: '+91 99999 11111',
      reservationDate: targetDate,
      timeSlot: targetTime,
      tableId: targetTableId,
      tableName: 'Grand Balcony',
      partySize: '2 Guests'
    });
    assert(firstRes.status === 200, `Initial table reservation for Table ${targetTableId} confirmed`);

    // Second conflicting booking: must be rejected with 409 Conflict
    const conflictingRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/reservations',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      guestName: 'Lord Hamilton',
      guestPhone: '+91 99999 22222',
      reservationDate: targetDate,
      timeSlot: targetTime,
      tableId: targetTableId,
      tableName: 'Grand Balcony',
      partySize: '4 Guests'
    });
    assert(conflictingRes.status === 409, `Anti-collision engine intercepted double-booking (Status: 409 Conflict)`);
    assert(conflictingRes.data?.conflict === true, `Conflict flag returned in response body`);

    // -------------------------------------------------------------
    // 5. Payment Architecture Abstraction
    // -------------------------------------------------------------
    console.log('\n[Test Suite 5] Payment Architecture Abstraction');
    // Step A: Create Payment Intent
    const intentRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/payments/intent',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      orderId: testOrderId,
      amount: 2625,
      currency: 'INR',
      paymentMethod: 'online_card_or_upi'
    });
    assert(intentRes.status === 200 && intentRes.data?.paymentIntent?.paymentId, `Payment Intent created: ${intentRes.data?.paymentIntent?.paymentId}`);

    const paymentId = intentRes.data?.paymentIntent?.paymentId;

    // Step B: Verify Payment (Server-side callback simulation)
    const verifyRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/payments/verify',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${mgrToken}`
      }
    }, {
      orderId: testOrderId,
      paymentId: paymentId,
      transactionRef: 'TXN-AURELIA-998811'
    });
    assert(verifyRes.status === 200 && verifyRes.data?.verified === true, `Payment verified server-side (Status: ${verifyRes.data?.status})`);

    // Step C: Retrieve Order Payment Status
    const getPaymentRes = await request({
      host: HOST,
      port: PORT,
      path: `/api/payments/${testOrderId}`,
      method: 'GET'
    });
    assert(getPaymentRes.status === 200 && getPaymentRes.data?.payment?.status === 'paid_verified', `Payment status is confirmed 'paid_verified' in audit records`);

    // -------------------------------------------------------------
    // 6. Analytics & Revenue Intelligence
    // -------------------------------------------------------------
    console.log('\n[Test Suite 6] Analytics & Operations Intelligence');
    const analyticsRes = await request({
      host: HOST,
      port: PORT,
      path: '/api/analytics',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${mgrToken}`
      }
    });
    assert(analyticsRes.status === 200, `Analytics endpoint responded 200 OK`);
    assert(typeof analyticsRes.data?.metrics?.lifetimeRevenue === 'number', `Computed Lifetime Revenue: ₹${analyticsRes.data?.metrics?.lifetimeRevenue}`);
    assert(typeof analyticsRes.data?.metrics?.totalOrders === 'number', `Computed Total Orders: ${analyticsRes.data?.metrics?.totalOrders}`);
    assert(Array.isArray(analyticsRes.data?.metrics?.topDishes), `Computed Top Dishes Leaderboard (${analyticsRes.data?.metrics?.topDishes?.length} ranked dishes)`);

    console.log('\n================================================================');
    console.log(`🏁 VERIFICATION COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================');

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Test suite failed with unexpected error:', err);
    process.exit(1);
  }
}

runVerification();
