import express from 'express';
import compression from 'compression';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Security headers & Gzip/Deflate compression
app.disable('x-powered-by');
app.use(compression());
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.supabase.co https://images.unsplash.com https://fonts.googleapis.com https://fonts.gstatic.com https://checkout.razorpay.com https://*.onrender.com data: blob:; " +
    "img-src 'self' data: blob: https:; " +
    "font-src 'self' data: https://fonts.gstatic.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com; " +
    "connect-src 'self' https://*.supabase.co https://api.razorpay.com https://lumberjack.razorpay.com https://*.onrender.com wss://*.supabase.co;"
  );
  next();
});

// Configure strictly vetted CORS origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'http://localhost:5005',
  'http://127.0.0.1:5005',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'https://mansionaurelia.onrender.com',
  'https://maisonaurelia.onrender.com'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (
      allowedOrigins.includes(origin) ||
      origin.endsWith('.onrender.com') ||
      origin.endsWith('.vercel.app') ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));

app.use(express.json());

// =========================================================================
// TENANT RESOLUTION & ISOLATION MIDDLEWARE
// =========================================================================
// Resolves tenant by header 'x-restaurant-id' or 'x-restaurant-slug',
// query parameter '?restaurant_id=', or defaults to Maison Aurelia.
const DEFAULT_RESTAURANT_ID = '00000000-0000-0000-0000-000000000001';
const DEFAULT_RESTAURANT_SLUG = 'maison-aurelia';

app.use((req, res, next) => {
  const reqTenantId = req.headers['x-restaurant-id'] || req.query.restaurant_id || req.body?.restaurant_id;
  const reqTenantSlug = req.headers['x-restaurant-slug'] || req.query.restaurant_slug || req.body?.restaurant_slug;

  req.restaurantId = String(reqTenantId || DEFAULT_RESTAURANT_ID);
  req.restaurantSlug = String(reqTenantSlug || DEFAULT_RESTAURANT_SLUG);
  next();
});

// Load Supabase credentials from .env if present
const envPath = path.resolve(__dirname, '../.env');
let supabaseUrl = 'https://dmqoqlujyeztaqchihht.supabase.co';
let supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtcW9xbHVqeWV6dGFxY2hpaGh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MzUwNDIsImV4cCI6MjExMTAxMTA0Mn0.fWwb9LLq_f0Oqowi2SsyzckECsTCX-9CrCvuLtQrtrg';

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) return;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (key && val && !process.env[key]) {
      process.env[key] = val;
    }
    if (key === 'VITE_SUPABASE_URL' && val) supabaseUrl = val;
    if (key === 'VITE_SUPABASE_ANON_KEY' && val) supabaseAnonKey = val;
  });
}

// Initialize Supabase Client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Local persistence storage helper (ensures zero data is ever lost)
const dataDir = path.resolve(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function saveLocalBackup(filename, item) {
  try {
    const filePath = path.join(dataDir, filename);
    let list = [];
    if (fs.existsSync(filePath)) {
      list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    list.unshift({ ...item, receivedAt: new Date().toISOString() });
    fs.writeFileSync(filePath, JSON.stringify(list, null, 2));
  } catch (err) {
    console.error(`Local backup failed for ${filename}:`, err.message);
  }
}

function readLocalBackup(filename) {
  try {
    const filePath = path.join(dataDir, filename);
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (err) {}
  return [];
}

// In-memory cache to prevent accidental double-submits (within 3 seconds)
const recentSubmits = new Set();
function isDuplicateSubmit(key) {
  if (recentSubmits.has(key)) return true;
  recentSubmits.add(key);
  setTimeout(() => recentSubmits.delete(key), 3500);
  return false;
}

// =========================================================================
// SECURITY: RATE LIMITING & INPUT SANITIZATION (Sliding Window In-Memory)
// =========================================================================
const rateLimitStore = new Map();
function checkRateLimit(key, maxRequests = 10, windowMs = 60000) {
  const now = Date.now();
  const record = rateLimitStore.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + windowMs;
  }
  record.count += 1;
  rateLimitStore.set(key, record);
  return record.count <= maxRequests;
}

function sanitizeString(val, maxLength = 255) {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/<[^>]*>/g, '') // strip HTML tags
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // strip non-printable control chars
    .trim()
    .slice(0, maxLength);
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || req.ip || '127.0.0.1';
}

// =========================================================================
// CRYPTOGRAPHIC STAFF AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC)
// =========================================================================
const STAFF_AUTH_SECRET = process.env.STAFF_AUTH_SECRET || crypto.randomBytes(32).toString('hex');

function signHmacToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', STAFF_AUTH_SECRET).update(body).digest('base64url');
  return `${body}.${signature}`;
}

function verifyHmacToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  const expectedSignature = crypto.createHmac('sha256', STAFF_AUTH_SECRET).update(body).digest('base64url');

  if (signature.length !== expectedSignature.length) return null;
  const match = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  if (!match) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

function createStaffToken(user) {
  return signHmacToken({
    scope: 'staff',
    id: user.id || 'staff-' + user.username,
    username: user.username,
    role: user.role,
    fullName: user.fullName || user.username,
    restaurantId: user.restaurantId || DEFAULT_RESTAURANT_ID,
    exp: Date.now() + 12 * 60 * 60 * 1000 // 12-hour session
  });
}

function verifyStaffToken(token) {
  const payload = verifyHmacToken(token);
  if (!payload || payload.scope === 'customer') return null;
  return payload;
}

function createCustomerToken(customer) {
  return signHmacToken({
    scope: 'customer',
    id: customer.id,
    email: customer.email,
    name: customer.name,
    phone: customer.phone,
    restaurantId: customer.restaurantId || DEFAULT_RESTAURANT_ID,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7-day customer session
  });
}

function verifyCustomerToken(token) {
  const payload = verifyHmacToken(token);
  if (!payload || payload.scope !== 'customer') return null;
  return payload;
}

function extractBearerToken(req, altHeader) {
  const authHeader = req.headers.authorization || (altHeader ? req.headers[altHeader] : null);
  if (!authHeader || typeof authHeader !== 'string') return null;
  if (authHeader.startsWith('Bearer ')) return authHeader.substring(7).trim();
  return authHeader.trim();
}

function requireStaffAuth(req, res, next) {
  const token = extractBearerToken(req, 'x-staff-token');
  const staff = verifyStaffToken(token);
  if (!staff) {
    return res.status(401).json({ error: 'Unauthorized: Valid staff session token required' });
  }

  req.staffUser = staff;
  next();
}

function requireCustomerAuth(req, res, next) {
  const token = extractBearerToken(req, 'x-customer-token');
  const customer = verifyCustomerToken(token);
  if (!customer) {
    return res.status(401).json({ error: 'Unauthorized: Please sign in to your guest account' });
  }

  req.customerUser = customer;
  next();
}

function requireStaffRole(allowedRoles = []) {
  return (req, res, next) => {
    requireStaffAuth(req, res, () => {
      const userRole = req.staffUser?.role;
      const isAllowed = allowedRoles.includes(userRole) || userRole === 'manager' || userRole === 'admin';
      if (!isAllowed) {
        return res.status(403).json({ error: 'Forbidden: Insufficient privileges for this role' });
      }
      next();
    });
  };
}

// =========================================================================
// 1. HEALTH & STATUS ENDPOINT
// =========================================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Maison Aurelia & Restaurant SaaS Platform API',
    tenant: {
      id: req.restaurantId,
      slug: req.restaurantSlug
    },
    supabaseConnected: Boolean(supabaseUrl && supabaseAnonKey),
    timestamp: new Date().toISOString()
  });
});

// =========================================================================
// 1B. RESTAURANT TENANT CONFIGURATION ENDPOINTS
// =========================================================================
const defaultTenantProfile = {
  id: DEFAULT_RESTAURANT_ID,
  slug: DEFAULT_RESTAURANT_SLUG,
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
    city: 'Metropolis'
  },
  hours: {
    days: 'Monday – Sunday',
    open: '10:00 AM',
    close: '10:30 PM',
    kitchenCloses: '10:00 PM'
  },
  branding: {
    palette: 'luxury-amber',
    logoLetter: 'A',
    primaryColor: '#C05800',
    backgroundColor: '#0F0904'
  },
  settings: {
    allowScheduledOrders: true,
    allowTableReservations: true,
    gstPercentage: 5,
    requirePhone: true
  }
};

app.get('/api/restaurant/config', async (req, res) => {
  try {
    const slug = req.query.slug || req.restaurantSlug;
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      return res.json({ success: true, restaurant: defaultTenantProfile });
    }

    res.json({
      success: true,
      restaurant: {
        id: data.id,
        slug: data.slug,
        name: data.name,
        subtitle: data.subtitle || defaultTenantProfile.subtitle,
        tagline: data.tagline || defaultTenantProfile.tagline,
        currency: data.currency || '₹',
        contact: data.contact || defaultTenantProfile.contact,
        hours: data.hours || defaultTenantProfile.hours,
        branding: data.branding || defaultTenantProfile.branding,
        settings: data.settings || defaultTenantProfile.settings
      }
    });
  } catch (err) {
    res.json({ success: true, restaurant: defaultTenantProfile });
  }
});

