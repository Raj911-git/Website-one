// Automated Security Audit & Vulnerability Verification Test Script
// Tests OWASP Top 10 vulnerabilities against the running application to confirm or refute weaknesses.

import http from 'http';

const PORT = 5000;
const HOST = '127.0.0.1';

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, headers: res.headers, data: JSON.parse(body) });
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

const auditResults = {
  confirmedVulnerabilities: [],
  verifiedControls: [],
  potentialRisks: []
};

async function runSecurityAuditTests() {
  console.log('================================================================');
  console.log('🛡️ MAISON AURELIA COMPREHENSIVE SECURITY AUDIT TEST SUITE');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Broken Access Control on Sensitive Admin Endpoints (OWASP A01:2021)
    // -------------------------------------------------------------------------
    console.log('[Audit Test 1] Testing Function-Level Access Control on Admin APIs');
    
    // 1A. Orders List
    const ordersRes = await request({ host: HOST, port: PORT, path: '/api/orders', method: 'GET' });
    if (ordersRes.status === 200 && Array.isArray(ordersRes.data)) {
      console.log('  🚨 CONFIRMED VULN: GET /api/orders is unauthenticated! Dumps', ordersRes.data.length, 'customer orders');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-01',
        title: 'Unauthenticated Access to Full Order History & Customer PII',
        endpoint: 'GET /api/orders',
        severity: 'CRITICAL',
        status: ordersRes.status
      });
    } else {
      auditResults.verifiedControls.push('GET /api/orders properly restricted');
    }

    // 1B. Reservations List
    const resRes = await request({ host: HOST, port: PORT, path: '/api/reservations', method: 'GET' });
    if (resRes.status === 200 && Array.isArray(resRes.data)) {
      console.log('  🚨 CONFIRMED VULN: GET /api/reservations is unauthenticated! Dumps', resRes.data.length, 'guest bookings');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-02',
        title: 'Unauthenticated Access to Guest Reservations & Contact Details',
        endpoint: 'GET /api/reservations',
        severity: 'CRITICAL',
        status: resRes.status
      });
    } else {
      auditResults.verifiedControls.push('GET /api/reservations properly restricted');
    }

    // 1C. Financial Analytics
    const analyticsRes = await request({ host: HOST, port: PORT, path: '/api/analytics', method: 'GET' });
    if (analyticsRes.status === 200 && analyticsRes.data?.metrics?.lifetimeRevenue !== undefined) {
      console.log('  🚨 CONFIRMED VULN: GET /api/analytics is unauthenticated! Exposes business revenue: ₹' + analyticsRes.data.metrics.lifetimeRevenue);
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-03',
        title: 'Unauthenticated Disclosure of Financial & Revenue Analytics',
        endpoint: 'GET /api/analytics',
        severity: 'HIGH',
        status: analyticsRes.status
      });
    } else {
      auditResults.verifiedControls.push('GET /api/analytics properly restricted');
    }

    // 1D. Order Status Mutation
    const statusMutateRes = await request({
      host: HOST, port: PORT, path: '/api/orders/TEST-NONEXISTENT/status', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { status: 'Cancelled' });
    if (statusMutateRes.status === 200) {
      console.log('  🚨 CONFIRMED VULN: POST /api/orders/:id/status allows unauthenticated order status tampering');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-04',
        title: 'Unauthenticated Order Status Mutation',
        endpoint: 'POST /api/orders/:id/status',
        severity: 'HIGH',
        status: statusMutateRes.status
      });
    }

    // 1E. Order Deletion
    const deleteOrderRes = await request({
      host: HOST, port: PORT, path: '/api/orders/TEST-NONEXISTENT', method: 'DELETE'
    });
    if (deleteOrderRes.status === 200) {
      console.log('  🚨 CONFIRMED VULN: DELETE /api/orders/:id allows unauthenticated permanent data deletion');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-05',
        title: 'Unauthenticated Order Record Deletion',
        endpoint: 'DELETE /api/orders/:id',
        severity: 'CRITICAL',
        status: deleteOrderRes.status
      });
    }

    // 1F. Restaurant Configuration Overwrite
    const configRes = await request({
      host: HOST, port: PORT, path: '/api/restaurant/config', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { name: 'Maison Aurelia' });
    if (configRes.status === 200) {
      console.log('  🚨 CONFIRMED VULN: POST /api/restaurant/config allows unauthenticated configuration tampering');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-06',
        title: 'Unauthenticated Restaurant Profile & Tenant Configuration Mutation',
        endpoint: 'POST /api/restaurant/config',
        severity: 'CRITICAL',
        status: configRes.status
      });
    }

    // -------------------------------------------------------------------------
    // TEST 2: Payment Verification Logic Bypass (OWASP A04:2021)
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 2] Testing Payment Verification Cryptographic Safeguards');
    const fakePaymentVerify = await request({
      host: HOST, port: PORT, path: '/api/payments/verify', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      orderId: 'TEST-UNPAID-ORDER',
      paymentId: 'FAKE-PAYMENT-ID',
      transactionRef: 'FAKE-TXN-12345'
    });
    if (fakePaymentVerify.status === 200 && fakePaymentVerify.data?.verified === true) {
      console.log('  🚨 CONFIRMED VULN: POST /api/payments/verify marks order as paid without cryptographic signature or staff token');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-07',
        title: 'Unverified Client-Driven Payment Confirmation (Payment Bypass)',
        endpoint: 'POST /api/payments/verify',
        severity: 'CRITICAL',
        status: fakePaymentVerify.status
      });
    } else {
      auditResults.verifiedControls.push('Payment verification rejected unsigned request');
    }

    // -------------------------------------------------------------------------
    // TEST 3: Customer PII Enumeration (IDOR)
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 3] Testing Customer Profile IDOR & PII Enumeration');
    const customerProfileRes = await request({
      host: HOST, port: PORT, path: '/api/customer/profile?phone=+919101414193', method: 'GET'
    });
    if (customerProfileRes.status === 200 && customerProfileRes.data?.profile) {
      console.log('  🚨 CONFIRMED VULN: GET /api/customer/profile allows unauthenticated PII lookup by phone number');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-08',
        title: 'Unauthenticated Customer Profile & Address Exposure via Phone Enumeration',
        endpoint: 'GET /api/customer/profile',
        severity: 'HIGH',
        status: customerProfileRes.status
      });
    }

    // -------------------------------------------------------------------------
    // TEST 4: Missing Session Tokens & Stateless Client Authentication
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 4] Testing Staff Authentication & Session Token Issuance');
    const staffLoginRes = await request({
      host: HOST, port: PORT, path: '/api/staff/login', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { pin: '1419' });
    if (staffLoginRes.status === 200) {
      const hasToken = Boolean(staffLoginRes.data?.token || staffLoginRes.headers['set-cookie']);
      if (!hasToken) {
        console.log('  🚨 CONFIRMED VULN: POST /api/staff/login does NOT issue JWT or session cookie; relies solely on client state');
        auditResults.confirmedVulnerabilities.push({
          id: 'VULN-09',
          title: 'Missing Cryptographic Session Tokens / Client-Side State Trust',
          endpoint: 'POST /api/staff/login',
          severity: 'HIGH',
          status: 'No token issued'
        });
      } else {
        auditResults.verifiedControls.push('Staff login issues session token');
      }
    }

    // -------------------------------------------------------------------------
    // TEST 5: CORS Policy Configuration
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 5] Testing Cross-Origin Resource Sharing (CORS) Configuration');
    const corsRes = await request({
      host: HOST, port: PORT, path: '/api/health', method: 'GET',
      headers: { 'Origin': 'https://evil-attacker-website.com' }
    });
    const allowOrigin = corsRes.headers['access-control-allow-origin'];
    if (allowOrigin === '*' || allowOrigin === 'https://evil-attacker-website.com') {
      console.log('  ⚠️ CONFIRMED WEAKNESS: CORS permits wildcard (*) or arbitrary reflected origins:', allowOrigin);
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-10',
        title: 'Overly Permissive Wildcard Cross-Origin Resource Sharing (CORS)',
        endpoint: 'All API routes',
        severity: 'MEDIUM',
        status: allowOrigin
      });
    } else {
      auditResults.verifiedControls.push('CORS strictly restricted to trusted origins');
    }

    // -------------------------------------------------------------------------
    // TEST 6: Missing Security Headers
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 6] Testing HTTP Security Headers');
    const headers = corsRes.headers;
    const missingHeaders = [];
    if (!headers['content-security-policy']) missingHeaders.push('Content-Security-Policy');
    if (!headers['strict-transport-security']) missingHeaders.push('Strict-Transport-Security');
    
    if (missingHeaders.length > 0) {
      console.log('  ⚠️ CONFIRMED WEAKNESS: Missing defensive HTTP headers:', missingHeaders.join(', '));
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-11',
        title: 'Missing Modern HTTP Security Headers (' + missingHeaders.join(', ') + ')',
        endpoint: 'HTTP Response Headers',
        severity: 'LOW',
        status: 'Missing: ' + missingHeaders.join(', ')
      });
    } else {
      auditResults.verifiedControls.push('Modern HTTP security headers present');
    }

    // -------------------------------------------------------------------------
    // TEST 7: Brute Force & Rate Limiting Protection (Verified Control)
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 7] Testing Brute-Force Rate Limiting Safeguards');
    let rateLimitTriggered = false;
    for (let i = 0; i < 7; i++) {
      const attempt = await request({
        host: HOST, port: PORT, path: '/api/staff/login', method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { pin: '0000' });
      if (attempt.status === 429) {
        rateLimitTriggered = true;
        break;
      }
    }
    if (rateLimitTriggered) {
      console.log('  ✅ VERIFIED CONTROL: Rate limiter successfully triggers HTTP 429 on brute force attempts');
      auditResults.verifiedControls.push('Staff PIN brute force protection (HTTP 429 after 5 failed attempts)');
    } else {
      console.log('  🚨 CONFIRMED VULN: Rate limiter failed to throttle brute force attempts');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-12',
        title: 'Ineffective Brute Force Rate Limiting',
        endpoint: 'POST /api/staff/login',
        severity: 'HIGH',
        status: 'No 429 received'
      });
    }

    // -------------------------------------------------------------------------
    // TEST 8: Anti-Collision Double-Booking Safeguard (Verified Control)
    // -------------------------------------------------------------------------
    console.log('\n[Audit Test 8] Testing Table Double-Booking Prevention');
    const testTableId = 'T-AUDIT-SAFE-' + Date.now();
    const firstBooking = await request({
      host: HOST, port: PORT, path: '/api/reservations', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      guestName: 'Audit Diner A',
      guestPhone: '+91 88888 11111',
      reservationDate: '2026-12-31',
      timeSlot: '09:00 PM',
      tableId: testTableId
    });
    const secondBooking = await request({
      host: HOST, port: PORT, path: '/api/reservations', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      guestName: 'Audit Diner B',
      guestPhone: '+91 88888 22222',
      reservationDate: '2026-12-31',
      timeSlot: '09:00 PM',
      tableId: testTableId
    });
    if (firstBooking.status === 200 && secondBooking.status === 409 && secondBooking.data?.conflict === true) {
      console.log('  ✅ VERIFIED CONTROL: Anti-collision engine successfully intercepted double-booking (409 Conflict)');
      auditResults.verifiedControls.push('Anti-collision table double booking prevention (HTTP 409)');
    } else {
      console.log('  🚨 CONFIRMED VULN: Anti-collision engine failed to intercept conflicting reservation');
      auditResults.confirmedVulnerabilities.push({
        id: 'VULN-13',
        title: 'Table Double Booking Race Condition Failure',
        endpoint: 'POST /api/reservations',
        severity: 'HIGH',
        status: 'Conflict not blocked'
      });
    }

    // -------------------------------------------------------------------------
    // Summary
    // -------------------------------------------------------------------------
    console.log('\n================================================================');
    console.log('📊 AUDIT SUMMARY:');
    console.log('  Confirmed Vulnerabilities:', auditResults.confirmedVulnerabilities.length);
    console.log('  Verified Controls:', auditResults.verifiedControls.length);
    console.log('================================================================\n');

    return auditResults;
  } catch (err) {
    console.error('Audit test suite failed with unexpected error:', err);
    process.exit(1);
  }
}

runSecurityAuditTests();
