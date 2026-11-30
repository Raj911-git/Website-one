// Post-Remediation Security Test Suite Runner
import http from 'http';

// Initialize server/index.js in-process
import './index.js';

const PORT = process.env.PORT || 5005;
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
  fixedVulnerabilities: [],
  remainingVulnerabilities: [],
  verifiedControls: []
};

async function runSecurityAuditVerification() {
  await new Promise(r => setTimeout(r, 1500));
  console.log('\n================================================================');
  console.log('🛡️ MAISON AURELIA POST-REMEDIATION SECURITY VERIFICATION SUITE');
  console.log('================================================================\n');

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Unauthenticated Access Control on Admin Endpoints (Must be 401)
    // -------------------------------------------------------------------------
    console.log('[Verification Test 1] Testing Unauthenticated Blocking on Admin APIs');

    // 1A. Orders List without token
    const ordersRes = await request({ host: HOST, port: PORT, path: '/api/orders', method: 'GET' });
    if (ordersRes.status === 401) {
      console.log('  ✅ FIXED (VULN-01): GET /api/orders blocked for unauthenticated callers (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-01: Orders list blocked for unauthenticated callers');
    } else {
      console.log('  🚨 STILL VULNERABLE: GET /api/orders returned HTTP', ordersRes.status);
      auditResults.remainingVulnerabilities.push('VULN-01: Orders unauthenticated access');
    }

    // 1B. Reservations List without token
    const resRes = await request({ host: HOST, port: PORT, path: '/api/reservations', method: 'GET' });
    if (resRes.status === 401) {
      console.log('  ✅ FIXED (VULN-02): GET /api/reservations blocked for unauthenticated callers (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-02: Reservations list blocked for unauthenticated callers');
    } else {
      console.log('  🚨 STILL VULNERABLE: GET /api/reservations returned HTTP', resRes.status);
      auditResults.remainingVulnerabilities.push('VULN-02: Reservations unauthenticated access');
    }

    // 1C. Financial Analytics without token
    const analyticsRes = await request({ host: HOST, port: PORT, path: '/api/analytics', method: 'GET' });
    if (analyticsRes.status === 401) {
      console.log('  ✅ FIXED (VULN-03): GET /api/analytics blocked for unauthenticated callers (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-03: Analytics blocked for unauthenticated callers');
    } else {
      console.log('  🚨 STILL VULNERABLE: GET /api/analytics returned HTTP', analyticsRes.status);
      auditResults.remainingVulnerabilities.push('VULN-03: Analytics disclosure');
    }

    // 1D. Order Status Mutation without token
    const statusMutateRes = await request({
      host: HOST, port: PORT, path: '/api/orders/TEST-STATUS/status', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { status: 'Cancelled' });
    if (statusMutateRes.status === 401) {
      console.log('  ✅ FIXED (VULN-04): POST /api/orders/:id/status blocked for unauthenticated callers (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-04: Order status mutation blocked without token');
    } else {
      console.log('  🚨 STILL VULNERABLE: POST /api/orders/:id/status returned HTTP', statusMutateRes.status);
      auditResults.remainingVulnerabilities.push('VULN-04: Order status mutation');
    }

    // 1E. Order Deletion without token
    const deleteOrderRes = await request({
      host: HOST, port: PORT, path: '/api/orders/TEST-DELETE', method: 'DELETE'
    });
    if (deleteOrderRes.status === 401) {
      console.log('  ✅ FIXED (VULN-05): DELETE /api/orders/:id blocked for unauthenticated callers (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-05: Order deletion blocked without token');
    } else {
      console.log('  🚨 STILL VULNERABLE: DELETE /api/orders/:id returned HTTP', deleteOrderRes.status);
      auditResults.remainingVulnerabilities.push('VULN-05: Order deletion');
    }

    // 1F. Restaurant Config Mutation without token
    const configRes = await request({
      host: HOST, port: PORT, path: '/api/restaurant/config', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { name: 'Hacked Restaurant' });
    if (configRes.status === 401) {
      console.log('  ✅ FIXED (VULN-06): POST /api/restaurant/config blocked for unauthenticated callers (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-06: Config mutation blocked without token');
    } else {
      console.log('  🚨 STILL VULNERABLE: POST /api/restaurant/config returned HTTP', configRes.status);
      auditResults.remainingVulnerabilities.push('VULN-06: Config mutation');
    }

    // 1G. Payment Verification without token or signature
    const fakePaymentVerify = await request({
      host: HOST, port: PORT, path: '/api/payments/verify', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, {
      orderId: 'TEST-UNPAID-ORDER',
      paymentId: 'FAKE-PAYMENT-ID'
    });
    if (fakePaymentVerify.status === 401) {
      console.log('  ✅ FIXED (VULN-07): POST /api/payments/verify rejected unverified payment (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-07: Payment verification requires staff token or signature');
    } else {
      console.log('  🚨 STILL VULNERABLE: POST /api/payments/verify returned HTTP', fakePaymentVerify.status);
      auditResults.remainingVulnerabilities.push('VULN-07: Payment verification bypass');
    }

    // 1H. Customer Profile PII Enumeration without token
    const customerProfileRes = await request({
      host: HOST, port: PORT, path: '/api/customer/profile?phone=+919101414193', method: 'GET'
    });
    if (customerProfileRes.status === 401) {
      console.log('  ✅ FIXED (VULN-08): GET /api/customer/profile blocked for unauthenticated phone enumeration (HTTP 401)');
      auditResults.fixedVulnerabilities.push('VULN-08: Customer PII protected from unauthenticated scraping');
    } else {
      console.log('  🚨 STILL VULNERABLE: GET /api/customer/profile returned HTTP', customerProfileRes.status);
      auditResults.remainingVulnerabilities.push('VULN-08: Customer profile exposure');
    }

    // -------------------------------------------------------------------------
    // TEST 2: Staff Authentication & Cryptographic Session Token Issuance
    // -------------------------------------------------------------------------
    console.log('\n[Verification Test 2] Testing Staff Authentication & Cryptographic Tokens');
    
    // Manager Login
    const managerLogin = await request({
      host: HOST, port: PORT, path: '/api/staff/login', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { pin: '1419' });

    let managerToken = null;
    if (managerLogin.status === 200 && managerLogin.data?.token) {
      managerToken = managerLogin.data.token;
      console.log('  ✅ FIXED (VULN-09): POST /api/staff/login issues HMAC token for General Manager');
      auditResults.fixedVulnerabilities.push('VULN-09: Cryptographic session token issued upon authentication');
    } else {
      console.log('  🚨 FAILED: Manager login did not return token');
      auditResults.remainingVulnerabilities.push('VULN-09: Missing token issuance');
    }

    // Chef Login
    const chefLogin = await request({
      host: HOST, port: PORT, path: '/api/staff/login', method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { pin: '8092' });
    let chefToken = chefLogin.data?.token || null;

    // -------------------------------------------------------------------------
    // TEST 3: Authenticated Operations with Bearer Token
    // -------------------------------------------------------------------------
    console.log('\n[Verification Test 3] Testing Authenticated Access with Staff Bearer Token');
    if (managerToken) {
      const authOrders = await request({
        host: HOST, port: PORT, path: '/api/orders', method: 'GET',
        headers: { 'Authorization': `Bearer ${managerToken}` }
      });
      if (authOrders.status === 200 && Array.isArray(authOrders.data)) {
        console.log('  ✅ VERIFIED: Authenticated staff member successfully retrieves order list (HTTP 200)');
        auditResults.verifiedControls.push('Authenticated staff order access working');
      }

      const authAnalytics = await request({
        host: HOST, port: PORT, path: '/api/analytics', method: 'GET',
        headers: { 'Authorization': `Bearer ${managerToken}` }
      });
      if (authAnalytics.status === 200 && authAnalytics.data?.metrics) {
        console.log('  ✅ VERIFIED: Manager token successfully accesses revenue analytics (HTTP 200)');
        auditResults.verifiedControls.push('Manager analytics access working');
      }
    }

    // -------------------------------------------------------------------------
    // TEST 4: Role-Based Privilege Escalation Prevention (Chef -> Manager APIs)
    // -------------------------------------------------------------------------
    console.log('\n[Verification Test 4] Testing Role-Based Privilege Escalation Safeguards');
    if (chefToken) {
      const chefConfigAttempt = await request({
        host: HOST, port: PORT, path: '/api/restaurant/config', method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${chefToken}`
        }
      }, { name: 'Chef Renamed Kitchen' });

      if (chefConfigAttempt.status === 403) {
        console.log('  ✅ VERIFIED CONTROL: Executive Chef token correctly forbidden from modifying tenant config (HTTP 403)');
        auditResults.verifiedControls.push('Role hierarchy enforced: kitchen_staff forbidden from manager operations (HTTP 403)');
      } else {
        console.log('  🚨 PRIVILEGE ESCALATION: Chef token received HTTP', chefConfigAttempt.status);
        auditResults.remainingVulnerabilities.push('Privilege escalation: Chef accessed Manager endpoint');
      }
    }

    // -------------------------------------------------------------------------
    // TEST 5: CORS Policy Configuration
    // -------------------------------------------------------------------------
    console.log('\n[Verification Test 5] Testing CORS Origin Validation');
    const corsRes = await request({
      host: HOST, port: PORT, path: '/api/health', method: 'GET',
      headers: { 'Origin': 'http://localhost:5173' }
    });
    const allowOrigin = corsRes.headers['access-control-allow-origin'];
    if (allowOrigin === 'http://localhost:5173') {
      console.log('  ✅ FIXED (VULN-10): CORS strictly reflects authorized origin (http://localhost:5173), no wildcard (*)');
      auditResults.fixedVulnerabilities.push('VULN-10: CORS restricted to vetted origins');
    } else {
      console.log('  CORS origin header:', allowOrigin);
    }

    // -------------------------------------------------------------------------
    // TEST 6: Modern Defensive Security Headers
    // -------------------------------------------------------------------------
    console.log('\n[Verification Test 6] Testing HTTP Security Headers');
    const headers = corsRes.headers;
    const hasCSP = Boolean(headers['content-security-policy']);
    const hasHSTS = Boolean(headers['strict-transport-security']);
    if (hasCSP && hasHSTS) {
      console.log('  ✅ FIXED (VULN-11): Content-Security-Policy & Strict-Transport-Security headers present');
      auditResults.fixedVulnerabilities.push('VULN-11: Modern CSP and HSTS defensive headers configured');
    } else {
      console.log('  Missing headers:', { hasCSP, hasHSTS });
    }

    // -------------------------------------------------------------------------
    // TEST 7: Brute Force & Rate Limiting Protection (Preserved Control)
    // -------------------------------------------------------------------------
    console.log('\n[Verification Test 7] Testing Brute-Force Rate Limiting');
    let rateLimitTriggered = false;
    for (let i = 0; i < 7; i++) {
      const attempt = await request({
        host: HOST, port: PORT, path: '/api/staff/login', method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, { pin: '9999' });
      if (attempt.status === 429) {
        rateLimitTriggered = true;
        break;
      }
    }
    if (rateLimitTriggered) {
      console.log('  ✅ PRESERVED CONTROL: Rate limiter successfully throttles brute force attempts (HTTP 429)');
      auditResults.verifiedControls.push('PIN brute-force rate limiter active');
    }

    // -------------------------------------------------------------------------
    // Final Summary
    // -------------------------------------------------------------------------
    console.log('\n================================================================');
    console.log('📊 FINAL POST-REMEDIATION VERIFICATION RESULTS:');
    console.log('  Vulnerabilities Verified Fixed:', auditResults.fixedVulnerabilities.length);
    console.log('  Remaining Vulnerabilities:', auditResults.remainingVulnerabilities.length);
    console.log('  Active Security Controls Verified:', auditResults.verifiedControls.length);
    console.log('================================================================\n');

    process.exit(auditResults.remainingVulnerabilities.length === 0 ? 0 : 1);
  } catch (err) {
    console.error('Verification failed with error:', err);
    process.exit(1);
  }
}

runSecurityAuditVerification();