// Update Restaurant Tenant Configuration (Manager Admin Settings)
app.post('/api/restaurant/config', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  try {
    const { name, subtitle, tagline, contact, hours, branding, settings } = req.body;
    const slug = req.body.slug || req.restaurantSlug || DEFAULT_RESTAURANT_SLUG;

    const updatedProfile = {
      name: name || defaultTenantProfile.name,
      subtitle: subtitle || defaultTenantProfile.subtitle,
      tagline: tagline || defaultTenantProfile.tagline,
      contact: contact || defaultTenantProfile.contact,
      hours: hours || defaultTenantProfile.hours,
      branding: branding || defaultTenantProfile.branding,
      settings: settings || defaultTenantProfile.settings
    };

    // Attempt Supabase update
    try {
      await supabase
        .from('restaurants')
        .update(updatedProfile)
        .eq('slug', slug);
    } catch (e) {
      console.warn('⚠️ [Config] Supabase update notice:', e.message);
    }

    res.json({ success: true, restaurant: { slug, ...updatedProfile } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update restaurant configuration' });
  }
});

// =========================================================================
// 1C. RESTAURANT ANALYTICS & REVENUE INTELLIGENCE ENDPOINT
// =========================================================================
app.get('/api/analytics', requireStaffRole(['manager', 'admin', 'general_manager']), (req, res) => {
  try {
    const ordersList = readLocalBackup('orders.json');
    const reservationsList = readLocalBackup('reservations.json');
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().slice(0, 10);

    let todayRevenue = 0;
    let weeklyRevenue = 0;
    let monthlyRevenue = 0;
    let lifetimeRevenue = 0;

    let totalOrders = ordersList.length;
    let completedOrders = 0;
    let activeOrders = 0;
    let declinedOrders = 0;

    const dishPopularityMap = {};
    const hourlyOrdersMap = {};

    ordersList.forEach(order => {
      const s = (order.status || '').toLowerCase();
      const isDeclined = s.includes('decline') || s.includes('cancel');
      const isCompleted = s.includes('completed') || s.includes('served');
      const amount = Number(order.grand_total || order.grandTotal || 0);
      const dateStr = (order.receivedAt || order.created_at || '').slice(0, 10) || todayStr;

      if (isDeclined) {
        declinedOrders += 1;
      } else {
        lifetimeRevenue += amount;
        if (dateStr === todayStr) todayRevenue += amount;
        if (dateStr >= sevenDaysAgoStr) weeklyRevenue += amount;
        if (dateStr >= thirtyDaysAgoStr) monthlyRevenue += amount;

        if (isCompleted) completedOrders += 1;
        else activeOrders += 1;
      }

      // Track item popularity
      if (typeof order.items === 'string') {
        order.items.split('·').forEach(itemStr => {
          const match = itemStr.match(/^(\d+)x\s+(.+?)\s+\(/);
          if (match) {
            const qty = Number(match[1]);
            const name = match[2].trim();
            dishPopularityMap[name] = (dishPopularityMap[name] || 0) + qty;
          }
        });
      }

      // Track peak ordering hour
      if (order.order_time) {
        const hourMatch = order.order_time.match(/(\d{1,2}):\d{2}\s+(AM|PM)/i);
        if (hourMatch) {
          const hourKey = `${hourMatch[1]} ${hourMatch[2].toUpperCase()}`;
          hourlyOrdersMap[hourKey] = (hourlyOrdersMap[hourKey] || 0) + 1;
        }
      }
    });

    const topDishes = Object.entries(dishPopularityMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const validOrderCount = (completedOrders + activeOrders) || 1;
    const averageOrderValue = Math.round(lifetimeRevenue / validOrderCount);
    const fulfillmentRate = totalOrders > 0 
      ? Math.round((completedOrders / totalOrders) * 100) 
      : 100;

    res.json({
      success: true,
      metrics: {
        todayRevenue,
        weeklyRevenue,
        monthlyRevenue,
        lifetimeRevenue,
        totalOrders,
        completedOrders,
        activeOrders,
        declinedOrders,
        averageOrderValue,
        fulfillmentRate,
        totalReservations: reservationsList.length,
        topDishes,
        hourlyOrdersMap
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute analytics' });
  }
});

// =========================================================================
// 1D. STAFF AUTHENTICATION & ROLE-BASED ACCESS CONTROL
// =========================================================================
// Hashed alphanumeric staff credentials (configurable via ADMIN_PASSWORD / CHEF_PASSWORD env vars)
const STAFF_CREDENTIALS = {
  manager: {
    salt: 'ma-mgr-2026-v2',
    hash: '0aeaacfd14fb32dfdd31aa9f0de6e78a195ae6d6b60a357f08eaa3002b379bca205277d2c39f6a432cdbd38af37537ecebe35428355b1cec53a47156ccb3b6f6'
  },
  chef: {
    salt: 'ma-chef-2026-v2',
    hash: '80cdfba2727d0e3585b7742f392c07a4a845f975de412e3609597b7b435d45623339ebccbf59e08306df16e0062c35c802c0150e5cf81f9cfaf6f2a064057640'
  }
};

function verifySecretConstantTime(a, b) {
  const bufA = crypto.createHash('sha256').update(String(a)).digest();
  const bufB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyStaffCredential(input, envValue, fallbackEntry) {
  if (!input) return false;
  if (envValue) {
    return verifySecretConstantTime(input, envValue);
  }
  const derived = crypto.scryptSync(input, fallbackEntry.salt, 64);
  const expected = Buffer.from(fallbackEntry.hash, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

app.post('/api/staff/login', async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`login_${clientIp}`, 5, 60000)) {
      return res.status(429).json({ error: 'Too many authentication attempts. Please wait 1 minute before trying again.' });
    }

    const { password, pin } = req.body;
    const rawCredential = password || pin;
    if (!rawCredential || typeof rawCredential !== 'string') {
      return res.status(400).json({ error: 'Staff password required' });
    }

    const credentialStr = rawCredential.replace(/[\u0000-\u001F\u007F-\u009F]/g, '').trim().slice(0, 128);
    if (!credentialStr) {
      return res.status(400).json({ error: 'Staff password required' });
    }

    // Reject legacy weak numeric/default passcodes explicitly
    if (['1419', '8092', 'admin'].includes(credentialStr.toLowerCase())) {
      return res.status(401).json({ error: 'Invalid staff password or credentials' });
    }

    // 1. Check database for restaurant-specific staff credentials
    try {
      const { data, error } = await supabase
        .from('staff_accounts')
        .select('*')
        .eq('pin_code', credentialStr)
        .eq('is_active', true)
        .limit(1)
        .single();

      if (!error && data) {
        const staffUser = {
          id: data.id,
          username: data.username,
          role: data.role,
          fullName: data.full_name,
          restaurantId: data.restaurant_id
        };
        const token = createStaffToken(staffUser);
        return res.json({
          success: true,
          token,
          user: staffUser
        });
      }
    } catch (e) {}

    // 2. Maison Aurelia staff roles (alphanumeric password verification)
    const envManagerPass = process.env.ADMIN_PASSWORD || process.env.ADMIN_PIN || process.env.MANAGER_PIN;
    const envChefPass = process.env.CHEF_PASSWORD || process.env.CHEF_PIN;

    if (verifyStaffCredential(credentialStr, envManagerPass, STAFF_CREDENTIALS.manager)) {
      const staffUser = {
        id: 'staff-manager',
        username: 'manager',
        role: 'manager',
        fullName: 'General Manager',
        restaurantId: DEFAULT_RESTAURANT_ID
      };
      const token = createStaffToken(staffUser);
      return res.json({
        success: true,
        token,
        user: staffUser
      });
    }

    if (verifyStaffCredential(credentialStr, envChefPass, STAFF_CREDENTIALS.chef)) {
      const staffUser = {
        id: 'staff-chef',
        username: 'chef',
        role: 'kitchen_staff',
        fullName: 'Executive Chef',
        restaurantId: DEFAULT_RESTAURANT_ID
      };
      const token = createStaffToken(staffUser);
      return res.json({
        success: true,
        token,
        user: staffUser
      });
    }

    return res.status(401).json({ error: 'Invalid staff password or credentials' });
  } catch (err) {
    res.status(500).json({ error: 'Authentication service error' });
  }
});

// =========================================================================
// 1D-B. CUSTOMER ACCOUNT SIGN-UP, LOGIN & FAVORITES SYNC (Supabase + Local)
// =========================================================================
const customersPath = path.join(dataDir, 'customers.json');

function readCustomers() {
  try {
    if (fs.existsSync(customersPath)) {
      return JSON.parse(fs.readFileSync(customersPath, 'utf8'));
    }
  } catch (e) {}
  return [];
}

function writeCustomers(list) {
  try {
    fs.writeFileSync(customersPath, JSON.stringify(list, null, 2));
  } catch (e) {
    console.error('Failed to persist customers:', e.message);
  }
}

function sanitizeCustomerRecord(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone || '',
    address: c.address || '',
    tier: c.tier || 'Imperial Member',
    points: Number(c.points || 250),
    favorites: Array.isArray(c.favorites) ? c.favorites : [1, 2, 3, 4, 5, 6, 7],
    createdAt: c.createdAt
  };
}

app.post('/api/customer/auth/signup', async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`cust_signup_${clientIp}`, 8, 60000)) {
      return res.status(429).json({ error: 'Too many sign-up attempts. Please wait a minute.' });
    }

    const { name, email, phone, password, address, favorites } = req.body;
    const cleanName = sanitizeString(name, 80);
    const cleanEmail = sanitizeString(email, 120).toLowerCase();
    const cleanPhone = sanitizeString(phone, 30);
    const cleanAddress = sanitizeString(address || '', 200);
    const rawPassword = typeof password === 'string' ? password.trim() : '';

    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Please provide your full name and a valid email address.' });
    }
    if (!cleanPhone || cleanPhone.length < 7) {
      return res.status(400).json({ error: 'Please provide a valid phone number.' });
    }
    if (rawPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const customers = readCustomers();
    if (customers.some(c => c.email === cleanEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = crypto.scryptSync(rawPassword, salt, 64).toString('hex');

    // Sync registration to Supabase Auth & customer_profiles (non-blocking)
    let supabaseUserId = null;
    try {
      const { data: sbAuthData } = await supabase.auth.signUp({
        email: cleanEmail,
        password: rawPassword,
        options: {
          data: { full_name: cleanName, phone: cleanPhone }
        }
      });
      if (sbAuthData?.user?.id) {
        supabaseUserId = sbAuthData.user.id;
      }
    } catch (e) {}

    try {
      await supabase.from('customer_profiles').upsert([{
        phone: cleanPhone,
        name: cleanName,
        email: cleanEmail,
        tier: 'Imperial Member',
        loyalty_points: 250,
        saved_addresses: cleanAddress ? [{ label: 'Primary', address: cleanAddress }] : []
      }], { onConflict: 'phone' });
    } catch (e) {}

    const newCustomer = {
      id: supabaseUserId || ('CUST-' + crypto.randomBytes(6).toString('hex').toUpperCase()),
      restaurantId: req.restaurantId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      address: cleanAddress || 'Suite 402, 74 Royal Promenade, Luxury Hotel District',
      tier: 'Imperial Member',
      points: 250,
      favorites: Array.isArray(favorites) ? favorites : [1, 2, 3, 4, 5, 6, 7],
      salt,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    customers.unshift(newCustomer);
    writeCustomers(customers);

    const safeUser = sanitizeCustomerRecord(newCustomer);
    const token = createCustomerToken(safeUser);
    return res.status(201).json({
      success: true,
      token,
      user: safeUser,
      supabaseSynced: Boolean(supabaseUserId)
    });
  } catch (err) {
    console.error('Customer signup error:', err);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

app.post('/api/customer/auth/login', async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`cust_login_${clientIp}`, 12, 60000)) {
      return res.status(429).json({ error: 'Too many sign-in attempts. Please wait a minute.' });
    }

    const { email, password } = req.body;
    const cleanEmail = sanitizeString(email, 120).toLowerCase();
    const rawPassword = typeof password === 'string' ? password.trim() : '';

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const customers = readCustomers();
    let matched = customers.find(c => c.email === cleanEmail);

    if (matched) {
      const derived = crypto.scryptSync(rawPassword, matched.salt, 64);
      const expected = Buffer.from(matched.passwordHash, 'hex');
      if (derived.length !== expected.length || !crypto.timingSafeEqual(derived, expected)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
    } else {
      // Fallback: check Supabase Auth in case user was registered directly in Supabase
      try {
        const { data: sbLogin, error: sbErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: rawPassword
        });
        if (sbErr || !sbLogin?.user) {
          const msg = sbErr?.message?.toLowerCase().includes('confirm')
            ? 'Please confirm your email via the link in your inbox (or disable "Confirm email" in Supabase Auth settings).'
            : 'Invalid email or password.';
          return res.status(401).json({ error: msg });
        }
        const meta = sbLogin.user.user_metadata || {};
        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = crypto.scryptSync(rawPassword, salt, 64).toString('hex');
        matched = {
          id: sbLogin.user.id,
          restaurantId: req.restaurantId,
          name: meta.full_name || cleanEmail.split('@')[0],
          email: cleanEmail,
          phone: meta.phone || '',
          address: '',
          tier: 'Imperial Member',
          points: 250,
          favorites: [1, 2, 3, 4, 5, 6, 7],
          salt,
          passwordHash,
          createdAt: new Date().toISOString()
        };
        customers.unshift(matched);
        writeCustomers(customers);
      } catch (e) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }
    }

    const safeUser = sanitizeCustomerRecord(matched);
    const token = createCustomerToken(safeUser);
    return res.json({
      success: true,
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Customer login error:', err);
    res.status(500).json({ error: 'Authentication service error.' });
  }
});

app.get('/api/customer/auth/me', requireCustomerAuth, (req, res) => {
  const customers = readCustomers();
  const matched = customers.find(c => c.id === req.customerUser.id || c.email === req.customerUser.email);
  if (!matched) {
    return res.status(404).json({ error: 'Account not found.' });
  }
  return res.json({ success: true, user: sanitizeCustomerRecord(matched) });
});

app.put('/api/customer/auth/profile', requireCustomerAuth, (req, res) => {
  const { name, phone, address } = req.body;
  const customers = readCustomers();
  let updatedUser = null;
  const nextCustomers = customers.map(c => {
    if (c.id === req.customerUser.id || c.email === req.customerUser.email) {
      updatedUser = {
        ...c,
        name: name ? sanitizeString(name, 80) : c.name,
        phone: phone ? sanitizeString(phone, 30) : c.phone,
        address: typeof address === 'string' ? sanitizeString(address, 200) : c.address
      };
      return updatedUser;
    }
    return c;
  });
  if (!updatedUser) {
    return res.status(404).json({ error: 'Account not found.' });
  }
  writeCustomers(nextCustomers);
  return res.json({ success: true, user: sanitizeCustomerRecord(updatedUser) });
});

app.put('/api/customer/auth/favorites', requireCustomerAuth, (req, res) => {
  const { favorites } = req.body;
  if (!Array.isArray(favorites)) {
    return res.status(400).json({ error: 'Favorites must be an array.' });
  }
  const cleanFavs = favorites.filter(id => Number.isInteger(Number(id))).map(Number).slice(0, 100);
  const customers = readCustomers();
  let updatedUser = null;
  const nextCustomers = customers.map(c => {
    if (c.id === req.customerUser.id || c.email === req.customerUser.email) {
      updatedUser = { ...c, favorites: cleanFavs };
      return updatedUser;
    }
    return c;
  });
  if (!updatedUser) {
    return res.status(404).json({ error: 'Account not found.' });
  }
  writeCustomers(nextCustomers);
  return res.json({ success: true, favorites: cleanFavs });
});

// =========================================================================
// 1E. CUSTOMER PROFILES & SAVED ADDRESSES (Secured against IDOR / PII Leaks)
// =========================================================================
app.get('/api/customer/profile', requireStaffAuth, async (req, res) => {
  try {
    const phone = req.query.phone;
    if (!phone) return res.status(400).json({ error: 'Phone number required' });

    const cleanPhone = phone.trim();
    const { data, error } = await supabase
      .from('customer_profiles')
      .select('*')
      .eq('phone', cleanPhone)
      .single();

    if (error || !data) {
      return res.json({
        success: true,
        profile: {
          phone: cleanPhone,
          name: 'Guest Diner',
          email: null,
          tier: 'Standard Guest',
          loyaltyPoints: 0,
          savedAddresses: []
        }
      });
    }

    res.json({ success: true, profile: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

app.post('/api/customer/profile', requireStaffAuth, async (req, res) => {
  try {
    const { phone, name, email, addresses } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number required' });

    const cleanPhone = phone.trim();
    const profilePayload = {
      phone: cleanPhone,
      name: (name || 'Guest Diner').trim(),
      email: email ? email.trim() : null,
      saved_addresses: addresses || []
    };

    try {
      await supabase
        .from('customer_profiles')
        .upsert(profilePayload, { onConflict: 'phone' });
    } catch (e) {}

    res.json({ success: true, profile: profilePayload });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save customer profile' });
  }
});
app.post('/api/orders', requireCustomerAuth, async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`order_${clientIp}`, 20, 60000)) {
      return res.status(429).json({ error: 'Order submission rate limit exceeded. Please wait a moment.' });
    }

    const orderData = req.body;

    // Validate minimum requirements
    if (!orderData.customerName || !orderData.customerPhone || !orderData.items || orderData.items.length === 0) {
      return res.status(400).json({ error: 'Missing required order details (customer name, phone, or items).' });
    }

    const orderId = orderData.orderId || ('RK-' + Math.floor(1000 + Math.random() * 9000));
    
    // Prevent accidental double clicks
    if (isDuplicateSubmit(`order_${orderId}`)) {
      return res.status(200).json({ success: true, orderId, message: 'Duplicate order request filtered.' });
    }

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    // Format items as a clean, human-readable text string so it NEVER shows JSON syntax in Supabase Table Editor
    const itemsSummary = (orderData.items || []).map(item => {
      const name = sanitizeString(item.name || item.dish || 'Special Dish', 80);
      const qty = Math.max(1, Math.min(99, Number(item.quantity || item.qty || 1)));
      const price = Math.max(0, Number(item.price || 0));
      const total = price * qty;
      return `${qty}x ${name} (₹${total > 0 ? total : price})`;
    }).join(' · ');

    const cleanCustomerName = sanitizeString(orderData.customerName || req.customerUser.name, 80);
    const cleanCustomerPhone = sanitizeString(orderData.customerPhone || req.customerUser.phone, 30);
    const cleanCustomerEmail = sanitizeString(req.customerUser.email || orderData.customerEmail || '', 100).toLowerCase() || null;
    const cleanSpecialInstructions = orderData.specialInstructions ? sanitizeString(orderData.specialInstructions, 300) : null;

    const subtotal = Math.max(0, Number(orderData.subtotal || 0));
    const discount = Math.max(0, Number(orderData.discountAmount || 0));
    const gst = Math.max(0, Number(orderData.gst || 0));
    const grandTotal = Math.max(0, Number(orderData.grandTotal || (subtotal - discount + gst)));

    // Payment lifecycle state
    const paymentMethod = sanitizeString(orderData.paymentMethod || 'counter', 30);
    const initialPaymentStatus = paymentMethod === 'counter' || paymentMethod === 'cash' 
      ? 'pay_on_arrival' 
      : (orderData.paymentStatus || 'pending_payment');

    const supabaseOrderRow = {
      id: orderId,
      restaurant_id: req.body.restaurant_id || req.restaurantId,
      customer_name: cleanCustomerName,
      customer_phone: cleanCustomerPhone,
      customer_email: cleanCustomerEmail,
      order_type: sanitizeString(orderData.orderType || 'takeaway', 30),
      order_date: sanitizeString(orderData.orderDate || 'Today', 30),
      order_time: sanitizeString(orderData.orderTime || now, 30),
      arrival_time: sanitizeString(orderData.arrivalTime || 'Within 30 minutes', 50),
      items: itemsSummary || 'No items listed',
      subtotal,
      discount,
      gst,
      grand_total: grandTotal,
      payment_method: paymentMethod,
      payment_status: initialPaymentStatus,
      special_instructions: cleanSpecialInstructions,
      status: sanitizeString(orderData.status || 'Preparing in Kitchen', 40)
    };

    const newOrder = {
      ...supabaseOrderRow,
      customer_id: req.customerUser.id
    };

    // Save immediate local backup (with verified customer_id ownership)
    saveLocalBackup('orders.json', newOrder);

    // Sync to Supabase (ONLY ONCE)
    const { data, error } = await supabase
      .from('orders')
      .insert([supabaseOrderRow])
      .select()
      .single();

    if (error) {
      console.warn('⚠️ [Supabase] Orders notice:', error.message);
      return res.status(200).json({
        success: true,
        orderId,
        order: newOrder,
        syncedToSupabase: false,
        message: 'Order recorded safely into local backup.'
      });
    }

    console.log(`✅ [Supabase] Order #${orderId} saved into Supabase:`, newOrder.customer_name);
    return res.status(200).json({
      success: true,
      orderId,
      order: data || newOrder,
      syncedToSupabase: true
    });

  } catch (err) {
    console.error('Error handling order:', err);
    res.status(500).json({ error: 'Internal server error processing order.' });
  }
});

// =========================================================================
// 2B. PAYMENT ARCHITECTURE ABSTRACTION (Modular Gateway Simulation & Verification)
// =========================================================================
// Supports states: 'pending_payment', 'paid_verified', 'pay_on_arrival', 'refunded', 'failed'
app.post('/api/payments/intent', async (req, res) => {
  try {
    const { orderId, amount, currency, paymentMethod, customerEmail, customerPhone } = req.body;
    if (!orderId || !amount) {
      return res.status(400).json({ error: 'Order ID and amount are required to create payment intent' });
    }

    const paymentId = 'PAY-' + Math.random().toString(36).substring(2, 9).toUpperCase() + '-' + Date.now().toString().slice(-4);
    const intentRecord = {
      payment_id: paymentId,
      order_id: String(orderId),
      restaurant_id: req.body.restaurant_id || req.restaurantId,
      amount: Number(amount),
      currency: currency || 'INR',
      payment_method: paymentMethod || 'online_card_or_upi',
      status: paymentMethod === 'counter' ? 'pay_on_arrival' : 'pending_payment',
      customer_email: customerEmail || null,
      customer_phone: customerPhone || null,
      created_at: new Date().toISOString()
    };

    saveLocalBackup('payments.json', intentRecord);

    res.json({
      success: true,
      paymentIntent: {
        paymentId,
        orderId,
        amount: intentRecord.amount,
        currency: intentRecord.currency,
        status: intentRecord.status,
        provider: 'mock_secure_gateway_v2',
        clientToken: `sim_token_${paymentId.toLowerCase()}`,
        instructions: intentRecord.status === 'pay_on_arrival'
          ? 'Payment will be accepted directly at counter upon pickup.'
          : 'Ready for digital payment verification via server callback.'
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

async function markOrderPaymentPaid(orderIdStr, paymentId, transactionRef, extraFields = {}) {
  let paymentsList = readLocalBackup('payments.json');
  let paymentFound = false;

  paymentsList = paymentsList.map(p => {
    if (p.order_id === orderIdStr || (paymentId && (p.payment_id === paymentId || p.razorpay_order_id === paymentId))) {
      paymentFound = true;
      return {
        ...p,
        ...extraFields,
        status: 'paid_verified',
        transaction_ref: transactionRef,
        verified_at: new Date().toISOString()
      };
    }
    return p;
  });

  if (!paymentFound) {
    paymentsList.unshift({
      payment_id: paymentId || `PAY-${Date.now()}`,
      order_id: orderIdStr,
      ...extraFields,
      status: 'paid_verified',
      transaction_ref: transactionRef,
      verified_at: new Date().toISOString()
    });
  }

  fs.writeFileSync(path.join(dataDir, 'payments.json'), JSON.stringify(paymentsList, null, 2));

  let ordersList = readLocalBackup('orders.json');
  ordersList = ordersList.map(ord => {
    if (String(ord.id) === orderIdStr) {
      return { ...ord, payment_status: 'paid_verified' };
    }
    return ord;
  });
  fs.writeFileSync(path.join(dataDir, 'orders.json'), JSON.stringify(ordersList, null, 2));

  try {
    await supabase.from('orders').update({ payment_status: 'paid_verified' }).eq('id', orderIdStr);
  } catch (e) {}
}

// Razorpay Order Creation (Supports Official Razorpay Test/Live Keys OR Built-in UPI Sandbox Simulator)
app.post('/api/payments/razorpay/create-order', async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`rzp_order_${clientIp}`, 20, 60000)) {
      return res.status(429).json({ error: 'Too many payment requests. Please wait a moment.' });
    }

    const { orderId, amount, currency, paymentMethod, customerName, customerEmail, customerPhone } = req.body;
    const numericAmount = Number(amount);
    if (!orderId || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'Valid order ID and positive amount are required.' });
    }

    const cleanOrderId = sanitizeString(orderId, 50);
    const amountPaise = Math.round(numericAmount * 100);
    const cleanCurrency = sanitizeString(currency || 'INR', 10).toUpperCase();
    const rzpKeyId = process.env.RAZORPAY_KEY_ID || '';
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (rzpKeyId && rzpKeySecret) {
      const auth = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: cleanCurrency,
          receipt: cleanOrderId,
          notes: {
            restaurant_order_id: cleanOrderId,
            payment_preference: sanitizeString(paymentMethod || 'upi', 30)
          }
        })
      });

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok || !rzpData?.id) {
        return res.status(502).json({ error: rzpData?.error?.description || 'Failed to create Razorpay order.' });
      }

      saveLocalBackup('payments.json', {
        payment_id: rzpData.id,
        razorpay_order_id: rzpData.id,
        order_id: cleanOrderId,
        restaurant_id: req.restaurantId,
        amount: numericAmount,
        amount_paise: amountPaise,
        currency: cleanCurrency,
        payment_method: sanitizeString(paymentMethod || 'upi', 30),
        provider: 'razorpay',
        status: 'pending_payment',
        customer_name: sanitizeString(customerName || '', 80),
        customer_email: sanitizeString(customerEmail || '', 120),
        customer_phone: sanitizeString(customerPhone || '', 30),
        created_at: new Date().toISOString()
      });

      return res.json({
        success: true,
        mode: 'razorpay',
        keyId: rzpKeyId,
        razorpayOrderId: rzpData.id,
        orderId: cleanOrderId,
        amount: amountPaise,
        displayAmount: numericAmount,
        currency: cleanCurrency
      });
    }

    // Built-in Razorpay UPI Sandbox Simulator (No Razorpay Account Needed)
    const sandboxOrderId = `order_sim_${crypto.randomBytes(6).toString('hex')}`;
    saveLocalBackup('payments.json', {
      payment_id: sandboxOrderId,
      razorpay_order_id: sandboxOrderId,
      order_id: cleanOrderId,
      restaurant_id: req.restaurantId,
      amount: numericAmount,
      amount_paise: amountPaise,
      currency: cleanCurrency,
      payment_method: sanitizeString(paymentMethod || 'upi', 30),
      provider: 'razorpay_upi_sandbox',
      status: 'pending_payment',
      customer_name: sanitizeString(customerName || '', 80),
      customer_email: sanitizeString(customerEmail || '', 120),
      customer_phone: sanitizeString(customerPhone || '', 30),
      created_at: new Date().toISOString()
    });

    return res.json({
      success: true,
      mode: 'sandbox',
      keyId: null,
      razorpayOrderId: sandboxOrderId,
      orderId: cleanOrderId,
      amount: amountPaise,
      displayAmount: numericAmount,
      currency: cleanCurrency,
      merchantName: 'Maison Aurelia',
      merchantVpa: 'maisonaurelia@razorpay',
      upiUri: `upi://pay?pa=maisonaurelia@razorpay&pn=Maison%20Aurelia&tr=${encodeURIComponent(cleanOrderId)}&am=${numericAmount}&cu=${cleanCurrency}`
    });
  } catch (err) {
    console.error('Razorpay order creation error:', err);
    res.status(500).json({ error: 'Unable to initialize payment gateway.' });
  }
});

