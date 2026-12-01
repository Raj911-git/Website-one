import React, { useState, useEffect, useRef } from 'react';
import { 
  ShoppingBag, 
  Clock, 
  Calendar, 
  Users, 
  CheckCircle2, 
  XCircle, 
  ChefHat, 
  Flame, 
  Sparkles, 
  Phone, 
  MapPin, 
  Printer, 
  RefreshCw, 
  Search, 
  AlertCircle, 
  Check, 
  X, 
  ArrowLeft, 
  DollarSign, 
  UtensilsCrossed, 
  Lock, 
  Unlock, 
  Volume2, 
  VolumeX,
  ExternalLink,
  MessageSquare,
  Trash2,
  Sliders,
  Store,
  Palette,
  Save,
  TrendingUp,
  BarChart3,
  Award,
  PieChart,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  fetchOrdersFromBackend, 
  fetchReservationsFromBackend, 
  updateOrderStatusInBackend, 
  updateReservationStatusInBackend,
  fetchSoldOutDishes,
  toggleDishSoldOut,
  fetchTablesFromBackend,
  updateTableStatusInBackend,
  resetAllTablesInBackend,
  deleteOrderFromBackend,
  deleteReservationFromBackend,
  clearCompletedOrdersFromBackend,
  clearCompletedReservationsFromBackend,
  fetchRestaurantConfig,
  saveRestaurantConfig,
  fetchRestaurantAnalytics,
  setAuthToken
} from '../lib/api';
import { useRestaurantConfig } from '../config/RestaurantConfigContext';
import { DISHES } from '../data/dishes';

export default function AdminPanel({ onExitAdmin, onToggleSoldOutDish, soldOutDishIds = [] }) {
  const { config: restaurantConfig, updateConfig: updateRestaurantConfig } = useRestaurantConfig();
  
  // Tenant Profile Settings State
  const [profileForm, setProfileForm] = useState(() => ({
    name: restaurantConfig.name || 'Maison Aurelia',
    subtitle: restaurantConfig.subtitle || 'Grand Dining, Rooftop Lounge & Luxury Suites',
    tagline: restaurantConfig.tagline || 'Where Epicurean Mastery Meets Grand Hospitality',
    phone: restaurantConfig.contact?.phone || '+1 (800) 888-AURELIA',
    email: restaurantConfig.contact?.email || 'concierge@maisonaurelia.com',
    address: restaurantConfig.contact?.address || '74 Royal Promenade, Luxury Hotel District',
    city: restaurantConfig.contact?.city || 'Metropolis',
    openTime: restaurantConfig.hours?.open || '10:00 AM',
    closeTime: restaurantConfig.hours?.close || '10:30 PM',
    kitchenCloses: restaurantConfig.hours?.kitchenCloses || '10:00 PM',
    currency: restaurantConfig.currency || '₹',
    primaryColor: restaurantConfig.branding?.primaryColor || '#C05800',
    backgroundColor: restaurantConfig.branding?.backgroundColor || '#0F0904'
  }));
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configSaveSuccess, setConfigSaveSuccess] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevPendingCountRef = useRef(0);

  // Play Kitchen Audio Chime using Web Audio API (zero audio file dependencies)
  const playKitchenChime = () => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc1.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

      osc2.frequency.setValueAtTime(440, ctx.currentTime); // A4
      osc2.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.6);
      osc2.stop(ctx.currentTime + 0.6);
    } catch (e) {
      console.warn('Audio chime notice:', e);
    }
  };

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pinError, setPinError] = useState('');
  const [staffUser, setStaffUser] = useState(null); // { username, role, fullName }
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active admin tab
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'reservations' | 'tables' | 'menu' | 'settings' | 'analytics'
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Load analytics when analytics tab is opened
  useEffect(() => {
    if (activeTab === 'analytics') {
      setIsLoadingAnalytics(true);
      fetchRestaurantAnalytics()
        .then(data => {
          if (data) setAnalyticsData(data);
        })
        .finally(() => setIsLoadingAnalytics(false));
    }
  }, [activeTab]);

  // Data state
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [soldOutIds, setSoldOutIds] = useState(soldOutDishIds);
  const [isLoading, setIsLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  // Date Selector State (Defaults to 'today' so each day starts from fresh)
  const [dateFilter, setDateFilter] = useState('today'); // 'today' | 'yesterday' | 'tomorrow' | 'upcoming' | 'custom' | 'all'
  const datePickerInputRef = useRef(null);
  const [customDate, setCustomDate] = useState(() => {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });

  // Table filter state
  const [tableFilter, setTableFilter] = useState('all'); // 'all' | 'available' | 'reserved' | 'occupied' | 'blocked'

  // Filters
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'pending' | 'cooking' | 'ready' | 'completed' | 'declined'
  const [resFilter, setResFilter] = useState('all'); // 'all' | 'pending' | 'confirmed' | 'completed'
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState('all');
  const [pendingActionIds, setPendingActionIds] = useState(new Set());
  const [invoiceModalOrder, setInvoiceModalOrder] = useState(null);
  const [invoiceSlipType, setInvoiceSlipType] = useState('bill'); // 'bill' | 'kot'

  // Load live data
  const loadData = async () => {
    try {
      const [fetchedOrders, fetchedReservations, fetchedSoldOut, fetchedTables] = await Promise.all([
        fetchOrdersFromBackend(),
        fetchReservationsFromBackend(),
        fetchSoldOutDishes(),
        fetchTablesFromBackend()
      ]);
      
      // Merge fetched orders while protecting any order currently being acted upon
      if (Array.isArray(fetchedOrders)) {
        setOrders(prev => {
          return fetchedOrders.map(fOrd => {
            const inFlight = prev.find(p => String(p.id) === String(fOrd.id));
            if (inFlight && pendingActionIds.has(String(inFlight.id))) {
              return { ...fOrd, status: inFlight.status };
            }
            return fOrd;
          });
        });
      }

      if (Array.isArray(fetchedReservations)) {
        setReservations(prev => {
          return fetchedReservations.map((fRes, i) => {
            const key = String(fRes.id || `RES-${1000 + i}`);
            const inFlight = prev.find((p, pi) => String(p.id || `RES-${1000 + pi}`) === key);
            const resObj = { ...fRes, id: fRes.id || `RES-${1000 + i}` };
            if (inFlight && pendingActionIds.has(key)) {
              return { ...resObj, status: inFlight.status };
            }
            return resObj;
          });
        });
      }

      if (Array.isArray(fetchedSoldOut)) setSoldOutIds(fetchedSoldOut);
      if (Array.isArray(fetchedTables)) setTables(fetchedTables);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
      const interval = setInterval(loadData, 10000); // Poll every 10 seconds for live kitchen updates
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, pendingActionIds]);

  // Secure exit handler (clears session token from memory)
  const handleExitAdmin = () => {
    setAuthToken('');
    if (onExitAdmin) onExitAdmin();
  };

  // Handle ESC key to exit admin panel cleanly
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleExitAdmin();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExitAdmin]);

  // Handle alphanumeric password verification & multi-role staff authentication
  const handlePinSubmit = async (e) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setIsLoggingIn(true);
    setPinError('');

    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pinInput.trim(), pin: pinInput.trim() })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (data.token) {
          setAuthToken(data.token);
        }
        setIsAuthenticated(true);
        setStaffUser(data.user);
        setPinError('');
        // Automatically open kitchen view for kitchen staff
        if (data.user?.role === 'kitchen_staff') {
          setActiveTab('orders');
        }
      } else {
        setPinError(data.error || 'Invalid staff password. Access denied.');
      }
    } catch (err) {
      setPinError('Authentication service unreachable. Please check connection.');
    } finally {
      setIsLoggingIn(false);
      setPinInput('');
    }
  };

  // Status changers with instant optimistic update & in-flight protection
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const idStr = String(orderId);
    setPendingActionIds(prev => new Set(prev).add(idStr));
    
    // Instant optimistic update
    setOrders(prev => prev.map(ord => String(ord.id) === idStr ? { ...ord, status: newStatus } : ord));
    
    try {
      await updateOrderStatusInBackend(orderId, newStatus);
    } catch (e) {
      console.error('Failed to update order status:', e);
    } finally {
      setTimeout(() => {
        setPendingActionIds(prev => {
          const next = new Set(prev);
          next.delete(idStr);
          return next;
        });
      }, 3500);
    }
  };

  const handleUpdateResStatus = async (resId, newStatus) => {
    const idStr = String(resId);
    setPendingActionIds(prev => new Set(prev).add(idStr));

    setReservations(prev => prev.map((res, i) => String(res.id || i) === idStr ? { ...res, status: newStatus } : res));
    try {
      await updateReservationStatusInBackend(resId, newStatus);
    } catch (e) {
      console.error('Failed to update reservation status:', e);
    } finally {
      setTimeout(() => {
        setPendingActionIds(prev => {
          const next = new Set(prev);
          next.delete(idStr);
          return next;
        });
      }, 3500);
    }
  };

  // Sold out toggler
  const handleToggleSoldOut = async (dishId) => {
    const isCurrentlySoldOut = soldOutIds.includes(dishId);
    const updated = isCurrentlySoldOut 
      ? soldOutIds.filter(id => id !== dishId)
      : [...soldOutIds, dishId];
    
    setSoldOutIds(updated);
    if (onToggleSoldOutDish) onToggleSoldOutDish(dishId, !isCurrentlySoldOut);
    await toggleDishSoldOut(dishId, !isCurrentlySoldOut);
  };

  // Table status updater
  const handleUpdateTableStatus = async (tableId, newStatus, guestName) => {
    setTables(prev => prev.map(t => {
      if (t.id === tableId) {
        return {
          ...t,
          status: newStatus,
          currentGuest: guestName !== undefined ? guestName : (newStatus === 'available' ? null : t.currentGuest)
        };
      }
      return t;
    }));

    try {
      await updateTableStatusInBackend(tableId, newStatus, guestName);
    } catch (e) {
      console.error('Failed to update table status:', e);
    }
  };

  const handleResetTables = async () => {
    if (window.confirm('Reset all 10 dining tables to "Available" for the new shift?')) {
      setTables(prev => prev.map(t => ({ ...t, status: 'available', currentGuest: null })));
      try {
        await resetAllTablesInBackend();
      } catch (e) {
        console.error('Failed to reset tables:', e);
      }
    }
  };

  // Delete an order permanently
  const handleDeleteOrder = async (orderId) => {
    if (window.confirm(`Permanently delete Order #${orderId} from records?`)) {
      setOrders(prev => prev.filter(o => String(o.id) !== String(orderId)));
      try {
        await deleteOrderFromBackend(orderId);
      } catch(e) {
        console.error('Failed to delete order:', e);
      }
    }
  };

  const handleClearCompletedOrders = async () => {
    if (window.confirm('Delete all completed and declined orders from records?')) {
      setOrders(prev => prev.filter(o => {
        const s = (o.status || '').toLowerCase();
        return !s.includes('completed') && !s.includes('served') && !s.includes('decline') && !s.includes('cancel');
      }));
      try {
        await clearCompletedOrdersFromBackend();
      } catch(e) {}
    }
  };

  // Delete a reservation permanently
  const handleDeleteReservation = async (resId, targetRes = null) => {
    if (window.confirm(`Permanently delete Reservation #${resId} from records?`)) {
      setReservations(prev => prev.filter((r, i) => {
        const id = String(r.id || `RES-${1000 + i}`);
        if (id === String(resId)) return false;
        if (targetRes && r.guest_phone === targetRes.guest_phone && r.reservation_date === targetRes.reservation_date && r.time_slot === targetRes.time_slot) {
          return false;
        }
        return true;
      }));
      try {
        await deleteReservationFromBackend(resId, targetRes);
      } catch(e) {
        console.error('Failed to delete reservation:', e);
      }
    }
  };

  const handleClearCompletedReservations = async () => {
    if (window.confirm('Delete all seated/completed and declined reservations from records?')) {
      setReservations(prev => prev.filter(r => {
        const s = (r.status || '').toLowerCase();
        return !s.includes('completed') && !s.includes('seated') && !s.includes('decline') && !s.includes('cancel');
      }));
      try {
        await clearCompletedReservationsFromBackend();
      } catch(e) {}
    }
  };

  // =========================================================================
  // DATE FILTERING HELPER (Local Date String YYYY-MM-DD)
  // =========================================================================
  const getLocalDateString = (d) => {
    if (!d) return '';
    if (typeof d === 'string') {
      const trimmed = d.trim();
      const isoMatch = trimmed.match(/\b(\d{4}-\d{2}-\d{2})\b/);
      if (isoMatch) return isoMatch[1];
      const parsed = new Date(trimmed);
      if (!isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, '0');
        const day = String(parsed.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      }
      return trimmed.slice(0, 10);
    }
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const now = new Date();
  const todayStr = getLocalDateString(now);

  const yesterdayObj = new Date();
  yesterdayObj.setDate(yesterdayObj.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterdayObj);

  const tomorrowObj = new Date();
  tomorrowObj.setDate(tomorrowObj.getDate() + 1);
  const tomorrowStr = getLocalDateString(tomorrowObj);

  const getTargetDateString = () => {
    if (dateFilter === 'today') return todayStr;
    if (dateFilter === 'yesterday') return yesterdayStr;
    if (dateFilter === 'tomorrow') return tomorrowStr;
    if (dateFilter === 'custom') return customDate;
    return null; // 'all' or 'upcoming'
  };

  const getOrderEffectiveDate = (order) => {
    if (!order) return todayStr;
    const stamp = order.receivedAt || order.created_at || order.placedAt;
    if (stamp) {
      const stampDate = getLocalDateString(stamp);
      if (stampDate) return stampDate;
    }
    const od = (order.order_date || order.orderDate || '').trim();
    if (od) {
      const lower = od.toLowerCase();
      if (lower.includes('today')) return todayStr;
      if (lower.includes('yesterday')) return yesterdayStr;
      if (lower.includes('tomorrow')) return tomorrowStr;
      const parsed = getLocalDateString(od);
      if (parsed) return parsed;
    }
    return todayStr;
  };

  const isOrderInDate = (order) => {
    if (dateFilter === 'all') return true;
    const orderDateStr = getOrderEffectiveDate(order);
    if (dateFilter === 'upcoming') {
      return orderDateStr >= todayStr;
    }
    const target = getTargetDateString();
    if (!target) return true;
    return orderDateStr === target;
  };

  const getReservationEffectiveDate = (res) => {
    if (!res) return todayStr;
    const rd = (res.reservation_date || res.reservationDate || '').trim();
    if (rd) {
      const lower = rd.toLowerCase();
      if (lower.includes('today')) return todayStr;
      if (lower.includes('yesterday')) return yesterdayStr;
      if (lower.includes('tomorrow')) return tomorrowStr;
      const parsed = getLocalDateString(rd);
      if (parsed) return parsed;
    }
    const stamp = res.receivedAt || res.created_at;
    if (stamp) {
      const stampDate = getLocalDateString(stamp);
      if (stampDate) return stampDate;
    }
    return todayStr;
  };

  const isReservationInDate = (res) => {
    if (dateFilter === 'all') return true;
    const resDateStr = getReservationEffectiveDate(res);
    if (dateFilter === 'upcoming') {
      return resDateStr >= todayStr;
    }
    const target = getTargetDateString();
    if (!target) return true;
    return resDateStr === target;
  };

  // Orders and reservations filtered by selected DATE
  const dateFilteredOrders = orders.filter(isOrderInDate);
  const dateFilteredReservations = reservations.filter(isReservationInDate);

  // Helper stats (Date-sensitive so each morning starts fresh)
  const isChef = staffUser?.role === 'kitchen_staff';

  const readyOrdersCount = dateFilteredOrders.filter(o => {
    const s = (o.status || '').toLowerCase();
    return s.includes('ready');
  }).length;

  // Guard chef to only allowed tabs ('orders' or 'menu')
  useEffect(() => {
    if (isChef && activeTab !== 'orders' && activeTab !== 'menu') {
      setActiveTab('orders');
    }
  }, [isChef, activeTab]);

  const pendingOrdersCount = dateFilteredOrders.filter(o => {
    const s = (o.status || '').toLowerCase();
    return s.includes('pending') || s.includes('inquiry');
  }).length;

  const cookingOrdersCount = dateFilteredOrders.filter(o => {
    const s = (o.status || '').toLowerCase();
    return s.includes('cooking') || s.includes('preparing') || s.includes('approved');
  }).length;

  const pendingResCount = dateFilteredReservations.filter(r => {
    const s = (r.status || '').toLowerCase();
    return s.includes('pending') || !r.status;
  }).length;

  // Cross-date pending notifications (pending orders & reservations on OTHER dates outside current filter)
  const otherDatePendingOrders = orders.filter(o => {
    const s = (o.status || '').toLowerCase();
    return (s.includes('pending') || s.includes('inquiry')) && !isOrderInDate(o);
  });

  const otherDatePendingReservations = reservations.filter(r => {
    const s = (r.status || '').toLowerCase();
    return (s.includes('pending') || !r.status) && !isReservationInDate(r);
  });

  // Trigger chime when a new pending order or table request arrives
  useEffect(() => {
    const totalPending = pendingOrdersCount + otherDatePendingOrders.length + pendingResCount + otherDatePendingReservations.length;
    if (prevPendingCountRef.current !== undefined && totalPending > prevPendingCountRef.current) {
      playKitchenChime();
    }
    prevPendingCountRef.current = totalPending;
  }, [pendingOrdersCount, otherDatePendingOrders.length, pendingResCount, otherDatePendingReservations.length]);

  // Group other-date pending requests by date string for one-click jump buttons
  const otherDatePendingMap = new Map();
  otherDatePendingReservations.forEach(r => {
    const d = getReservationEffectiveDate(r) || todayStr;
    const entry = otherDatePendingMap.get(d) || { date: d, orders: 0, reservations: 0 };
    entry.reservations += 1;
    otherDatePendingMap.set(d, entry);
  });
  otherDatePendingOrders.forEach(o => {
    const d = getOrderEffectiveDate(o) || todayStr;
    const entry = otherDatePendingMap.get(d) || { date: d, orders: 0, reservations: 0 };
    entry.orders += 1;
    otherDatePendingMap.set(d, entry);
  });
  const otherDatePendingList = Array.from(otherDatePendingMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  const totalRevenue = dateFilteredOrders
    .filter(o => {
      const s = (o.status || '').toLowerCase();
      return !s.includes('decline') && !s.includes('cancel');
    })
    .reduce((sum, o) => sum + Number(o.grand_total || o.grandTotal || 0), 0);

  // Table inventory stats
  const availableTablesCount = tables.filter(t => t.status === 'available').length;
  const reservedTablesCount = tables.filter(t => t.status === 'reserved').length;
  const occupiedTablesCount = tables.filter(t => t.status === 'occupied').length;
  const blockedTablesCount = tables.filter(t => t.status === 'blocked').length;

  // Filtered lists for tabs
  const filteredOrders = dateFilteredOrders.filter(order => {
    const s = (order.status || '').toLowerCase();
    if (orderFilter === 'pending') return s.includes('pending') || s.includes('inquiry');
    if (orderFilter === 'cooking') return s.includes('cooking') || s.includes('approved') || s.includes('preparing');
    if (orderFilter === 'ready') return s.includes('ready');
    if (orderFilter === 'completed') return s.includes('completed') || s.includes('served');
    if (orderFilter === 'declined') return s.includes('decline') || s.includes('cancel');
    return true;
  });

  const filteredReservations = dateFilteredReservations.filter(res => {
    const s = (res.status || '').toLowerCase();
    if (resFilter === 'pending') return s.includes('pending') || !res.status;
    if (resFilter === 'confirmed') return s.includes('confirm') || s.includes('approved');
    if (resFilter === 'completed') return s.includes('seated') || s.includes('complete');
    return true;
  });

  const filteredTables = tables.filter(table => {
    if (tableFilter === 'available') return table.status === 'available';
    if (tableFilter === 'reserved') return table.status === 'reserved';
    if (tableFilter === 'occupied') return table.status === 'occupied';
    if (tableFilter === 'blocked') return table.status === 'blocked';
    return true;
  });

  const filteredDishes = DISHES.filter(dish => {
    const matchesSearch = dish.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
                          dish.category.toLowerCase().includes(menuSearch.toLowerCase());
    const matchesCat = menuCatFilter === 'all' || dish.category.toLowerCase() === menuCatFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  // Helper parser for items in invoice and KOT
  const parseAdminItems = (rawItems) => {
    if (Array.isArray(rawItems)) {
      return rawItems.map(item => ({
        name: item.name || item.dish || 'Special Dish',
        quantity: Number(item.quantity || item.qty || 1),
        price: Number(item.price || 0),
        total: item.total || (Number(item.price || 0) * Number(item.quantity || item.qty || 1))
      }));
    }
    if (typeof rawItems === 'string') {
      return rawItems.split('·').map(part => {
        const trimmed = part.trim();
        const match = trimmed.match(/^(\d+)x\s+(.+?)(?:\s+\(₹?(\d+)\))?$/);
        if (match) {
          const qty = Number(match[1]);
          const name = match[2].trim();
          const total = match[3] ? Number(match[3]) : 0;
          const price = qty > 0 ? Math.round(total / qty) : total;
          return { name, quantity: qty, price, total };
        }
        return { name: trimmed, quantity: 1, price: 0, total: 0 };
      });
    }
    return [];
  };

  // Open Invoice / KOT Modal
  const handlePrintKOT = (order) => {
    setInvoiceModalOrder(order);
  };

  // =========================================================================
  // VIEW 1: PIN AUTHENTICATION SCREEN
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4 selection:bg-rust-500 selection:text-white relative">
        {/* Floating Top-Left Back Button */}
        <button
          type="button"
          onClick={handleExitAdmin}
          className="fixed top-5 left-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest-900/95 hover:bg-forest-800 text-cream-50 text-xs font-bold shadow-2xl border-2 border-rust-500/80 backdrop-blur-md transition-all cursor-pointer hover:scale-105 active:scale-95"
        >
          <ArrowLeft size={16} className="text-rust-400" />
          <span>← Back to Customer Website</span>
        </button>

        <div className="bg-stone-900 border border-stone-800 rounded-3xl p-8 sm:p-10 max-w-md w-full shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-forest-900/80 border border-forest-700 text-rust-400 flex items-center justify-center mx-auto shadow-inner">
            <Lock size={30} />
          </div>

          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase text-rust-400 bg-forest-950 px-3 py-1 rounded-full border border-forest-800">
              Staff & Operations Portal
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-cream-50 mt-2">
              Maison Aurelia Executive Ops
            </h1>
            <p className="text-stone-400 text-xs mt-1">
              Restricted access to live kitchen display, order approvals, and table management.
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  maxLength={64}
                  autoFocus
                  autoComplete="current-password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter Staff Password"
                  className="w-full text-center tracking-[0.15em] text-base sm:text-lg font-bold py-3.5 pl-4 pr-11 rounded-xl bg-stone-950 border border-stone-700 text-cream-50 placeholder-stone-500 placeholder:tracking-normal placeholder:font-medium focus:outline-none focus:border-rust-500 focus:ring-1 focus:ring-rust-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-cream-100 p-1 transition cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {pinError && (
                <p className="text-xs text-rose-400 mt-2 font-medium flex items-center justify-center gap-1">
                  <AlertCircle size={13} />
                  <span>{pinError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn || !pinInput.trim()}
              className="w-full py-3.5 rounded-xl bg-rust-600 hover:bg-rust-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider shadow-lg transition active:scale-95 cursor-pointer"
            >
              {isLoggingIn ? 'Verifying Credentials...' : 'Unlock Operations Panel'}
            </button>

            <button
              type="button"
              onClick={handleExitAdmin}
              className="w-full py-3 rounded-xl border border-stone-700 bg-stone-800/80 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ArrowLeft size={14} className="text-rust-400" />
              <span>Cancel & Return to Website</span>
            </button>
          </form>

          <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-xs">
            <span className="text-stone-500 text-[11px] flex items-center gap-1.5">
              <Lock size={12} className="text-emerald-500" />
              <span>Authorized Staff Only</span>
            </span>
            <button
              type="button"
              onClick={handleExitAdmin}
              className="text-rust-400 hover:text-rust-300 font-bold flex items-center gap-1 transition cursor-pointer underline underline-offset-2"
            >
              <span>Back to Website →</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: FULL RESTAURANT OPERATIONS & KITCHEN ADMIN PANEL
  // =========================================================================
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans">
      
      {/* Top Admin Bar */}
      <header className="bg-stone-900 border-b border-stone-800 sticky top-0 z-40 px-4 sm:px-6 lg:px-8 py-3.5 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-stone-900 border flex items-center justify-center font-bold text-lg shadow-sm ${
              isChef ? 'border-amber-500/70 text-amber-300' : 'border-amber-500/50 text-amber-300 font-cinzel'
            }`}>
              {isChef ? <ChefHat size={22} className="text-amber-400" /> : 'A'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-cinzel font-bold text-cream-50 text-base sm:text-lg tracking-wider">
                  {isChef ? 'KITCHEN DISPLAY (KDS)' : 'MAISON AURELIA OPS'}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                  isChef ? 'bg-amber-950 text-amber-400 border-amber-800' : 'bg-emerald-950 text-emerald-400 border-emerald-800'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full animate-ping ${isChef ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                  {isChef ? 'Station Active' : 'Live Operations'}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                {isChef ? 'Executive Chef Station · Real-time Cooking Line & 86\'d Availability' : 'Grand Dining & Luxury Suites · Order & Reservation Concierge'}
              </p>
            </div>
          </div>

          {/* Action pills */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={loadData}
              disabled={isLoading}
              title="Refresh live orders"
              className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition border border-stone-700 cursor-pointer"
            >
              <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleExitAdmin}
              className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 active:scale-95 text-cream-100 text-xs font-bold flex items-center gap-2 transition border-2 border-rust-500/80 shadow-md cursor-pointer hover:border-rust-400"
            >
              <ArrowLeft size={15} className="text-rust-400" />
              <span>Exit Admin · Customer Website</span>
            </button>

            {/* Staff Role Badge */}
            {staffUser && (
              <span className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-semibold ${
                isChef 
                  ? 'bg-amber-950/40 border-amber-700/60 text-amber-300' 
                  : 'bg-stone-800 border-stone-700 text-stone-300'
              }`}>
                {isChef ? <ChefHat size={13} className="text-amber-400" /> : <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                <span>{staffUser.fullName}</span>
                <span className="text-[10px] text-rust-400 uppercase font-mono">({isChef ? 'KITCHEN KDS' : 'MANAGER'})</span>
              </span>
            )}

            {/* Kitchen Chime Audio Toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled(prev => !prev)}
              className={`p-2 rounded-xl text-xs transition border cursor-pointer ${
                soundEnabled 
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                  : 'bg-stone-800 text-stone-500 border-stone-700'
              }`}
              title={soundEnabled ? 'Kitchen order chime is ON (Click to mute)' : 'Kitchen order chime is MUTED (Click to enable)'}
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>

            <button
              onClick={() => {
                setAuthToken('');
                setIsAuthenticated(false);
              }}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white text-xs transition border border-stone-700"
              title="Lock Admin Panel"
            >
              <Lock size={14} />
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* Date Selector & Shift Filter Bar */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-cream-200 uppercase tracking-wider flex items-center gap-1.5 mr-1">
              <Calendar size={15} className="text-rust-400" />
              <span>Shift Day:</span>
            </span>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setDateFilter('today')}
                className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  dateFilter === 'today'
                    ? 'bg-rust-600 text-white shadow-xs'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                }`}
              >
                <span>📅 Today (Fresh Shift)</span>
                {dateFilter === 'today' && <span className="w-1.5 h-1.5 rounded-full bg-cream-50 animate-pulse" />}
              </button>

              <button
                type="button"
                onClick={() => setDateFilter('yesterday')}
                className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                  dateFilter === 'yesterday'
                    ? 'bg-rust-600 text-white shadow-xs'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                }`}
              >
                <span>⏪ Yesterday</span>
              </button>

              <button
                type="button"
                onClick={() => setDateFilter('tomorrow')}
                className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                  dateFilter === 'tomorrow'
                    ? 'bg-rust-600 text-white shadow-xs'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                }`}
              >
                <span>⏩ Tomorrow</span>
              </button>

              <button
                type="button"
                onClick={() => setDateFilter('upcoming')}
                className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                  dateFilter === 'upcoming'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                }`}
                title="View today and all upcoming future bookings"
              >
                <span>✨ Upcoming</span>
              </button>

              <div 
                onClick={() => {
                  setDateFilter('custom');
                  try { datePickerInputRef.current?.showPicker(); } catch(e) { datePickerInputRef.current?.focus(); }
                }}
                className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1 border transition cursor-pointer ${
                  dateFilter === 'custom' 
                    ? 'bg-stone-800 border-rust-500 shadow-xs' 
                    : 'bg-stone-800 hover:bg-stone-750 border-stone-700'
                }`}
              >
                <span className={`text-[11px] font-medium ${dateFilter === 'custom' ? 'text-rust-400 font-bold' : 'text-stone-400'}`}>
                  Pick Date:
                </span>
                <input
                  ref={datePickerInputRef}
                  type="date"
                  value={customDate}
                  onClick={(e) => e.stopPropagation()}
                  onFocus={() => setDateFilter('custom')}
                  onChange={(e) => {
                    if (e.target.value) {
                      setCustomDate(e.target.value);
                      setDateFilter('custom');
                    }
                  }}
                  style={{ colorScheme: 'dark' }}
                  className={`bg-transparent text-xs font-semibold focus:outline-none cursor-pointer ${
                    dateFilter === 'custom' ? 'text-rust-300 font-bold' : 'text-stone-300'
                  }`}
                />
              </div>

              <button
                type="button"
                onClick={() => setDateFilter('all')}
                className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                  dateFilter === 'all'
                    ? 'bg-rust-600 text-white shadow-xs'
                    : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                }`}
              >
                <span>🌐 All Time</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-stone-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-medium text-stone-300">
              {dateFilter === 'today' && `Viewing Today's Fresh Shift (${todayStr}) · ${dateFilteredOrders.length} Orders, ${dateFilteredReservations.length} Bookings`}
              {dateFilter === 'yesterday' && `Viewing Yesterday's Shift (${yesterdayStr}) · ${dateFilteredOrders.length} Orders, ${dateFilteredReservations.length} Bookings`}
              {dateFilter === 'tomorrow' && `Viewing Tomorrow's Shift (${tomorrowStr}) · ${dateFilteredOrders.length} Orders, ${dateFilteredReservations.length} Bookings`}
              {dateFilter === 'upcoming' && `Viewing All Upcoming Future Shifts (From ${todayStr}) · ${dateFilteredOrders.length} Orders, ${dateFilteredReservations.length} Bookings`}
              {dateFilter === 'custom' && `Viewing Selected Date: ${customDate} · ${dateFilteredOrders.length} Orders, ${dateFilteredReservations.length} Bookings`}
              {dateFilter === 'all' && `Viewing All Time Lifetime Records · ${orders.length} Total Orders, ${reservations.length} Total Bookings`}
            </span>
          </div>
        </div>

        {/* Cross-Date Pending Requests Notification Banner */}
        {(otherDatePendingOrders.length > 0 || otherDatePendingReservations.length > 0) && (
          <div className="bg-amber-950/60 border border-amber-500/50 rounded-2xl p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 flex-shrink-0 animate-pulse">
                <AlertCircle size={20} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-amber-200">
                    Pending Requests on Other Dates
                  </span>
                  {otherDatePendingReservations.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/25 border border-purple-400/40 text-purple-200 text-[11px] font-bold">
                      {otherDatePendingReservations.length} Table {otherDatePendingReservations.length === 1 ? 'Booking' : 'Bookings'}
                    </span>
                  )}
                  {otherDatePendingOrders.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/25 border border-amber-400/40 text-amber-200 text-[11px] font-bold">
                      {otherDatePendingOrders.length} {otherDatePendingOrders.length === 1 ? 'Order' : 'Orders'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-amber-100/80 mt-0.5">
                  These pending inquiries are scheduled outside your current date filter. Click a date below to jump directly to them:
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {otherDatePendingList.map((item) => {
                const label = item.date === tomorrowStr ? 'Tomorrow' : item.date === yesterdayStr ? 'Yesterday' : item.date === todayStr ? 'Today' : item.date;
                const total = item.reservations + item.orders;
                return (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => {
                      if (item.date === todayStr) setDateFilter('today');
                      else if (item.date === tomorrowStr) setDateFilter('tomorrow');
                      else if (item.date === yesterdayStr) setDateFilter('yesterday');
                      else {
                        setCustomDate(item.date);
                        setDateFilter('custom');
                      }
                      if (item.reservations > 0) {
                        setActiveTab('reservations');
                        setResFilter('pending');
                      } else {
                        setActiveTab('orders');
                        setOrderFilter('pending');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                  >
                    <Calendar size={12} />
                    <span>{label} ({total})</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setDateFilter('all');
                  if (otherDatePendingReservations.length > 0) {
                    setActiveTab('reservations');
                    setResFilter('pending');
                  } else {
                    setActiveTab('orders');
                    setOrderFilter('pending');
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-200 border border-amber-500/40 font-semibold text-xs transition cursor-pointer"
              >
                View All Pending
              </button>
            </div>
          </div>
        )}

        {/* 4 Operations KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Pending Approvals / Inquiries */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
              pendingOrdersCount > 0 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse' : 'bg-stone-800 text-stone-400'
            }`}>
              <Clock size={24} />
            </div>
            <div>
              <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold block">
                {isChef ? 'Incoming KDS Orders' : 'Pending Inquiries'}
              </span>
              <span className="font-serif text-2xl font-bold text-amber-400">
                {pendingOrdersCount} {pendingOrdersCount === 1 ? 'Order' : 'Orders'}
              </span>
            </div>
          </div>

          {/* Card 2: Cooking in Kitchen */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <Flame size={24} />
            </div>
            <div>
              <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold block">
                {isChef ? 'Cooking on Line' : 'Cooking in Kitchen'}
              </span>
              <span className="font-serif text-2xl font-bold text-emerald-400">
                {cookingOrdersCount} Active
              </span>
            </div>
          </div>

          {/* Card 3: Ready for Pickup (Chef) OR Table Requests (Manager) */}
          {isChef ? (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                <ChefHat size={24} />
              </div>
              <div>
                <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold block">
                  Ready for Pickup
                </span>
                <span className="font-serif text-2xl font-bold text-purple-300">
                  {readyOrdersCount} Ready
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
                <Calendar size={24} />
              </div>
              <div>
                <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold block">
                  Table Requests
                </span>
                <span className="font-serif text-2xl font-bold text-purple-300">
                  {pendingResCount} Pending ({dateFilteredReservations.length} shift)
                </span>
              </div>
            </div>
          )}

          {/* Card 4: 86'd Dishes (Chef) OR Shift Revenue (Manager) */}
          {isChef ? (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                soldOutIds.length > 0 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-stone-800 text-stone-400'
              }`}>
                <UtensilsCrossed size={24} />
              </div>
              <div>
                <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold block">
                  86'd / Sold Out
                </span>
                <span className={`font-serif text-2xl font-bold ${soldOutIds.length > 0 ? 'text-rose-400' : 'text-cream-50'}`}>
                  {soldOutIds.length} {soldOutIds.length === 1 ? 'Dish' : 'Dishes'}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-rust-500/20 text-rust-400 border border-rust-500/30 flex items-center justify-center font-bold">
                <DollarSign size={24} />
              </div>
              <div>
                <span className="text-[11px] text-stone-400 uppercase tracking-wider font-semibold block">
                  {dateFilter === 'today' ? "Today's Revenue" : 'Shift Revenue'}
                </span>
                <span className="font-serif text-2xl font-bold text-cream-50">
                  ₹{totalRevenue}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Tab Navigation (Role-Filtered: Chef sees KDS + 86'd Menu; Manager sees all 6 modules) */}
        <div className="flex border-b border-stone-800 gap-2 sm:gap-4 overflow-x-auto pb-1 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'border-rust-500 text-rust-400 font-bold'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <ChefHat size={16} />
            <span>{isChef ? 'Kitchen Display System (KDS)' : 'Kitchen & Order Inquiries'}</span>
            {pendingOrdersCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 font-bold text-[10px] animate-pulse">
                {pendingOrdersCount}
              </span>
            )}
            {otherDatePendingOrders.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold text-[10px]" title="Pending orders on other dates">
                +{otherDatePendingOrders.length} other date{otherDatePendingOrders.length > 1 ? 's' : ''}
              </span>
            )}
          </button>

          {/* Manager Only: Table Reservations */}
          {!isChef && (
            <button
              onClick={() => setActiveTab('reservations')}
              className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                activeTab === 'reservations'
                  ? 'border-rust-500 text-rust-400 font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              <Users size={16} />
              <span>Table Reservations</span>
              {pendingResCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-purple-500 text-stone-950 font-bold text-[10px]">
                  {pendingResCount}
                </span>
              )}
              {otherDatePendingReservations.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/50 text-purple-300 font-bold text-[10px] animate-pulse" title="Pending table reservations on other dates">
                  +{otherDatePendingReservations.length} other date{otherDatePendingReservations.length > 1 ? 's' : ''}
                </span>
              )}
            </button>
          )}

          {/* Manager Only: Tables & Floor Plan */}
          {!isChef && (
            <button
              onClick={() => setActiveTab('tables')}
              className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                activeTab === 'tables'
                  ? 'border-rust-500 text-rust-400 font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              <UtensilsCrossed size={16} />
              <span>Tables & Floor Plan</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                availableTablesCount > 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {availableTablesCount}/10 Available
              </span>
            </button>
          )}

          {/* Chef & Manager: Menu & 86'd Items */}
          <button
            onClick={() => setActiveTab('menu')}
            className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'menu'
                ? 'border-rust-500 text-rust-400 font-bold'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <UtensilsCrossed size={16} />
            <span>{isChef ? "86'd Dishes & Stock" : 'Menu & "Sold Out" Toggle'} ({soldOutIds.length} 86'd)</span>
          </button>

          {/* Manager Only: Restaurant Branding & Profile Settings */}
          {!isChef && (
            <button
              onClick={() => setActiveTab('settings')}
              className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-rust-500 text-rust-400 font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              <Sliders size={16} />
              <span>Restaurant Branding & Profile</span>
            </button>
          )}

          {/* Manager Only: Revenue & Operations Intelligence */}
          {!isChef && (
            <button
              onClick={() => setActiveTab('analytics')}
              className={`pb-3 px-3 flex items-center gap-2 border-b-2 transition whitespace-nowrap cursor-pointer ${
                activeTab === 'analytics'
                  ? 'border-rust-500 text-rust-400 font-bold'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              <BarChart3 size={16} />
              <span>Revenue & Operations Intelligence</span>
            </button>
          )}
        </div>

        {/* =====================================================================
            TAB 1: KITCHEN DISPLAY SYSTEM & ORDER INQUIRIES
           ===================================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            
            {/* Filter pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-900/60 p-3 rounded-2xl border border-stone-800">
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { key: 'all', label: dateFilter === 'all' ? `All (${orders.length})` : `All in Shift (${dateFilteredOrders.length})` },
                  { key: 'pending', label: `⏳ Pending Approval (${pendingOrdersCount})`, highlight: pendingOrdersCount > 0 },
                  { key: 'cooking', label: `🔥 Cooking Now (${cookingOrdersCount})` },
                  { key: 'ready', label: '✨ Ready for Pickup' },
                  { key: 'completed', label: '✔️ Completed' },
                  { key: 'declined', label: '❌ Declined' },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setOrderFilter(f.key)}
                    className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                      orderFilter === f.key
                        ? 'bg-rust-600 text-white shadow-sm'
                        : f.highlight
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {!isChef && (
                  <button
                    type="button"
                    onClick={handleClearCompletedOrders}
                    title="Delete completed and declined orders from history"
                    className="px-3 py-1.5 rounded-xl bg-stone-800 hover:bg-rose-950/80 text-stone-300 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition border border-stone-700 hover:border-rose-800 cursor-pointer"
                  >
                    <Trash2 size={13} />
                    <span>Clear Completed</span>
                  </button>
                )}
                <span className="text-[11px] text-stone-500 hidden sm:inline">
                  Auto-syncs 12s
                </span>
              </div>
            </div>

            {/* Orders Grid */}
            {filteredOrders.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredOrders.map((order) => {
                  const s = (order.status || '').toLowerCase();
                  const isPending = s.includes('pending') || s.includes('inquiry');
                  const isCooking = s.includes('cooking') || s.includes('approved') || s.includes('preparing');
                  const isReady = s.includes('ready');
                  const isCompleted = s.includes('completed') || s.includes('served');
                  const isDeclined = s.includes('decline') || s.includes('cancel');

                  return (
                    <div
                      key={order.id}
                      className={`rounded-2xl p-5 border transition flex flex-col justify-between space-y-4 shadow-md ${
                        isPending 
                          ? 'bg-stone-900 border-amber-500/60 shadow-amber-950/20' 
                          : isCooking
                            ? 'bg-stone-900 border-emerald-500/40'
                            : 'bg-stone-900 border-stone-800'
                      }`}
                    >
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-cream-50 text-base">
                              #{order.id}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 uppercase">
                              {order.order_type === 'dine-in' ? '🍽️ Dine-In' : '🥡 Takeaway'}
                            </span>
                            {isPending && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse">
                                Awaiting Approval
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-400 mt-1 flex items-center gap-2">
                            <span>Placed: <strong>{order.order_time}</strong></span>
                            <span>·</span>
                            <span>{order.order_date}</span>
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="font-serif text-lg font-bold text-rust-400 block">
                            ₹{order.grand_total || order.grandTotal}
                          </span>
                          <span className="text-[10px] text-stone-400 uppercase">
                            {order.payment_method || 'Pay at Counter'}
                          </span>
                        </div>
                      </div>

                      {/* Customer Details */}
                      <div className="bg-stone-950/70 rounded-xl p-3 border border-stone-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-cream-100">{order.customer_name}</span>
                          <p className="text-stone-400 text-[11px]">{order.customer_phone}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${order.customer_phone}`}
                            className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-semibold flex items-center gap-1 transition"
                          >
                            <Phone size={11} /> Call
                          </a>
                          <a
                            href={`https://wa.me/${(order.customer_phone || '').replace(/[^\d]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-400 text-[11px] font-semibold flex items-center gap-1 transition border border-emerald-800"
                          >
                            <MessageSquare size={11} /> WhatsApp
                          </a>
                        </div>
                      </div>

                      {/* TIMING BANNER: Expected Arrival Time */}
                      <div className="bg-rust-950/40 border border-rust-800/40 rounded-xl p-2.5 flex items-center justify-between text-xs">
                        <span className="text-rust-300 flex items-center gap-1.5 font-medium">
                          <Clock size={13} className="text-rust-400" />
                          <span>Customer Arrival Time at Maison Aurelia:</span>
                        </span>
                        <strong className="text-cream-50 font-bold bg-rust-900/60 px-2.5 py-0.5 rounded-lg border border-rust-700/60">
                          {order.arrival_time}
                        </strong>
                      </div>

                      {/* Items Ordered */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                          Ordered Dishes:
                        </span>
                        <div className="bg-stone-950/80 rounded-xl p-3 border border-stone-800 text-xs text-stone-300 font-mono space-y-1">
                          {typeof order.items === 'string' ? (
                            order.items.split('·').map((itemStr, i) => (
                              <div key={i} className="flex justify-between">
                                <span>{itemStr.trim()}</span>
                              </div>
                            ))
                          ) : Array.isArray(order.items) ? (
                            order.items.map((it, i) => (
                              <div key={i} className="flex justify-between">
                                <span>{it.quantity || it.qty}x {it.dish || it.name}</span>
                                <span className="text-stone-400">₹{(it.price || 0) * (it.quantity || it.qty || 1)}</span>
                              </div>
                            ))
                          ) : (
                            <span>{String(order.items)}</span>
                          )}
                        </div>
                      </div>

                      {order.special_instructions && (
                        <p className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-800/40 p-2 rounded-xl">
                          <strong>Note:</strong> {order.special_instructions}
                        </p>
                      )}

                      {/* INQUIRY & STATUS CONTROL BUTTONS */}
                      <div className="pt-2 border-t border-stone-800 space-y-2">
                        {isPending ? (
                          <div className="flex gap-2 items-center">
                            <button
                              type="button"
                              disabled={pendingActionIds.has(String(order.id))}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateOrderStatus(order.id, 'Approved & Cooking');
                              }}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer active:scale-95"
                            >
                              <Check size={15} />
                              <span>{pendingActionIds.has(String(order.id)) ? 'Updating...' : (isChef ? '👨‍🍳 Accept & Fire' : 'Approve & Start Cooking')}</span>
                            </button>
                            <button
                              type="button"
                              disabled={pendingActionIds.has(String(order.id))}
                              onClick={(e) => {
                                e.stopPropagation();
                                const reason = window.prompt(isChef ? 'Decline Reason (e.g. 86\'d / Kitchen Capacity):' : 'Decline Reason (Optional):', 'Kitchen at peak capacity');
                                if (reason !== null) {
                                  handleUpdateOrderStatus(order.id, `Declined (${reason.trim() || 'Kitchen Full'})`);
                                }
                              }}
                              className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-rose-950 hover:text-rose-400 disabled:opacity-50 text-stone-400 font-semibold text-xs flex items-center justify-center gap-1 transition border border-stone-700 cursor-pointer active:scale-95"
                            >
                              <X size={15} />
                              <span>Decline</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrintKOT(order);
                              }}
                              title={isChef ? "Print Kitchen Order Ticket (KOT)" : "View & Print Official Invoice / KOT"}
                              className="p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition border border-stone-700 cursor-pointer"
                            >
                              <Printer size={15} />
                            </button>
                            {!isChef && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteOrder(order.id);
                                }}
                                title="Delete Order Record"
                                className="p-2.5 rounded-xl bg-stone-800 hover:bg-rose-950/80 text-stone-400 hover:text-rose-400 transition border border-stone-700 hover:border-rose-800 cursor-pointer"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-stone-300 flex items-center gap-1.5">
                              <span>Status:</span>
                              <span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                                isCooking 
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                                  : isReady 
                                    ? 'bg-purple-950 text-purple-400 border border-purple-800' 
                                    : isCompleted
                                      ? 'bg-stone-800 text-stone-300'
                                      : 'bg-rose-950 text-rose-400 border border-rose-800'
                              }`}>
                                {order.status}
                              </span>
                            </span>

                            <div className="flex items-center gap-1.5">
                              {isDeclined && !isChef && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateOrderStatus(order.id, 'Approved & Cooking');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-xs font-semibold transition cursor-pointer"
                                >
                                  Re-Approve
                                </button>
                              )}
                              {isCooking && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateOrderStatus(order.id, 'Ready for Pickup / Table');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-purple-900 hover:bg-purple-800 text-purple-200 text-xs font-semibold transition cursor-pointer"
                                >
                                  {isChef ? '🛎️ Ready for Server' : 'Mark Ready'}
                                </button>
                              )}
                              {isReady && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateOrderStatus(order.id, 'Completed & Served');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition cursor-pointer"
                                >
                                  {isChef ? '✅ Picked Up' : 'Complete'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePrintKOT(order);
                                }}
                                title={isChef ? "Print Kitchen Order Ticket (KOT)" : "View & Print Official Invoice / KOT"}
                                className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-xs font-semibold flex items-center gap-1 transition cursor-pointer border border-stone-700"
                              >
                                <Printer size={13} />
                                <span>{isChef ? 'Print KOT' : 'Invoice / KOT'}</span>
                              </button>
                              {!isChef && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteOrder(order.id);
                                  }}
                                  title="Delete Order Record"
                                  className="p-1.5 rounded-lg bg-stone-800 hover:bg-rose-950/80 text-stone-400 hover:text-rose-400 border border-stone-700 hover:border-rose-800 transition cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-12 text-center text-stone-400 space-y-2">
                <ChefHat size={36} className="mx-auto text-stone-600" />
                <h3 className="font-serif text-lg font-bold text-stone-300">No Orders in this filter</h3>
                <p className="text-xs max-w-sm mx-auto">
                  When customers place order inquiries on the website, they will appear here live with arrival timings.
                </p>
              </div>
            )}

          </div>
        )}

        {/* =====================================================================
            TAB 2: TABLE RESERVATION INQUIRIES
           ===================================================================== */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            
            <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-900/60 p-3 rounded-2xl border border-stone-800">
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { key: 'all', label: dateFilter === 'all' ? `All (${reservations.length})` : `All in Shift (${dateFilteredReservations.length})` },
                  { key: 'pending', label: `⏳ Pending Confirmation (${pendingResCount})` },
                  { key: 'confirmed', label: '✅ Confirmed Bookings' },
                  { key: 'completed', label: 'Seated / Done' },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setResFilter(f.key)}
                    className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                      resFilter === f.key
                        ? 'bg-rust-600 text-white shadow-sm'
                        : 'bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleClearCompletedReservations}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-stone-900 border border-stone-800 text-stone-400 hover:text-rose-400 hover:border-rose-900/60 transition cursor-pointer flex items-center gap-1.5 ml-auto"
                  title="Purge seated, completed, or declined reservations"
                >
                  <Trash2 size={13} />
                  <span>Clear Completed</span>
                </button>
              </div>
            </div>

            {filteredReservations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredReservations.map((res, idx) => {
                  const resId = res.id || idx;
                  const s = (res.status || '').toLowerCase();
                  const isPending = s.includes('pending') || !res.status;
                  const isConfirmed = s.includes('confirm') || s.includes('approved');

                  return (
                    <div
                      key={resId}
                      className={`rounded-2xl p-5 border flex flex-col justify-between space-y-3.5 shadow-sm ${
                        isPending 
                          ? 'bg-stone-900 border-amber-500/50' 
                          : isConfirmed 
                            ? 'bg-stone-900 border-purple-500/40' 
                            : 'bg-stone-900 border-stone-800'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-serif font-bold text-cream-100 text-base block">
                            {res.guest_name}
                          </span>
                          <span className="text-xs text-stone-400">{res.guest_phone}</span>
                        </div>

                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          isPending 
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                            : 'bg-purple-950 text-purple-300 border border-purple-800'
                        }`}>
                          {res.status || 'Pending Review'}
                        </span>
                      </div>

                      <div className="bg-stone-950/80 rounded-xl p-3 border border-stone-800 text-xs space-y-1.5 text-stone-300">
                        <div className="flex justify-between">
                          <span className="text-stone-400">Date:</span>
                          <strong className="text-cream-100">{res.reservation_date}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Time Slot:</span>
                          <strong className="text-rust-400">{res.time_slot}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Party Size:</span>
                          <span>{res.party_size}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Area:</span>
                          <span>{res.seating_area}</span>
                        </div>
                        {(res.table_id || res.table_name) && (
                          <div className="flex justify-between border-t border-stone-800/80 pt-1 text-emerald-400 font-semibold">
                            <span>Selected Table:</span>
                            <span>{res.table_name || `Table ${res.table_id}`}</span>
                          </div>
                        )}
                      </div>

                      {res.special_requests && (
                        <p className="text-[11px] text-amber-200/90 bg-amber-950/30 p-2 rounded-xl border border-amber-900/40">
                          <strong>Note:</strong> {res.special_requests}
                        </p>
                      )}

                      {/* Approval Actions */}
                      <div className="pt-2 border-t border-stone-800 flex items-center justify-between gap-2">
                        {isPending ? (
                          <>
                            <button
                              type="button"
                              disabled={pendingActionIds.has(String(resId))}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateResStatus(resId, 'Confirmed & Reserved');
                              }}
                              className="flex-1 py-2 px-3 rounded-xl bg-purple-700 hover:bg-purple-600 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1 transition cursor-pointer active:scale-95"
                            >
                              <Check size={14} />
                              <span>{pendingActionIds.has(String(resId)) ? 'Updating...' : 'Confirm Table'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={pendingActionIds.has(String(resId))}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateResStatus(resId, 'Declined (Full)');
                              }}
                              className="py-2 px-3 rounded-xl bg-stone-800 hover:bg-rose-950 hover:text-rose-400 disabled:opacity-50 text-stone-400 text-xs transition cursor-pointer active:scale-95"
                            >
                              <X size={14} />
                              <span>Decline</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteReservation(resId, res);
                              }}
                              title="Delete Reservation Record"
                              className="p-2 rounded-xl bg-stone-800 hover:bg-rose-950/80 text-stone-400 hover:text-rose-400 border border-stone-700 hover:border-rose-800 transition cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        ) : (
                          <div className="w-full flex items-center justify-between text-xs">
                            <span className="text-emerald-400 font-semibold flex items-center gap-1">
                              <CheckCircle2 size={13} /> {res.status || 'Confirmed'}
                            </span>
                            <div className="flex items-center gap-2">
                              {s.includes('decline') ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateResStatus(resId, 'Confirmed & Reserved');
                                  }}
                                  className="px-3 py-1 rounded-lg bg-purple-950 hover:bg-purple-900 text-purple-300 text-[11px] font-semibold border border-purple-800 cursor-pointer"
                                >
                                  Re-Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateResStatus(resId, 'Seated / Completed');
                                  }}
                                  className="px-3 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px] font-semibold cursor-pointer"
                                >
                                  Mark Seated
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteReservation(resId, res);
                                }}
                                title="Delete Reservation Record"
                                className="p-1.5 rounded-lg bg-stone-800 hover:bg-rose-950/80 text-stone-400 hover:text-rose-400 border border-stone-700 hover:border-rose-800 transition cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-stone-900 border border-stone-800 rounded-3xl p-12 text-center text-stone-400 space-y-2">
                <Users size={36} className="mx-auto text-stone-600" />
                <h3 className="font-serif text-lg font-bold text-stone-300">No Reservations in this filter</h3>
              </div>
            )}

          </div>
        )}

        {/* =====================================================================
            TAB 3: TABLES & SEATING FLOOR PLAN INVENTORY
           ===================================================================== */}
        {activeTab === 'tables' && (
          <div className="space-y-5">
            
            {/* Table Floor Summary & Shift Reset */}
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs text-stone-300 font-semibold">Available ({availableTablesCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500" />
                  <span className="text-xs text-stone-300 font-semibold">Reserved ({reservedTablesCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  <span className="text-xs text-stone-300 font-semibold">Occupied ({occupiedTablesCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-stone-600" />
                  <span className="text-xs text-stone-300 font-semibold">Blocked ({blockedTablesCount})</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetTables}
                  className="px-3.5 py-1.5 rounded-xl bg-forest-900 hover:bg-forest-800 text-cream-100 text-xs font-bold transition border border-forest-600 flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <RefreshCw size={13} />
                  <span>Reset All to Available</span>
                </button>
              </div>
            </div>

            {/* Filter pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {[
                { key: 'all', label: `All Tables (${tables.length})` },
                { key: 'available', label: `🟢 Available Only (${availableTablesCount})` },
                { key: 'reserved', label: `🟡 Reserved (${reservedTablesCount})` },
                { key: 'occupied', label: `🔴 Occupied (${occupiedTablesCount})` },
                { key: 'blocked', label: `⚫ Blocked (${blockedTablesCount})` },
              ].map(f => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setTableFilter(f.key)}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                    tableFilter === f.key
                      ? 'bg-rust-600 text-white shadow-sm'
                      : 'bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Tables Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTables.map((tbl) => {
                const isAvail = tbl.status === 'available';
                const isRes = tbl.status === 'reserved';
                const isOcc = tbl.status === 'occupied';
                const isBlk = tbl.status === 'blocked';

                return (
                  <div
                    key={tbl.id}
                    className={`rounded-2xl p-4 border transition flex flex-col justify-between space-y-3.5 shadow-sm ${
                      isAvail
                        ? 'bg-stone-900 border-emerald-800/40'
                        : isRes
                          ? 'bg-stone-900 border-amber-600/50'
                          : isOcc
                            ? 'bg-stone-900 border-rose-800/50'
                            : 'bg-stone-950 border-stone-800 opacity-75'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-cream-50 text-base">
                            {tbl.name}
                          </span>
                        </div>
                        <p className="text-xs text-stone-400">{tbl.zone}</p>
                      </div>

                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                        isAvail
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : isRes
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : isOcc
                              ? 'bg-rose-950 text-rose-300 border border-rose-800'
                              : 'bg-stone-800 text-stone-400 border border-stone-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          isAvail ? 'bg-emerald-400' : isRes ? 'bg-amber-400 animate-pulse' : isOcc ? 'bg-rose-400' : 'bg-stone-500'
                        }`} />
                        {tbl.status}
                      </span>
                    </div>

                    {/* Capacity & Seated guest info */}
                    <div className="bg-stone-950/70 rounded-xl p-3 border border-stone-800/80 text-xs space-y-1">
                      <div className="flex justify-between text-stone-300">
                        <span className="text-stone-400">Capacity:</span>
                        <strong className="text-cream-100">{tbl.capacity} Guests</strong>
                      </div>
                      {tbl.currentGuest ? (
                        <div className="flex justify-between text-amber-300 font-semibold border-t border-stone-800 pt-1">
                          <span className="text-stone-400">Current Guest:</span>
                          <span className="truncate max-w-[170px]" title={tbl.currentGuest}>
                            {tbl.currentGuest}
                          </span>
                        </div>
                      ) : (
                        <div className="flex justify-between text-stone-500 text-[11px] border-t border-stone-800 pt-1">
                          <span>Status Note:</span>
                          <span>Ready for seating</span>
                        </div>
                      )}
                    </div>

                    {/* Quick 1-click status switchers for manager */}
                    <div className="pt-1">
                      <span className="text-[10px] text-stone-400 uppercase tracking-wider block mb-1.5 font-semibold">
                        Change Table Status:
                      </span>
                      <div className="grid grid-cols-4 gap-1.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => handleUpdateTableStatus(tbl.id, 'available', null)}
                          className={`py-1.5 rounded-lg transition text-center cursor-pointer ${
                            isAvail
                              ? 'bg-emerald-600 text-white font-bold shadow-xs'
                              : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          Free
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateTableStatus(tbl.id, 'reserved')}
                          className={`py-1.5 rounded-lg transition text-center cursor-pointer ${
                            isRes
                              ? 'bg-amber-600 text-white font-bold shadow-xs'
                              : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          Reserve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateTableStatus(tbl.id, 'occupied')}
                          className={`py-1.5 rounded-lg transition text-center cursor-pointer ${
                            isOcc
                              ? 'bg-rose-600 text-white font-bold shadow-xs'
                              : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          Occupied
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateTableStatus(tbl.id, 'blocked')}
                          className={`py-1.5 rounded-lg transition text-center cursor-pointer ${
                            isBlk
                              ? 'bg-stone-600 text-white font-bold shadow-xs'
                              : 'bg-stone-800 hover:bg-stone-700 text-stone-300'
                          }`}
                        >
                          Block
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* =====================================================================
            TAB 4: MENU AVAILABILITY & "SOLD OUT" TOGGLER
           ===================================================================== */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search size={15} className="absolute left-3 top-3 text-stone-400" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search dishes to toggle in-stock / sold out..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-cream-100 placeholder-stone-500 focus:outline-none focus:border-rust-500"
                />
              </div>

              <div className="text-xs text-stone-400 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                <span>Available</span>
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block ml-2" />
                <span>Sold Out Today ({soldOutIds.length})</span>
              </div>
            </div>

            {/* Dishes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredDishes.map((dish) => {
                const isSoldOut = soldOutIds.includes(dish.id);

                return (
                  <div
                    key={dish.id}
                    className={`rounded-2xl p-3.5 border transition flex items-center justify-between gap-3 ${
                      isSoldOut 
                        ? 'bg-stone-950 border-rose-900/60 opacity-80' 
                        : 'bg-stone-900 border-stone-800 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className={`w-12 h-12 rounded-xl object-cover bg-stone-800 ${isSoldOut ? 'grayscale' : ''}`}
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-cream-100 truncate">{dish.name}</h4>
                        <p className="text-[11px] text-rust-400 font-semibold">₹{dish.price} · {dish.category}</p>
                        {isSoldOut ? (
                          <span className="text-[10px] font-bold text-rose-400 bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-800/60">
                            Sold Out Today
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-emerald-400">
                            In Stock
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleSoldOut(dish.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        isSoldOut
                          ? 'bg-rose-900/80 hover:bg-rose-800 text-rose-200 border border-rose-700'
                          : 'bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {isSoldOut ? (
                        <>
                          <X size={12} />
                          <span>86'd</span>
                        </>
                      ) : (
                        <>
                          <Check size={12} />
                          <span>Active</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* =====================================================================
            TAB 5: RESTAURANT BRANDING & PROFILE CONFIGURATION
           ===================================================================== */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-4xl">
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 sm:p-6 shadow-md">
              <div className="flex items-center justify-between pb-4 border-b border-stone-800 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rust-500/20 border border-rust-500/40 text-rust-400 flex items-center justify-center">
                    <Store size={20} />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-cream-50">
                      Restaurant Profile & White-Labeling Settings
                    </h3>
                    <p className="text-xs text-stone-400">
                      Customize your digital dining portal, branding, contact info, and operational hours.
                    </p>
                  </div>
                </div>

                {configSaveSuccess && (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-fade-in flex items-center gap-1.5">
                    <Check size={14} /> Saved & Applied!
                  </span>
                )}
              </div>

              <form 
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIsSavingConfig(true);
                  try {
                    const payload = {
                      slug: restaurantConfig.slug || 'maison-aurelia',
                      name: profileForm.name,
                      subtitle: profileForm.subtitle,
                      tagline: profileForm.tagline,
                      currency: profileForm.currency,
                      contact: {
                        phone: profileForm.phone,
                        email: profileForm.email,
                        address: profileForm.address,
                        city: profileForm.city
                      },
                      hours: {
                        open: profileForm.openTime,
                        close: profileForm.closeTime,
                        kitchenCloses: profileForm.kitchenCloses,
                        days: 'Monday – Sunday'
                      },
                      branding: {
                        primaryColor: profileForm.primaryColor,
                        backgroundColor: profileForm.backgroundColor
                      }
                    };

                    await saveRestaurantConfig(payload);
                    updateRestaurantConfig(payload);
                    setConfigSaveSuccess(true);
                    setTimeout(() => setConfigSaveSuccess(false), 4000);
                  } catch (err) {
                    console.error('Failed to save config:', err);
                  } finally {
                    setIsSavingConfig(false);
                  }
                }}
                className="space-y-6 text-xs"
              >
                {/* 1. Core Identity */}
                <div className="space-y-3">
                  <h4 className="font-bold text-stone-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Store size={14} className="text-rust-400" />
                    <span>Restaurant Identity & Messaging</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Restaurant Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.name}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Currency Symbol</label>
                      <input
                        type="text"
                        required
                        value={profileForm.currency}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, currency: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Subtitle / Repertoire</label>
                      <input
                        type="text"
                        value={profileForm.subtitle}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, subtitle: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Hero Tagline</label>
                      <input
                        type="text"
                        value={profileForm.tagline}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, tagline: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Contact & Location */}
                <div className="space-y-3 pt-3 border-t border-stone-800">
                  <h4 className="font-bold text-stone-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Phone size={14} className="text-emerald-400" />
                    <span>Contact Details & Address</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Concierge Phone</label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Email Address</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Street Address</label>
                      <input
                        type="text"
                        value={profileForm.address}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">City / District</label>
                      <input
                        type="text"
                        value={profileForm.city}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, city: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Operating Hours */}
                <div className="space-y-3 pt-3 border-t border-stone-800">
                  <h4 className="font-bold text-stone-200 uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <Clock size={14} className="text-amber-400" />
                    <span>Operating Hours</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Doors Open</label>
                      <input
                        type="text"
                        value={profileForm.openTime}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, openTime: e.target.value }))}
                        placeholder="10:00 AM"
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Closing Time</label>
                      <input
                        type="text"
                        value={profileForm.closeTime}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, closeTime: e.target.value }))}
                        placeholder="10:30 PM"
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>

                    <div>
                      <label className="block text-stone-400 mb-1 font-semibold">Kitchen Closes</label>
                      <input
                        type="text"
                        value={profileForm.kitchenCloses}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, kitchenCloses: e.target.value }))}
                        placeholder="10:00 PM"
                        className="w-full px-3 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-cream-100 font-medium focus:outline-none focus:border-rust-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit Action Bar */}
                <div className="pt-4 border-t border-stone-800 flex items-center justify-end gap-3">
                  <button
                    type="submit"
                    disabled={isSavingConfig}
                    className="px-6 py-2.5 rounded-xl bg-rust-600 hover:bg-rust-500 text-white font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Save size={15} />
                    <span>{isSavingConfig ? 'Saving Settings...' : 'Save & Apply Restaurant Profile'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =====================================================================
            TAB 6: REVENUE & OPERATIONS INTELLIGENCE
           ===================================================================== */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {isLoadingAnalytics && !analyticsData ? (
              <div className="p-12 text-center text-stone-400 font-serif">
                Calculating revenue intelligence and order metrics...
              </div>
            ) : analyticsData ? (
              <div className="space-y-6">
                {/* 4 Financial & Fulfilment KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 shadow-sm space-y-1">
                    <span className="text-[11px] text-stone-400 uppercase font-semibold block">Today's Revenue</span>
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-emerald-400 block">
                      ₹{analyticsData.todayRevenue}
                    </span>
                    <span className="text-[10px] text-stone-500">Live fresh shift</span>
                  </div>

                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 shadow-sm space-y-1">
                    <span className="text-[11px] text-stone-400 uppercase font-semibold block">Weekly (7 Days)</span>
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-cream-50 block">
                      ₹{analyticsData.weeklyRevenue}
                    </span>
                    <span className="text-[10px] text-stone-500">Rolling 7-day period</span>
                  </div>

                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 shadow-sm space-y-1">
                    <span className="text-[11px] text-stone-400 uppercase font-semibold block">Monthly (30 Days)</span>
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-amber-300 block">
                      ₹{analyticsData.monthlyRevenue}
                    </span>
                    <span className="text-[10px] text-stone-500">Rolling 30-day period</span>
                  </div>

                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 shadow-sm space-y-1">
                    <span className="text-[11px] text-stone-400 uppercase font-semibold block">Lifetime Revenue</span>
                    <span className="font-serif text-2xl sm:text-3xl font-bold text-rust-400 block">
                      ₹{analyticsData.lifetimeRevenue}
                    </span>
                    <span className="text-[10px] text-stone-500">From {analyticsData.totalOrders} total orders</span>
                  </div>
                </div>

                {/* Operations & Average Order Health */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 space-y-2">
                    <span className="text-xs text-stone-400 uppercase font-bold tracking-wider block">Average Order Value (AOV)</span>
                    <span className="font-serif text-3xl font-bold text-purple-300 block">
                      ₹{analyticsData.averageOrderValue}
                    </span>
                    <p className="text-[11px] text-stone-500">
                      Calculated across all fulfilled and active orders.
                    </p>
                  </div>

                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 space-y-2">
                    <span className="text-xs text-stone-400 uppercase font-bold tracking-wider block">Fulfillment Ratio</span>
                    <span className="font-serif text-3xl font-bold text-emerald-400 block">
                      {analyticsData.fulfillmentRate}%
                    </span>
                    <p className="text-[11px] text-stone-500">
                      {analyticsData.completedOrders} completed vs {analyticsData.declinedOrders} declined.
                    </p>
                  </div>

                  <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 space-y-2">
                    <span className="text-xs text-stone-400 uppercase font-bold tracking-wider block">Table Reservations</span>
                    <span className="font-serif text-3xl font-bold text-amber-400 block">
                      {analyticsData.totalReservations} Bookings
                    </span>
                    <p className="text-[11px] text-stone-500">
                      Lifetime recorded table and suite reservations.
                    </p>
                  </div>
                </div>

                {/* Top 5 Signature Dishes */}
                <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 space-y-3">
                  <h4 className="font-bold text-stone-200 uppercase tracking-wider text-xs flex items-center gap-2">
                    <Award size={15} className="text-rust-400" />
                    <span>Top 5 Most Popular Dishes Ordered</span>
                  </h4>

                  {analyticsData.topDishes?.length > 0 ? (
                    <div className="space-y-2.5">
                      {analyticsData.topDishes.map((dish, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-stone-950 border border-stone-800/80 text-xs">
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-lg bg-rust-500/20 text-rust-400 flex items-center justify-center font-bold text-[11px]">
                              #{i + 1}
                            </span>
                            <span className="font-bold text-cream-100">{dish.name}</span>
                          </div>
                          <span className="font-mono text-stone-400 font-bold">
                            {dish.count} ordered
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-stone-500">No dish order history recorded yet.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-stone-500">
                Failed to load analytics data.
              </div>
            )}
          </div>
        )}

      </main>

      {/* =====================================================================
          ADMIN INVOICE & KITCHEN ORDER TICKET (KOT) MODAL
         ===================================================================== */}
      {invoiceModalOrder && (() => {
        const order = invoiceModalOrder;
        const items = parseAdminItems(order.items);
        const subtotal = Number(order.subtotal || order.grand_total || order.grandTotal || 0);
        const gst = Number(order.gst || Math.round(subtotal * 0.05));
        const grandTotal = Number(order.grand_total || order.grandTotal || (subtotal + gst));

        return (
          <div 
            onClick={(e) => { if (e.target === e.currentTarget) setInvoiceModalOrder(null); }}
            className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/85 backdrop-blur-md p-3 sm:p-6 animate-fade-in"
          >
            {/* Print Stylesheet for Admin Print: Prints ONLY the slip sheet */}
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
                #printable-admin-slip, #printable-admin-slip * {
                  visibility: visible !important;
                }
                #printable-admin-slip {
                  position: absolute !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  margin: 0 !important;
                  padding: 20px !important;
                  background: #ffffff !important;
                  color: #000000 !important;
                  box-shadow: none !important;
                  border: 1px solid #ddd !important;
                }
                .no-print-admin {
                  display: none !important;
                }
              }
            `}</style>

            <div className="min-h-full flex items-center justify-center py-4">
              <div className="w-full max-w-lg my-auto relative space-y-3">
                
                {/* Top Control Bar (No-Print) */}
                <div className="no-print-admin bg-stone-900 border border-stone-800 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-xl">
                  {/* Mode Switcher */}
                  <div className="flex bg-stone-950 p-1 rounded-xl border border-stone-800 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setInvoiceSlipType('bill')}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        invoiceSlipType === 'bill'
                          ? 'bg-rust-600 text-white shadow-sm'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      📄 Customer Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvoiceSlipType('kot')}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        invoiceSlipType === 'kot'
                          ? 'bg-amber-600 text-white shadow-sm'
                          : 'text-stone-400 hover:text-white'
                      }`}
                    >
                      👨‍🍳 Kitchen KOT Slip
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm active:scale-95"
                    >
                      <Printer size={14} />
                      <span>Print Slip</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvoiceModalOrder(null)}
                      className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center transition cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                {/* =============================================================
                    PRINTABLE SLIP (White Paper, Clean Typography, Zero Screenshots)
                   ============================================================= */}
                <div 
                  id="printable-admin-slip"
                  className="bg-white text-stone-900 rounded-3xl p-6 sm:p-7 border border-stone-200 shadow-2xl font-sans relative overflow-hidden space-y-4"
                >
                  {invoiceSlipType === 'bill' ? (
                    /* ---------------------------------------------------------
                        VIEW A: OFFICIAL CUSTOMER INVOICE
                       --------------------------------------------------------- */
                    <div className="space-y-4">
                      {/* Letterhead */}
                      <div className="text-center space-y-1 border-b border-dashed border-stone-300 pb-4">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-stone-900 text-amber-300 font-cinzel font-bold text-lg border-2 border-amber-500 mx-auto">
                          A
                        </div>
                        <h2 className="font-cinzel text-2xl font-bold tracking-widest text-stone-950 uppercase">
                          MAISON AURELIA
                        </h2>
                        <p className="text-[10px] uppercase tracking-widest text-amber-700 font-semibold">
                          Grand Dining · Rooftop Lounge · Luxury Suites
                        </p>
                        <p className="text-xs text-stone-600">
                          74 Royal Promenade, Luxury Hotel District
                        </p>
                        <p className="text-xs text-stone-500">
                          Phone: +1 (800) 888-AURELIA · Email: concierge@maisonaurelia.com
                        </p>
                      </div>

                      {/* Meta Information */}
                      <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs border-b border-dashed border-stone-300 pb-3">
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block">Order Slip:</span>
                          <strong className="font-mono text-stone-900">#{order.id}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block">Order Placed:</span>
                          <span className="text-stone-800">{order.order_date || 'Today'} · {order.order_time}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block">Customer Name:</span>
                          <strong className="text-stone-900">{order.customer_name}</strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block">Phone:</span>
                          <span className="font-mono text-stone-800">{order.customer_phone}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-400 uppercase font-semibold block">Service Type:</span>
                          <span className="font-bold text-stone-900 uppercase">
                            {order.order_type === 'dine-in' ? '🍽️ Dine-In' : '🥡 Takeaway (Self-Pickup)'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-rust-700 uppercase font-bold block">Arrival Time:</span>
                          <strong className="text-rust-700 font-bold bg-rust-50 px-1.5 py-0.5 rounded border border-rust-200">
                            {order.arrival_time}
                          </strong>
                        </div>
                      </div>

                      {/* Items Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider">
                              <th className="py-2 pr-2 font-bold w-6">#</th>
                              <th className="py-2 pr-3 font-bold">Dish</th>
                              <th className="py-2 px-2 text-center font-bold w-10">Qty</th>
                              <th className="py-2 px-2 text-right font-bold w-14">Rate</th>
                              <th className="py-2 pl-2 text-right font-bold w-16">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {items.map((item, idx) => (
                              <tr key={idx} className="text-stone-800">
                                <td className="py-2 pr-2 text-stone-400 font-mono text-[11px]">{idx + 1}</td>
                                <td className="py-2 pr-3 font-medium text-stone-900 break-words">{item.name}</td>
                                <td className="py-2 px-2 text-center font-bold text-stone-700 font-mono">{item.quantity}</td>
                                <td className="py-2 px-2 text-right text-stone-600 font-mono">₹{item.price}</td>
                                <td className="py-2 pl-2 text-right font-bold text-stone-900 font-mono">
                                  ₹{item.total > 0 ? item.total : item.price * item.quantity}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Totals */}
                      <div className="border-t-2 border-stone-800 pt-2.5 space-y-1 text-xs">
                        <div className="flex justify-between text-stone-600">
                          <span>Subtotal</span>
                          <span className="font-mono">₹{subtotal}</span>
                        </div>
                        <div className="flex justify-between text-stone-600">
                          <span>Taxes (5% GST)</span>
                          <span className="font-mono">₹{gst}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-forest-950 pt-1 border-t border-dashed border-stone-300">
                          <span>Total Amount</span>
                          <span className="font-serif text-lg font-bold text-rust-600">₹{grandTotal}</span>
                        </div>
                        <p className="text-[10px] text-stone-400 pt-0.5">
                          Status: <strong className="text-stone-700 uppercase">{order.status || 'Pending Approval'}</strong>
                        </p>
                      </div>

                      <div className="text-[10px] text-stone-400 text-center pt-2 border-t border-stone-200">
                        Thank you for dining with Maison Aurelia. We look forward to your next visit!
                      </div>
                    </div>
                  ) : (
                    /* ---------------------------------------------------------
                        VIEW B: KITCHEN ORDER TICKET (KOT) FOR COOKS
                       --------------------------------------------------------- */
                    <div className="space-y-4 font-mono">
                      <div className="text-center border-b-2 border-stone-900 pb-3 space-y-0.5">
                        <h2 className="text-xl font-bold tracking-widest uppercase">
                          *** KITCHEN ORDER TICKET ***
                        </h2>
                        <p className="text-xs font-semibold">MAISON AURELIA · KOT #{order.id}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs border-b border-dashed border-stone-400 pb-3">
                        <div>
                          <span className="text-[10px] text-stone-500 uppercase block">ORDER TYPE:</span>
                          <strong className="text-sm font-bold">
                            {order.order_type === 'dine-in' ? '🍽️ DINE-IN' : '🥡 TAKEAWAY'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-500 uppercase block">TARGET DISPATCH TIME:</span>
                          <strong className="text-sm font-bold bg-stone-100 px-1.5 py-0.5 rounded border border-stone-400">
                            {order.arrival_time}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-500 uppercase block">ORDER TIME:</span>
                          <span>{order.order_time}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-500 uppercase block">CUSTOMER:</span>
                          <strong>{order.customer_name}</strong>
                        </div>
                      </div>

                      {/* Large Item List for Chef */}
                      <div className="space-y-2 py-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider block border-b border-stone-300 pb-1">
                          PREPARATION ITEMS:
                        </span>
                        <div className="space-y-2">
                          {items.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between py-1 border-b border-dotted border-stone-200">
                              <span className="text-sm font-bold text-stone-900">
                                {item.name}
                              </span>
                              <span className="text-base font-black px-2 py-0.5 bg-stone-100 rounded border border-stone-800">
                                x{item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.special_instructions && (
                        <div className="p-2.5 rounded-lg bg-stone-100 border border-stone-400 text-xs">
                          <strong className="block text-[10px] uppercase font-bold text-stone-700">SPECIAL INSTRUCTIONS:</strong>
                          <span className="text-stone-900 font-semibold">{order.special_instructions}</span>
                        </div>
                      )}

                      <div className="text-center text-[10px] text-stone-500 pt-2 border-t border-dashed border-stone-300">
                        KOT Generated · Ensure hot delivery for {order.arrival_time}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Close Button (No-Print) */}
                <div className="no-print-admin flex justify-end">
                  <button
                    type="button"
                    onClick={() => setInvoiceModalOrder(null)}
                    className="w-full py-2.5 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-bold transition cursor-pointer"
                  >
                    Close Invoice Viewer
                  </button>
                </div>

              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating Exit Button for quick return anytime */}
      <button
        type="button"
        onClick={handleExitAdmin}
        title="Exit Operations Panel to Customer Website"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-forest-900/95 hover:bg-forest-800 text-cream-50 text-xs font-bold shadow-2xl border-2 border-rust-500 backdrop-blur-md transition-all cursor-pointer hover:scale-105 active:scale-95"
      >
        <ArrowLeft size={15} className="text-rust-400" />
        <span>Exit to Customer Website</span>
      </button>

    </div>
  );
}