// Razorpay UPI / Card Verification (HMAC-SHA256 for Official Razorpay OR Server-Verified Sandbox)
app.post('/api/payments/razorpay/verify', async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      mode,
      outcome,
      upiId
    } = req.body;

    if (!orderId || !razorpay_order_id) {
      return res.status(400).json({ error: 'Order ID and Razorpay order reference required.' });
    }

    const orderIdStr = sanitizeString(orderId, 50);
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (mode === 'razorpay' || (rzpKeySecret && !String(razorpay_order_id).startsWith('order_sim_'))) {
      if (!rzpKeySecret || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: 'Missing Razorpay payment signature.' });
      }
      const expected = crypto
        .createHmac('sha256', rzpKeySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigBuf = Buffer.from(String(razorpay_signature));
      const expBuf = Buffer.from(expected);
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({ error: 'Invalid payment signature. Verification failed.' });
      }

      await markOrderPaymentPaid(orderIdStr, razorpay_order_id, razorpay_payment_id, {
        razorpay_order_id,
        razorpay_payment_id,
        provider: 'razorpay'
      });

      return res.json({
        success: true,
        verified: true,
        mode: 'razorpay',
        orderId: orderIdStr,
        status: 'paid_verified',
        transactionRef: razorpay_payment_id
      });
    }

    // Sandbox verification: check that the server actually issued this sandbox order
    const paymentsList = readLocalBackup('payments.json');
    const intent = paymentsList.find(
      p => p.razorpay_order_id === String(razorpay_order_id) && p.order_id === orderIdStr
    );
    if (!intent) {
      return res.status(404).json({ error: 'Sandbox payment session not found.' });
    }

    const cleanUpi = sanitizeString(upiId || 'success@razorpay', 80).toLowerCase();
    if (outcome === 'failed' || cleanUpi === 'failure@razorpay') {
      const updated = paymentsList.map(p =>
        p.razorpay_order_id === String(razorpay_order_id)
          ? { ...p, status: 'failed', failure_reason: 'Simulated UPI decline by user/VPA', updated_at: new Date().toISOString() }
          : p
      );
      fs.writeFileSync(path.join(dataDir, 'payments.json'), JSON.stringify(updated, null, 2));
      return res.status(400).json({
        success: false,
        verified: false,
        error: 'UPI transaction declined in test simulator. You can retry with success@razorpay.'
      });
    }

    const simPaymentId = `pay_sim_${crypto.randomBytes(6).toString('hex')}`;
    await markOrderPaymentPaid(orderIdStr, razorpay_order_id, simPaymentId, {
      razorpay_order_id,
      razorpay_payment_id: simPaymentId,
      upi_vpa: cleanUpi,
      provider: 'razorpay_upi_sandbox'
    });

    console.log(`💳 [Razorpay Sandbox] Verified UPI payment ${simPaymentId} for Order #${orderIdStr}`);
    return res.json({
      success: true,
      verified: true,
      mode: 'sandbox',
      orderId: orderIdStr,
      status: 'paid_verified',
      transactionRef: simPaymentId
    });
  } catch (err) {
    console.error('Razorpay verification error:', err);
    res.status(500).json({ error: 'Failed to verify Razorpay payment.' });
  }
});

// Server-side Payment Verification Callback (Protected: requires Staff Auth OR Gateway Signature)
app.post('/api/payments/verify', async (req, res) => {
  try {
    const token = extractBearerToken(req, 'x-staff-token');
    const staff = verifyStaffToken(token);
    const { orderId, paymentId, transactionRef, signature } = req.body;

    const isValidGatewaySignature = signature && signature === crypto.createHmac('sha256', STAFF_AUTH_SECRET).update(String(orderId)).digest('hex');
    if (!staff && !isValidGatewaySignature) {
      return res.status(401).json({ error: 'Unauthorized: Staff authentication or valid signature required for payment verification' });
    }

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID required for verification' });
    }

    const orderIdStr = String(orderId);
    const finalRef = transactionRef || `TXN-${Date.now()}`;
    await markOrderPaymentPaid(orderIdStr, paymentId, finalRef);

    console.log(`💳 [Payment] Verified payment for Order #${orderIdStr}`);
    res.json({
      success: true,
      verified: true,
      orderId: orderIdStr,
      status: 'paid_verified',
      transactionRef: finalRef
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify payment' });
  }
});

// Get Payment Details for an Order (Staff or Owning Customer Only)
app.get('/api/payments/:orderId', (req, res) => {
  try {
    const staffToken = extractBearerToken(req, 'x-staff-token');
    const staff = verifyStaffToken(staffToken);
    const custToken = extractBearerToken(req, 'x-customer-token');
    const customer = verifyCustomerToken(custToken);

    if (!staff && !customer) {
      return res.status(401).json({ error: 'Authentication required to view payment details.' });
    }

    const { orderId } = req.params;
    const paymentsList = readLocalBackup('payments.json');
    const payment = paymentsList.find(p => p.order_id === String(orderId));
    if (!payment) {
      return res.json({ success: true, payment: { order_id: orderId, status: 'pay_on_arrival' } });
    }

    if (!staff && customer) {
      const ownsPayment = (payment.customer_email && payment.customer_email.toLowerCase() === customer.email.toLowerCase());
      if (!ownsPayment) {
        return res.status(403).json({ error: 'Forbidden: You may only view your own payment records.' });
      }
    }

    res.json({ success: true, payment });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve payment record' });
  }
});

// =========================================================================
// CUSTOMER-SCOPED ORDERS & RESERVATIONS (Strict Per-User Isolation)
// =========================================================================
function isOwnedByCustomer(record, customer) {
  if (!record || !customer) return false;
  if (record.customer_id && String(record.customer_id) === String(customer.id)) return true;
  const recEmail = (record.customer_email || record.guest_email || '').toLowerCase().trim();
  const custEmail = (customer.email || '').toLowerCase().trim();
  return Boolean(!record.customer_id && recEmail && custEmail && recEmail === custEmail);
}

app.get('/api/customer/orders', requireCustomerAuth, async (req, res) => {
  try {
    const statusMap = getStatusMap();
    const deletedList = getDeletedOrders();
    const localOrders = readLocalBackup('orders.json');
    const mineMap = new Map();

    localOrders.forEach(o => {
      if (!o || !o.id) return;
      const idStr = String(o.id);
      if (deletedList.includes(idStr)) return;
      if (!isOwnedByCustomer(o, req.customerUser)) return;
      mineMap.set(idStr, { ...o, status: statusMap[idStr] || o.status || 'Pending Approval' });
    });

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('customer_email', req.customerUser.email)
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        data.forEach(supaO => {
          if (!supaO || !supaO.id) return;
          const idStr = String(supaO.id);
          if (deletedList.includes(idStr)) return;
          const local = mineMap.get(idStr) || {};
          mineMap.set(idStr, { ...supaO, ...local, status: statusMap[idStr] || local.status || supaO.status });
        });
      }
    } catch (e) {}

    return res.json(Array.from(mineMap.values()));
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve your orders.' });
  }
});

app.get('/api/customer/reservations', requireCustomerAuth, async (req, res) => {
  try {
    const resStatusMap = getResStatusMap();
    const deletedList = getDeletedRes();
    const localRes = readLocalBackup('reservations.json');
    const mine = [];

    localRes.forEach((r, idx) => {
      if (!r) return;
      const assignedId = String(r.id || `RES-${1000 + idx}`);
      const phoneKey = r.guest_phone ? `${r.guest_phone}_${r.reservation_date || ''}_${r.time_slot || ''}` : '';
      if (deletedList.includes(assignedId) || (phoneKey && deletedList.includes(phoneKey))) return;
      if (!isOwnedByCustomer(r, req.customerUser)) return;
      const effectiveStatus = resStatusMap[assignedId] || (phoneKey && resStatusMap[phoneKey]) || r.status || 'Pending Approval';
      mine.push({ ...r, id: assignedId, status: effectiveStatus });
    });

    return res.json(mine);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve your reservations.' });
  }
});

app.delete('/api/customer/orders/:id', requireCustomerAuth, async (req, res) => {
  try {
    const orderIdStr = String(req.params.id);
    const localOrders = readLocalBackup('orders.json');
    const target = localOrders.find(o => String(o.id) === orderIdStr);
    if (!target) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!isOwnedByCustomer(target, req.customerUser)) {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own orders.' });
    }
    addDeletedOrder(orderIdStr);
    const filtered = localOrders.filter(o => String(o.id) !== orderIdStr);
    fs.writeFileSync(path.join(dataDir, 'orders.json'), JSON.stringify(filtered, null, 2));
    try { await supabase.from('orders').delete().eq('id', orderIdStr); } catch (e) {}
    return res.json({ success: true, message: 'Order deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete order.' });
  }
});

app.delete('/api/customer/reservations/:id', requireCustomerAuth, async (req, res) => {
  try {
    const resIdStr = String(req.params.id);
    const localRes = readLocalBackup('reservations.json');
    const target = localRes.find(r => String(r.id) === resIdStr);
    if (!target) {
      return res.status(404).json({ error: 'Reservation not found.' });
    }
    if (!isOwnedByCustomer(target, req.customerUser)) {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own reservations.' });
    }
    addDeletedRes(resIdStr);
    const filtered = localRes.filter(r => String(r.id) !== resIdStr);
    fs.writeFileSync(path.join(dataDir, 'reservations.json'), JSON.stringify(filtered, null, 2));
    try { await supabase.from('reservations').delete().eq('id', resIdStr); } catch (e) {}
    return res.json({ success: true, message: 'Reservation deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete reservation.' });
  }
});

// Persistent status registry file paths
const statusMapPath = path.join(dataDir, 'order_statuses.json');
const resStatusMapPath = path.join(dataDir, 'reservation_statuses.json');
const deletedOrdersPath = path.join(dataDir, 'deleted_orders.json');
const deletedResPath = path.join(dataDir, 'deleted_reservations.json');

function getStatusMap() {
  try {
    if (fs.existsSync(statusMapPath)) return JSON.parse(fs.readFileSync(statusMapPath, 'utf8'));
  } catch (e) {}
  return {};
}

function saveStatusMap(id, status) {
  try {
    const map = getStatusMap();
    map[String(id)] = status;
    fs.writeFileSync(statusMapPath, JSON.stringify(map, null, 2));
  } catch (e) {}
}

function getResStatusMap() {
  try {
    if (fs.existsSync(resStatusMapPath)) return JSON.parse(fs.readFileSync(resStatusMapPath, 'utf8'));
  } catch (e) {}
  return {};
}

function saveResStatusMap(id, status) {
  try {
    const map = getResStatusMap();
    map[String(id)] = status;
    fs.writeFileSync(resStatusMapPath, JSON.stringify(map, null, 2));
  } catch (e) {}
}

function getDeletedOrders() {
  try {
    if (fs.existsSync(deletedOrdersPath)) return JSON.parse(fs.readFileSync(deletedOrdersPath, 'utf8'));
  } catch(e) {}
  return [];
}

function addDeletedOrder(id) {
  try {
    const list = getDeletedOrders();
    const idStr = String(id);
    if (!list.includes(idStr)) {
      list.push(idStr);
      fs.writeFileSync(deletedOrdersPath, JSON.stringify(list, null, 2));
    }
  } catch(e) {}
}

function getDeletedRes() {
  try {
    if (fs.existsSync(deletedResPath)) return JSON.parse(fs.readFileSync(deletedResPath, 'utf8'));
  } catch(e) {}
  return [];
}

function addDeletedRes(id) {
  try {
    const list = getDeletedRes();
    const idStr = String(id);
    if (!list.includes(idStr)) {
      list.push(idStr);
      fs.writeFileSync(deletedResPath, JSON.stringify(list, null, 2));
    }
  } catch(e) {}
}

app.get('/api/orders', requireStaffAuth, async (req, res) => {
  try {
    const statusMap = getStatusMap();
    const deletedList = getDeletedOrders();
    const localOrders = readLocalBackup('orders.json');
    
    // Index local orders by ID (filtering out deleted items)
    const mergedMap = new Map();
    localOrders.forEach(ord => {
      if (ord && ord.id) {
        const id = String(ord.id);
        if (deletedList.includes(id)) return;
        const effectiveStatus = statusMap[id] || ord.status || 'Pending Approval';
        mergedMap.set(id, { ...ord, status: effectiveStatus });
      }
    });

    // Also fetch from Supabase to capture any orders added out-of-band
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        data.forEach(supaOrd => {
          if (supaOrd && supaOrd.id) {
            const id = String(supaOrd.id);
            if (deletedList.includes(id)) return;
            // If local status map has an admin action (Approve/Decline/Ready/Complete), local ALWAYS wins!
            const effectiveStatus = statusMap[id] || (mergedMap.has(id) ? mergedMap.get(id).status : supaOrd.status);
            const local = mergedMap.get(id) || {};
            mergedMap.set(id, { ...supaOrd, ...local, status: effectiveStatus });
          }
        });
      }
    } catch (e) {
      console.warn('⚠️ [Orders] Supabase fetch fallback to local:', e.message);
    }

    const result = Array.from(mergedMap.values());
    // Keep local orders.json up to date
    fs.writeFileSync(path.join(dataDir, 'orders.json'), JSON.stringify(result, null, 2));
    return res.json(result);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.json(readLocalBackup('orders.json'));
  }
});

// =========================================================================
// 3. TABLE RESERVATIONS ENDPOINT (Deduplication + Clean Formatting)
// =========================================================================
app.post('/api/reservations', requireCustomerAuth, async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`res_${clientIp}`, 20, 60000)) {
      return res.status(429).json({ error: 'Reservation rate limit exceeded. Please wait a moment.' });
    }

    const { guestName, guestPhone, reservationDate, timeSlot, partySize, seatingArea, occasion, specialRequests, tableId, tableName } = req.body;
    const resolvedName = guestName || req.customerUser.name;
    const resolvedPhone = guestPhone || req.customerUser.phone;

    if (!resolvedName || !resolvedPhone) {
      return res.status(400).json({ error: 'Guest name and phone number are required.' });
    }

    const cleanGuestName = sanitizeString(resolvedName, 80);
    const cleanGuestPhone = sanitizeString(resolvedPhone, 30);

    // Deduplication key: same guest phone + date + timeSlot within 3 seconds
    const dedupeKey = `res_${cleanGuestPhone}_${reservationDate}_${timeSlot}`;
    if (isDuplicateSubmit(dedupeKey)) {
      console.log('⚠️ [Deduplication] Filtered out duplicate reservation call for:', cleanGuestName);
      return res.status(200).json({ success: true, message: 'Reservation already recorded.' });
    }

    // Clean, human-readable special requests text (stripping any residual code brackets)
    let cleanNotes = specialRequests ? sanitizeString(specialRequests.replace(/\[Casual Dinner\]\s*/gi, ''), 250) : '';
    const cleanRequests = [
      tableId ? `Assigned: Table ${sanitizeString(tableId, 10)} (${sanitizeString(tableName || tableId, 40)})` : '',
      occasion && occasion !== 'Casual Dinner' ? `Occasion: ${sanitizeString(occasion, 40)}` : '',
      cleanNotes
    ].filter(Boolean).join(' · ') || null;

    const cleanTableId = tableId ? sanitizeString(tableId, 60) : null;

    // Anti-Collision Check: Prevent double-booking a specific table for the same date & time slot
    if (cleanTableId) {
      const existingReservations = readLocalBackup('reservations.json');
      const hasConflict = existingReservations.some(r => {
        if (!r || !r.table_id || String(r.table_id) !== String(cleanTableId)) return false;
        if (r.reservation_date !== (reservationDate || new Date().toISOString().split('T')[0])) return false;
        if (r.time_slot !== timeSlot) return false;
        const s = (r.status || '').toLowerCase();
        // Ignore cancelled or declined bookings
        return !s.includes('decline') && !s.includes('cancel');
      });

      if (hasConflict) {
        return res.status(409).json({
          error: `Table ${cleanTableId} is already reserved for ${timeSlot} on this date. Please choose another table or time slot.`,
          conflict: true
        });
      }
    }

    const supabaseReservationRow = {
      id: 'RES-' + Math.floor(1000 + Math.random() * 9000),
      restaurant_id: req.body.restaurant_id || req.restaurantId,
      guest_name: cleanGuestName,
      guest_phone: cleanGuestPhone,
      reservation_date: sanitizeString(reservationDate || new Date().toISOString().split('T')[0], 30),
      time_slot: sanitizeString(timeSlot || '07:30 PM', 30),
      party_size: sanitizeString(partySize || '2 Guests', 30),
      seating_area: sanitizeString(seatingArea || 'Indoor Fine Dining', 50),
      table_id: cleanTableId,
      table_name: tableName ? sanitizeString(tableName, 50) : null,
      special_requests: cleanRequests,
      status: sanitizeString(req.body.status || 'Pending Approval', 40)
    };

    const newReservation = {
      ...supabaseReservationRow,
      customer_id: req.customerUser.id,
      guest_email: req.customerUser.email
    };

    saveLocalBackup('reservations.json', newReservation);

    // If specific table was reserved, update tables.json
    if (tableId && fs.existsSync(tablesPath)) {
      try {
        let tables = JSON.parse(fs.readFileSync(tablesPath, 'utf8'));
        tables = tables.map(t => {
          if (t.id === tableId) {
            return { ...t, status: 'reserved', currentGuest: `${cleanGuestName} (${partySize || '2 Guests'})` };
          }
          return t;
        });
        fs.writeFileSync(tablesPath, JSON.stringify(tables, null, 2));
      } catch (err) {
        console.warn('Failed to update table status on reservation:', err);
      }
    }

    // Sync to Supabase (ONLY ONCE)
    const { data, error } = await supabase
      .from('reservations')
      .insert([supabaseReservationRow])
      .select()
      .single();

    if (error) {
      console.warn('⚠️ [Supabase] Reservations notice:', error.message);
      return res.status(200).json({
        success: true,
        reservation: newReservation,
        syncedToSupabase: false,
        message: 'Reservation recorded safely into local backup.'
      });
    }

    console.log(`✅ [Supabase] Single reservation saved for: ${guestName} (${timeSlot})`);
    res.status(200).json({
      success: true,
      reservation: data || newReservation,
      syncedToSupabase: true
    });

  } catch (err) {
    console.error('Error in reservation:', err);
    res.status(500).json({ error: 'Failed to process table reservation.' });
  }
});

app.get('/api/reservations', requireStaffAuth, async (req, res) => {
  try {
    const resStatusMap = getResStatusMap();
    const deletedList = getDeletedRes();
    const localRes = readLocalBackup('reservations.json');
    const mergedMap = new Map();

    localRes.forEach((r, idx) => {
      if (!r) return;
      const assignedId = r.id || `RES-${1000 + idx}`;
      const idStr = String(assignedId);
      const phoneKey = r.guest_phone ? `${r.guest_phone}_${r.reservation_date || ''}_${r.time_slot || ''}` : '';

      if (
        deletedList.includes(idStr) || 
        (r.id && deletedList.includes(String(r.id))) ||
        (phoneKey && deletedList.includes(phoneKey))
      ) {
        return;
      }

      const effectiveStatus = resStatusMap[idStr] || (phoneKey && resStatusMap[phoneKey]) || r.status || 'Pending Approval';
      mergedMap.set(idStr, { ...r, id: assignedId, status: effectiveStatus });
    });

    try {
      const { data, error } = await supabase
        .from('reservations')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        data.forEach(supaR => {
          if (!supaR || !supaR.id) return;
          const idStr = String(supaR.id);
          const phoneKey = supaR.guest_phone ? `${supaR.guest_phone}_${supaR.reservation_date || ''}_${supaR.time_slot || ''}` : '';

          if (
            deletedList.includes(idStr) || 
            (phoneKey && deletedList.includes(phoneKey))
          ) {
            return;
          }

          const effectiveStatus = resStatusMap[idStr] || (phoneKey && resStatusMap[phoneKey]) || (mergedMap.has(idStr) ? mergedMap.get(idStr).status : supaR.status);
          const local = mergedMap.get(idStr) || {};
          mergedMap.set(idStr, { ...supaR, ...local, id: idStr, status: effectiveStatus });
        });
      }
    } catch (e) {}

    const result = Array.from(mergedMap.values());
    fs.writeFileSync(path.join(dataDir, 'reservations.json'), JSON.stringify(result, null, 2));
    return res.json(result);
  } catch (err) {
    res.json(readLocalBackup('reservations.json'));
  }
});

// =========================================================================
// ADMIN ENDPOINTS (Approval, Status Progress, and Sold Out Toggle)
// =========================================================================
app.post('/api/orders/:id/status', requireStaffAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });

    // 1. Save in dedicated status registry so it NEVER reverts
    saveStatusMap(id, status);

    // 2. Update orders.json
    const ordersPath = path.join(dataDir, 'orders.json');
    let ordersList = readLocalBackup('orders.json');
    let updatedOrder = null;
    let found = false;

    ordersList = ordersList.map(ord => {
      if (String(ord.id) === String(id)) {
        found = true;
        updatedOrder = { 
          ...ord, 
          status, 
          statusReason: reason || ord.statusReason || null,
          updatedAt: new Date().toISOString() 
        };
        return updatedOrder;
      }
      return ord;
    });

    if (!found) {
      updatedOrder = { 
        id, 
        status, 
        statusReason: reason || null,
        updatedAt: new Date().toISOString() 
      };
      ordersList.unshift(updatedOrder);
    }
    fs.writeFileSync(ordersPath, JSON.stringify(ordersList, null, 2));

    // 3. Attempt Supabase update
    try {
      await supabase.from('orders').update({ status }).eq('id', id);
    } catch(e) {}

    console.log(`✅ [Admin] Order #${id} status permanently set to: "${status}"${reason ? ` (Reason: ${reason})` : ''}`);
    res.json({ success: true, id, status, reason, order: updatedOrder });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

app.post('/api/reservations/:id/status', requireStaffAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });

    // 1. Save in dedicated status registry
    saveResStatusMap(id, status);

    // 2. Update reservations.json
    const resPath = path.join(dataDir, 'reservations.json');
    let resList = readLocalBackup('reservations.json');
    let updatedRes = null;
    let found = false;

    resList = resList.map((item, idx) => {
      if (String(item.id || idx) === String(id) || item.guest_phone === id) {
        found = true;
        updatedRes = { 
          ...item, 
          status, 
          statusReason: reason || item.statusReason || null,
          updatedAt: new Date().toISOString() 
        };
        return updatedRes;
      }
      return item;
    });

    if (!found) {
      updatedRes = { 
        id, 
        status, 
        statusReason: reason || null,
        updatedAt: new Date().toISOString() 
      };
      resList.unshift(updatedRes);
    }
    fs.writeFileSync(resPath, JSON.stringify(resList, null, 2));

    try {
      await supabase.from('reservations').update({ status }).eq('id', id);
    } catch(e) {}

    console.log(`✅ [Admin] Reservation #${id} status permanently set to: "${status}"${reason ? ` (Reason: ${reason})` : ''}`);
    res.json({ success: true, id, status, reason, reservation: updatedRes });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update reservation status.' });
  }
});

// =========================================================================
// DELETION & HISTORY CLEANUP ENDPOINTS (Admin & Customer)
// =========================================================================

// Delete an Order (Restricted to Management)
app.delete('/api/orders/:id', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  return handleOrderDelete(req, res);
});
app.post('/api/orders/:id/delete', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  return handleOrderDelete(req, res);
});

async function handleOrderDelete(req, res) {
  try {
    const { id } = req.params;
    const idStr = String(id);
    addDeletedOrder(idStr);

    // 1. Remove from orders.json
    const ordersPath = path.join(dataDir, 'orders.json');
    let ordersList = readLocalBackup('orders.json');
    ordersList = ordersList.filter(o => String(o.id) !== idStr);
    fs.writeFileSync(ordersPath, JSON.stringify(ordersList, null, 2));

    // 2. Remove from order_statuses.json if present
    try {
      const statusMap = getStatusMap();
      delete statusMap[idStr];
      fs.writeFileSync(statusMapPath, JSON.stringify(statusMap, null, 2));
    } catch(e) {}

    // 3. Remove from Supabase
    try {
      await supabase.from('orders').delete().eq('id', idStr);
    } catch(e) {}

    console.log(`🗑️ [Delete] Order #${idStr} permanently deleted from records.`);
    res.json({ success: true, id: idStr, message: `Order #${idStr} deleted successfully.` });
  } catch(err) {
    res.status(500).json({ error: 'Failed to delete order.' });
  }
}

// Clear all completed/declined orders (Restricted to Management)
app.post('/api/orders/clear-completed', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  try {
    const ordersPath = path.join(dataDir, 'orders.json');
    let ordersList = readLocalBackup('orders.json');
    const toDeleteIds = [];

    ordersList.forEach(o => {
      const s = (o.status || '').toLowerCase();
      if (s.includes('completed') || s.includes('served') || s.includes('decline') || s.includes('cancel')) {
        if (o.id) toDeleteIds.push(String(o.id));
      }
    });

    toDeleteIds.forEach(id => addDeletedOrder(id));
    ordersList = ordersList.filter(o => !toDeleteIds.includes(String(o.id)));
    fs.writeFileSync(ordersPath, JSON.stringify(ordersList, null, 2));

    for (const id of toDeleteIds) {
      try { await supabase.from('orders').delete().eq('id', id); } catch(e) {}
    }

    console.log(`🗑️ [Clear] Removed ${toDeleteIds.length} completed/declined orders.`);
    res.json({ success: true, count: toDeleteIds.length, deletedIds: toDeleteIds });
  } catch(err) {
    res.status(500).json({ error: 'Failed to clear completed orders.' });
  }
});

// Delete a Reservation (Restricted to Management)
app.delete('/api/reservations/:id', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  return handleResDelete(req, res);
});
app.post('/api/reservations/:id/delete', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  return handleResDelete(req, res);
});

async function handleResDelete(req, res) {
  try {
    const { id } = req.params;
    const idStr = String(id);
    const body = req.body || {};
    const { guestPhone, reservationDate, timeSlot, tableId } = body;

    addDeletedRes(idStr);

    const resPath = path.join(dataDir, 'reservations.json');
    let resList = readLocalBackup('reservations.json');
    
    // Find target reservation across multiple match strategies
    const targetIdx = resList.findIndex((r, idx) => {
      if (r.id && String(r.id) === idStr) return true;
      if (String(idx) === idStr) return true;
      if (idStr === `RES-${1000 + idx}`) return true;
      if (guestPhone && r.guest_phone === guestPhone) {
        if (!timeSlot || r.time_slot === timeSlot) return true;
      }
      return false;
    });

    let targetRes = targetIdx !== -1 ? resList[targetIdx] : null;

    if (targetRes) {
      if (targetRes.id) addDeletedRes(String(targetRes.id));
      if (targetRes.guest_phone) {
        addDeletedRes(`${targetRes.guest_phone}_${targetRes.reservation_date || ''}_${targetRes.time_slot || ''}`);
      }

      // Free table if holding one
      const tblId = targetRes.table_id || targetRes.tableId || tableId;
      if (tblId && fs.existsSync(tablesPath)) {
        try {
          let tables = JSON.parse(fs.readFileSync(tablesPath, 'utf8'));
          tables = tables.map(t => {
            if (t.id === tblId) return { ...t, status: 'available', currentGuest: null };
            return t;
          });
          fs.writeFileSync(tablesPath, JSON.stringify(tables, null, 2));
        } catch(e) {}
      }

      resList.splice(targetIdx, 1);
    } else {
      resList = resList.filter((r, idx) => {
        if (r.id && String(r.id) === idStr) return false;
        if (idStr === `RES-${1000 + idx}`) return false;
        if (guestPhone && r.guest_phone === guestPhone) return false;
        return true;
      });
    }

    fs.writeFileSync(resPath, JSON.stringify(resList, null, 2));

    if (guestPhone) {
      addDeletedRes(`${guestPhone}_${reservationDate || ''}_${timeSlot || ''}`);
    }

    // 2. Remove from reservation_statuses.json if present
    try {
      const map = getResStatusMap();
      delete map[idStr];
      if (targetRes && targetRes.id) delete map[String(targetRes.id)];
      fs.writeFileSync(resStatusMapPath, JSON.stringify(map, null, 2));
    } catch(e) {}

    // 3. Remove from Supabase
    try {
      if (targetRes && targetRes.id && typeof targetRes.id === 'number') {
        await supabase.from('reservations').delete().eq('id', targetRes.id);
      } else if (guestPhone) {
        await supabase.from('reservations').delete().eq('guest_phone', guestPhone);
      } else {
        await supabase.from('reservations').delete().eq('id', idStr);
      }
    } catch(e) {}

    console.log(`🗑️ [Delete] Reservation #${idStr} permanently deleted from records.`);
    return res.json({ success: true, id: idStr, message: `Reservation #${idStr} deleted successfully.` });
  } catch(err) {
    console.error('Error deleting reservation:', err);
    res.status(500).json({ error: 'Failed to delete reservation.' });
  }
}

// Clear all seated/completed/declined reservations (Restricted to Management)
app.post('/api/reservations/clear-completed', requireStaffRole(['manager', 'admin', 'general_manager']), async (req, res) => {
  try {
    const resPath = path.join(dataDir, 'reservations.json');
    let resList = readLocalBackup('reservations.json');
    const toDeleteIds = [];

    resList.forEach((r, idx) => {
      const s = (r.status || '').toLowerCase();
      if (s.includes('completed') || s.includes('seated') || s.includes('decline') || s.includes('cancel')) {
        const id = String(r.id || idx);
        toDeleteIds.push(id);
      }
    });

    toDeleteIds.forEach(id => addDeletedRes(id));
    resList = resList.filter((r, idx) => !toDeleteIds.includes(String(r.id || idx)));
    fs.writeFileSync(resPath, JSON.stringify(resList, null, 2));

    for (const id of toDeleteIds) {
      try { await supabase.from('reservations').delete().eq('id', id); } catch(e) {}
    }

    console.log(`🗑️ [Clear] Removed ${toDeleteIds.length} completed/declined reservations.`);
    res.json({ success: true, count: toDeleteIds.length, deletedIds: toDeleteIds });
  } catch(err) {
    res.status(500).json({ error: 'Failed to clear completed reservations.' });
  }
});

const soldOutPath = path.join(dataDir, 'sold_out.json');
app.get('/api/menu/sold-out', (req, res) => {
  try {
    if (fs.existsSync(soldOutPath)) {
      return res.json(JSON.parse(fs.readFileSync(soldOutPath, 'utf8')));
    }
  } catch(e) {}
  res.json([]);
});

app.post('/api/menu/toggle-sold-out', (req, res) => {
  try {
    const { dishId, isSoldOut } = req.body;
    let list = [];
    if (fs.existsSync(soldOutPath)) {
      list = JSON.parse(fs.readFileSync(soldOutPath, 'utf8'));
    }
    if (isSoldOut) {
      if (!list.includes(dishId)) list.push(dishId);
    } else {
      list = list.filter(id => id !== dishId);
    }
    fs.writeFileSync(soldOutPath, JSON.stringify(list, null, 2));
    console.log(`✅ [Admin] Dish #${dishId} sold-out status: ${isSoldOut}`);
    res.json({ success: true, soldOutIds: list });
  } catch(e) {
    res.status(500).json({ error: 'Failed to toggle dish availability' });
  }
});

// =========================================================================
// TABLE & SEATING INVENTORY ENDPOINTS
// =========================================================================
const tablesPath = path.join(dataDir, 'tables.json');
app.get('/api/tables', (req, res) => {
  try {
    if (fs.existsSync(tablesPath)) {
      return res.json(JSON.parse(fs.readFileSync(tablesPath, 'utf8')));
    }
  } catch(e) {}
  res.json([]);
});

app.post('/api/tables/status', (req, res) => {
  try {
    const { tableId, status, currentGuest } = req.body;
    if (!tableId || !status) {
      return res.status(400).json({ error: 'tableId and status are required' });
    }

    let tables = [];
    if (fs.existsSync(tablesPath)) {
      tables = JSON.parse(fs.readFileSync(tablesPath, 'utf8'));
    }

    tables = tables.map(t => {
      if (t.id === tableId) {
        return {
          ...t,
          status,
          currentGuest: currentGuest !== undefined ? currentGuest : (status === 'available' ? null : t.currentGuest)
        };
      }
      return t;
    });

    fs.writeFileSync(tablesPath, JSON.stringify(tables, null, 2));
    console.log(`✅ [Admin] Table ${tableId} status updated to: ${status}`);
    res.json({ success: true, tables });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update table status' });
  }
});

app.post('/api/tables/reset', (req, res) => {
  try {
    let tables = [];
    if (fs.existsSync(tablesPath)) {
      tables = JSON.parse(fs.readFileSync(tablesPath, 'utf8'));
    }

    tables = tables.map(t => ({
      ...t,
      status: 'available',
      currentGuest: null
    }));

    fs.writeFileSync(tablesPath, JSON.stringify(tables, null, 2));
    console.log(`✅ [Admin] All tables reset to available.`);
    res.json({ success: true, tables });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset tables' });
  }
});

// =========================================================================
// 4. REVIEWS ENDPOINT
// =========================================================================
app.post('/api/reviews', async (req, res) => {
  try {
    const { author, rating, text, location, platform } = req.body;
    if (!author || !text) {
      return res.status(400).json({ error: 'Author and review text are required.' });
    }

    const newReview = {
      author: author.trim(),
      rating: Number(rating || 5),
      text: text.trim(),
      location: location || 'Verified Diner',
      platform: platform || 'Website Review'
    };

    saveLocalBackup('reviews.json', newReview);

    const { data, error } = await supabase
      .from('reviews')
      .insert([newReview])
      .select()
      .single();

    if (error) {
      return res.json({ success: true, review: newReview, syncedToSupabase: false });
    }

    console.log(`✅ [Supabase] Review by ${author} saved!`);
    res.json({ success: true, review: data || newReview, syncedToSupabase: true });

  } catch (err) {
    res.status(500).json({ error: 'Failed to save review.' });
  }
});

// =========================================================================
// 5. NEWSLETTER & CONTACT ENDPOINTS
// =========================================================================
app.post('/api/newsletter', async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`news_${clientIp}`, 5, 60000)) {
      return res.status(429).json({ error: 'Too many subscription attempts. Please try again in 1 minute.' });
    }

    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address required.' });
    }

    const cleanEmail = sanitizeString(email, 100).toLowerCase();
    saveLocalBackup('newsletter.json', { email: cleanEmail });

    await supabase
      .from('newsletter_subscribers')
      .insert([{ email: cleanEmail }]);

    res.json({ success: true, message: 'Subscribed to Maison Aurelia Gastronomy Club!' });
  } catch (e) {
    res.json({ success: true, message: 'Subscribed locally!' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(`contact_${clientIp}`, 5, 60000)) {
      return res.status(429).json({ error: 'Too many contact messages. Please try again later.' });
    }

    const { name, phone, email, message } = req.body;
    const cleanInquiry = {
      name: sanitizeString(name, 80),
      phone: sanitizeString(phone, 30),
      email: sanitizeString(email, 100),
      message: sanitizeString(message, 1000)
    };

    saveLocalBackup('contact.json', cleanInquiry);

    await supabase.from('contact_inquiries').insert([cleanInquiry]);

    res.json({ success: true, message: 'Thank you! Your message has been received.' });
  } catch (e) {
    res.json({ success: true, message: 'Message recorded!' });
  }
});

// Serve compiled frontend production build (dist/) when available with aggressive caching
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, {
    maxAge: '1y',
    immutable: true,
    setHeaders: (res, filePath) => {
      // Don't cache index.html long-term so users always get new updates instantly
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    }
  }));

  app.get('{*path}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Maison Aurelia Backend API running on http://0.0.0.0:${PORT}`);
  console.log(`📡 Connected to Supabase Project: ${supabaseUrl}`);
});
