import React, { useState, useEffect, lazy, Suspense } from 'react';
import LandingPage from './components/LandingPage';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Lazy-load portal, admin, and modal views so the landing page loads ultra-fast
const Navbar = lazy(() => import('./components/Navbar'));
const Sidebar = lazy(() => import('./components/Sidebar'));
const MobileNav = lazy(() => import('./components/MobileNav'));
const FavoritesView = lazy(() => import('./components/FavoritesView'));
const OrderMenu = lazy(() => import('./components/OrderMenu'));
const DashboardView = lazy(() => import('./components/DashboardView'));
const MyOrdersView = lazy(() => import('./components/MyOrdersView'));
const AboutSection = lazy(() => import('./components/AboutSection'));
const LocationSection = lazy(() => import('./components/LocationSection'));
const ReviewsSection = lazy(() => import('./components/ReviewsSection'));
const CartDrawer = lazy(() => import('./components/CartDrawer'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal'));
const OrderSuccessModal = lazy(() => import('./components/OrderSuccessModal'));
const TableReservationModal = lazy(() => import('./components/TableReservationModal'));
const ProfileModal = lazy(() => import('./components/ProfileModal'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const LegalModal = lazy(() => import('./components/LegalModal'));
const AuthModal = lazy(() => import('./components/AuthModal'));
const AddressesView = lazy(() => import('./components/SecondaryViews').then(m => ({ default: m.AddressesView })));
const PaymentMethodsView = lazy(() => import('./components/SecondaryViews').then(m => ({ default: m.PaymentMethodsView })));
const NotificationsView = lazy(() => import('./components/SecondaryViews').then(m => ({ default: m.NotificationsView })));
const RewardsView = lazy(() => import('./components/SecondaryViews').then(m => ({ default: m.RewardsView })));
const SettingsView = lazy(() => import('./components/SecondaryViews').then(m => ({ default: m.SettingsView })));
import { DISHES } from './data/dishes';

// Lazy-load API/Supabase client so vendor-supabase (~227KB) is never loaded on initial landing page render
const loadApi = () => import('./lib/api');

export default function App() {
  // View mode: 'landing' (First page with aesthetic animations) or 'portal' or 'admin'
  const [viewMode, setViewMode] = useState('landing');

  // Sold out dish IDs synced from admin
  const [soldOutDishIds, setSoldOutDishIds] = useState([]);

  // Dishes state
  const [dishes, setDishes] = useState(DISHES);

  // Favorites state: Persisted in localStorage so changes survive page refreshes
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('maison_favorites');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return [1, 2, 3, 4, 5, 6, 7];
  });

  // Cart state: items with id, name, price, prepTime, image, quantity
  const [cart, setCart] = useState([]);

  // Active navigation tab within the portal
  const [activeTab, setActiveTab] = useState('favorites');

  // Search input state
  const [searchQuery, setSearchQuery] = useState('');

  // User Profile for Guest / VIP Diner
  const [userProfile, setUserProfile] = useState({
    name: 'Elena Rostova',
    email: 'elena.rostova@grandambience.com',
    phone: '+91 9101414193',
    tier: 'Imperial Gold',
    points: 2450,
    avatar: null,
    address: 'Suite 402, 74 Royal Promenade, Luxury Hotel District'
  });

  // Placed Orders history (includes order placement time & arrival time)
  const [orders, setOrders] = useState([
    {
      orderId: 'MA-8092',
      items: [
        { id: 2, name: 'Slow Butter Curry', price: 360, quantity: 1, image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=400&q=80' },
        { id: 12, name: 'Garlic Butter Chur Chur Naan', price: 85, quantity: 2, image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=400&q=80' }
      ],
      customerName: 'Elena Rostova',
      customerPhone: '+91 9101414193',
      orderType: 'takeaway',
      orderDate: 'Today',
      orderTime: '03:10 PM',
      arrivalTime: '03:45 PM',
      grandTotal: 556,
      status: 'Kitchen Preparing (Ready at 03:45 PM)'
    }
  ]);

  // Customer Table Reservations history (synced live with Admin Approvals/Declines)
  const [customerReservations, setCustomerReservations] = useState(() => {
    try {
      const saved = localStorage.getItem('rk_customer_reservations');
      const deletedList = JSON.parse(localStorage.getItem('rk_customer_deleted_res') || '[]');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed
          .map((r, i) => ({ ...r, id: r.id || `RES-${1000 + i}` }))
          .filter(r => !deletedList.includes(String(r.id)));
      }
      if (deletedList.includes('RES-9577')) return [];
    } catch(e) {}
    return [
      {
        id: 'RES-9577',
        guest_name: 'Alex Morgan',
        guest_phone: '+91 9101414193',
        reservation_date: '2026-11-26',
        time_slot: '08:30 PM',
        party_size: '2 Guests',
        seating_area: 'Candlelight Courtyard',
        table_id: 'T1',
        table_name: 'Table 1 (Couple Candlelight)',
        special_requests: 'Anniversary celebration with candlelight flowers',
        status: 'Confirmed / Table Reserved'
      }
    ];
  });

  // Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Sommelier Cellar Reserve Tasting Ready', body: 'The 3:00 PM grand pairing of 24K saffron biryani & vintage cellar reserve is ready at Maison Aurelia.', time: '10m ago' },
    { id: 2, title: 'Concierge Order #MA-8092 Scheduled', body: 'Executive Chef has initiated preparation for your 03:45 PM arrival!', time: '15m ago' },
    { id: 3, title: 'Imperial Gold 15% Privilege Perk', body: 'Use privilege code AURELIA15 at checkout to enjoy 15% off.', time: '1h ago' }
  ]);

  // Modals state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [ordersModalSubTab, setOrdersModalSubTab] = useState('orders'); // 'orders' | 'reservations'
  const [legalModalConfig, setLegalModalConfig] = useState({ isOpen: false, tab: 'privacy' });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup');
  const [customerUser, setCustomerUser] = useState(null);

  // Restore signed-in customer session (if token present)
  useEffect(() => {
    loadApi()
      .then(api => api.fetchCurrentCustomer())
      .then(user => {
        if (user) {
          setCustomerUser(user);
          setUserProfile(prev => ({
            ...prev,
            name: user.name || prev.name,
            email: user.email || prev.email,
            phone: user.phone || prev.phone,
            address: user.address || prev.address,
            tier: user.tier || prev.tier,
            points: user.points ?? prev.points
          }));
          if (Array.isArray(user.favorites)) {
            setFavorites(user.favorites);
            try { localStorage.setItem('maison_favorites', JSON.stringify(user.favorites)); } catch(e) {}
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleAuthSuccess = (user, authMode) => {
    setCustomerUser(user);
    setUserProfile(prev => ({
      ...prev,
      name: user.name || prev.name,
      email: user.email || prev.email,
      phone: user.phone || prev.phone,
      address: user.address || prev.address,
      tier: user.tier || 'Imperial Member',
      points: user.points ?? 250
    }));
    if (Array.isArray(user.favorites)) {
      setFavorites(user.favorites);
      try { localStorage.setItem('maison_favorites', JSON.stringify(user.favorites)); } catch(e) {}
    }
    showToast(authMode === 'signup' ? `Welcome to Maison Aurelia, ${user.name}! (+250 pts)` : `Welcome back, ${user.name}!`);
  };

  const handleCustomerLogout = async () => {
    const api = await loadApi();
    api.setCustomerToken('');
    setCustomerUser(null);
    setUserProfile({
      name: 'Guest Diner',
      email: 'guest@maisonaurelia.com',
      phone: '+91 9101414193',
      tier: 'Guest Experience',
      points: 0,
      avatar: null,
      address: '74 Royal Promenade, Luxury Hotel District'
    });
    showToast('Signed out of your guest account', 'info');
  };

  // Sync hash (#admin, #portal) and browser back/forward navigation
  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash;
      const params = new URLSearchParams(window.location.search);
      if (h === '#admin') {
        setViewMode('admin');
      } else if (h === '#portal' || params.get('view') === 'portal') {
        setViewMode('portal');
      } else {
        // Return to homepage (landing page) when hash is empty, #landing, or on browser back arrow
        setViewMode('landing');
      }
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    window.addEventListener('popstate', checkHash);
    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('popstate', checkHash);
    };
  }, []);

  useEffect(() => {
    if (viewMode === 'landing') return;
    loadApi()
      .then(api => api.fetchSoldOutDishes())
      .then(ids => {
        if (Array.isArray(ids)) setSoldOutDishIds(ids);
      })
      .catch(err => console.error('Failed to load sold out dishes:', err));
  }, [viewMode]);

  // Sync customer orders from backend so approvals, cooking, declines, and ready statuses update live
  const syncCustomerOrders = async () => {
    try {
      const api = await loadApi();
      const liveOrders = await api.fetchOrdersFromBackend();
      if (Array.isArray(liveOrders) && liveOrders.length > 0) {
        const mapped = liveOrders.map(o => ({
          orderId: o.id || o.orderId,
          items: o.items,
          customerName: o.customer_name || o.customerName || 'Elena Rostova',
          customerPhone: o.customer_phone || o.customerPhone || '+91 9101414193',
          customerEmail: o.customer_email || o.customerEmail || 'elena.rostova@grandambience.com',
          orderType: o.order_type || o.orderType || 'takeaway',
          orderDate: o.order_date || o.orderDate || 'Today',
          orderTime: o.order_time || o.orderTime || '',
          arrivalTime: o.arrival_time || o.arrivalTime || '',
          grandTotal: o.grand_total || o.grandTotal || 0,
          status: o.status || 'Pending Approval'
        }));
        setOrders(mapped);
      }
    } catch (err) {
      console.warn('Customer orders sync notice:', err);
    }
  };

  // Sync customer reservations from backend so manager approvals & declines update in real-time
  const syncCustomerReservations = async () => {
    try {
      const api = await loadApi();
      const liveRes = await api.fetchReservationsFromBackend();
      let customerDeletedList = [];
      try {
        customerDeletedList = JSON.parse(localStorage.getItem('rk_customer_deleted_res') || '[]');
      } catch(e) {}

      let myIds = [];
      let myPhones = [];
      try {
        myIds = JSON.parse(localStorage.getItem('rk_my_res_ids') || '[]');
        myPhones = JSON.parse(localStorage.getItem('rk_my_booking_phones') || '[]');
      } catch(e) {}
      const userPhone = (userProfile.phone || '+91 9101414193').replace(/\s+/g, '');
      if (userPhone && !myPhones.includes(userPhone)) myPhones.push(userPhone);

      if (Array.isArray(liveRes)) {
        setCustomerReservations(prev => {
          // Map of live reservations for quick status lookup
          const liveMap = new Map();
          liveRes.forEach((r, i) => {
            const assignedId = String(r.id || `RES-${1000 + i}`);
            const rPhone = (r.guest_phone || r.guestPhone || '').replace(/\s+/g, '');
            const phoneKey = `${rPhone}_${r.reservation_date || ''}_${r.time_slot || ''}`;
            liveMap.set(assignedId, r);
            if (phoneKey) liveMap.set(phoneKey, r);
          });

          // 1. Keep existing customer reservations and update their status from live backend if available
          const updatedPrev = prev.map(p => {
            const pid = String(p.id);
            const pPhone = (p.guest_phone || p.guestPhone || '').replace(/\s+/g, '');
            const phoneKey = `${pPhone}_${p.reservation_date || ''}_${p.time_slot || ''}`;
            const liveMatch = liveMap.get(pid) || (phoneKey ? liveMap.get(phoneKey) : null);
            if (liveMatch) {
              return { ...p, ...liveMatch, status: liveMatch.status || p.status };
            }
            return p;
          }).filter(r => {
            const rPhone = (r.guest_phone || r.guestPhone || '').replace(/\s+/g, '');
            const idStr = String(r.id);
            const phoneKey = `${rPhone}_${r.reservation_date || ''}_${r.time_slot || ''}`;
            return !customerDeletedList.includes(idStr) && !customerDeletedList.includes(phoneKey);
          });

          // 2. Add any matching reservations from liveRes that match our phone or saved IDs
          const existingIds = new Set(updatedPrev.map(p => String(p.id)));
          liveRes.forEach((r, i) => {
            const idStr = String(r.id || `RES-${1000 + i}`);
            const rPhone = (r.guest_phone || r.guestPhone || '').replace(/\s+/g, '');
            const phoneKey = `${rPhone}_${r.reservation_date || ''}_${r.time_slot || ''}`;

            if (customerDeletedList.includes(idStr) || customerDeletedList.includes(phoneKey)) {
              return;
            }

            const isMine = myIds.includes(idStr) || myPhones.some(p => p && (rPhone.includes(p) || p.includes(rPhone)));
            if (isMine && !existingIds.has(idStr)) {
              updatedPrev.unshift({ ...r, id: idStr });
              existingIds.add(idStr);
            }
          });

          try {
            localStorage.setItem('rk_customer_reservations', JSON.stringify(updatedPrev));
          } catch(e) {}
          return updatedPrev;
        });
      }
    } catch (err) {
      console.warn('Customer reservations sync notice:', err);
    }
  };

  useEffect(() => {
    if (viewMode === 'landing') return;
    syncCustomerOrders();
    syncCustomerReservations();
    // Live poll every 8 seconds so customer immediately sees kitchen approvals or declines
    const interval = setInterval(() => {
      syncCustomerOrders();
      syncCustomerReservations();
    }, 8000);
    return () => clearInterval(interval);
  }, [viewMode]);

  const handleReservationSuccess = (newRes) => {
    try {
      const myIds = JSON.parse(localStorage.getItem('rk_my_res_ids') || '[]');
      if (newRes.id && !myIds.includes(String(newRes.id))) {
        myIds.push(String(newRes.id));
        localStorage.setItem('rk_my_res_ids', JSON.stringify(myIds));
      }
      const phone = (newRes.guest_phone || newRes.guestPhone || '').replace(/\s+/g, '');
      if (phone) {
        const myPhones = JSON.parse(localStorage.getItem('rk_my_booking_phones') || '[]');
        if (!myPhones.includes(phone)) {
          myPhones.push(phone);
          localStorage.setItem('rk_my_booking_phones', JSON.stringify(myPhones));
        }
      }
    } catch(e) {}

    setCustomerReservations(prev => {
      const updated = [newRes, ...prev.filter(r => String(r.id) !== String(newRes.id))];
      try {
        localStorage.setItem('rk_customer_reservations', JSON.stringify(updated));
      } catch(e) {}
      return updated;
    });

    setOrdersModalSubTab('reservations');
    showToast(`Table inquiry #${newRes.id || 'RES'} sent! Manager will review.`);
  };

  const handleDeleteCustomerOrder = async (orderId) => {
    setOrders(prev => prev.filter(o => String(o.orderId) !== String(orderId)));
    try {
      const api = await loadApi();
      await api.deleteOrderFromBackend(orderId);
      showToast(`Order #${orderId} deleted from history`);
    } catch (err) {
      console.error('Failed to delete order:', err);
    }
  };

  const handleDeleteCustomerReservation = async (resId, resObj = null) => {
    const idStr = String(resId);
    let deletedList = [];
    try {
      deletedList = JSON.parse(localStorage.getItem('rk_customer_deleted_res') || '[]');
    } catch(e) {}
    if (!deletedList.includes(idStr)) {
      deletedList.push(idStr);
    }
    if (resObj && (resObj.guest_phone || resObj.guestPhone)) {
      const p = (resObj.guest_phone || resObj.guestPhone).replace(/\s+/g, '');
      const d = resObj.reservation_date || resObj.reservationDate || '';
      const t = resObj.time_slot || resObj.timeSlot || '';
      deletedList.push(`${p}_${d}_${t}`);
    }
    try {
      localStorage.setItem('rk_customer_deleted_res', JSON.stringify(deletedList));
    } catch(e) {}

    setCustomerReservations(prev => {
      const updated = prev.filter((r, idx) => {
        const rid = String(r.id || `RES-${1000 + idx}`);
        if (rid === idStr) return false;
        if (resObj) {
          const rPhone = (r.guest_phone || r.guestPhone || '').replace(/\s+/g, '');
          const objPhone = (resObj.guest_phone || resObj.guestPhone || '').replace(/\s+/g, '');
          const rSlot = r.time_slot || r.timeSlot || '';
          const objSlot = resObj.time_slot || resObj.timeSlot || '';
          if (rPhone && rPhone === objPhone && rSlot === objSlot) return false;
        }
        return true;
      });
      try {
        localStorage.setItem('rk_customer_reservations', JSON.stringify(updated));
      } catch(e) {}
      return updated;
    });

    try {
      const api = await loadApi();
      await api.deleteReservationFromBackend(resId, resObj);
      showToast(`Reservation #${resId} deleted`);
    } catch (err) {
      console.error('Failed to delete reservation:', err);
    }
  };

  const handleOpenAdmin = () => {
    window.location.hash = 'admin';
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitAdmin = () => {
    try {
      history.pushState(null, '', window.location.pathname + window.location.search);
    } catch(e) {
      window.location.hash = '';
    }
    setViewMode('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Toggle favorite dish (persisted to localStorage & synced to signed-in account)
  const handleToggleFavorite = (dishId) => {
    const exists = favorites.includes(dishId);
    const updatedFavs = exists ? favorites.filter(id => id !== dishId) : [...favorites, dishId];
    setFavorites(updatedFavs);
    try {
      localStorage.setItem('maison_favorites', JSON.stringify(updatedFavs));
    } catch(e) {}
    if (customerUser) {
      loadApi().then(api => api.syncCustomerFavorites(updatedFavs)).catch(() => {});
    }
    if (exists) {
      showToast('Removed from favorites', 'info');
    } else {
      showToast('Added to your favorites wishlist ❤️');
    }
  };

  // Add single dish to cart
  const handleAddToCart = (dish) => {
    const existing = cart.find(item => item.id === dish.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...dish, quantity: 1 }]);
    }
    showToast(`Added "${dish.name}" to cart`);
  };

  // Update cart item quantity
  const handleUpdateCartQty = (dishId, newQty) => {
    if (newQty <= 0) {
      setCart(cart.filter(item => item.id !== dishId));
      showToast('Item removed from cart', 'info');
    } else {
      setCart(cart.map(item => 
        item.id === dishId ? { ...item, quantity: newQty } : item
      ));
    }
  };

  // Clear cart
  const handleClearCart = () => {
    setCart([]);
    showToast('Cart cleared', 'info');
  };

  // Add all favorites to cart
  const handleAddAllFavoritesToCart = (favDishes) => {
    if (favDishes.length === 0) return;

    let updatedCart = [...cart];
    favDishes.forEach(dish => {
      const idx = updatedCart.findIndex(item => item.id === dish.id);
      if (idx >= 0) {
        updatedCart[idx].quantity += 1;
      } else {
        updatedCart.push({ ...dish, quantity: 1 });
      }
    });

    setCart(updatedCart);
    showToast(`Added all ${favDishes.length} favorite dishes to your cart! 🛍️`);
    setIsCartOpen(true);
  };

  // Quick order dish from main website
  const handleQuickOrderDish = (dish) => {
    handleAddToCart(dish);
    showToast(`Added ${dish.name} to your dining order!`);
    setIsCartOpen(true);
  };

  // Reorder items from past order
  const handleReorder = (items) => {
    let updatedCart = [...cart];
    items.forEach(item => {
      const idx = updatedCart.findIndex(i => i.id === item.id);
      if (idx >= 0) {
        updatedCart[idx].quantity += item.quantity;
      } else {
        updatedCart.push({ ...item });
      }
    });
    setCart(updatedCart);
    showToast('Items added to cart from past order!');
    setIsCartOpen(true);
  };

  // Handle successful order placement with custom timing
  const handleOrderSuccess = async (orderData) => {
    setOrders(prev => [orderData, ...prev]);
    setCart([]);
    setIsCheckoutOpen(false);
    setLastPlacedOrder(orderData);
    setIsSuccessModalOpen(true);

    // Save order through unified API client and immediately refresh
    const api = await loadApi();
    await api.submitOrderToBackend(orderData);
    syncCustomerOrders();

    setUserProfile(prev => ({
      ...prev,
      points: prev.points + 50
    }));

    showToast(`Order #${orderData.orderId} inquiry sent! Awaiting kitchen approval.`);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Transition from landing page to the restaurant ordering application
  const handleEnterApp = (targetTab = 'dashboard') => {
    setActiveTab(targetTab);
    setViewMode('portal');
    try {
      window.location.hash = '#portal';
    } catch(e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToLanding = () => {
    setViewMode('landing');
    try {
      window.location.hash = '#landing';
    } catch(e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={`min-h-screen flex flex-col transition-all ${
      viewMode === 'landing' 
        ? 'bg-[#1F3D2B] text-[#E8DCC4] selection:bg-[#E8DCC4] selection:text-[#1F3D2B]' 
        : 'bg-[#F0F9F3] text-[#192B1F] selection:bg-[#2E6F40] selection:text-[#CFFFDC]'
    }`}>
      
      {/* Conditional Rendering between Landing Page, Admin Panel, and Portal */}
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0F0904] text-[#FDFBD4] text-sm font-serif">
          Loading Maison Aurelia...
        </div>
      }>
      {viewMode === 'admin' ? (
        <AdminPanel
          onExitAdmin={handleExitAdmin}
          soldOutDishIds={soldOutDishIds}
          onToggleSoldOutDish={(dishId) => {
            setSoldOutDishIds(prev => 
              prev.includes(dishId) ? prev.filter(id => id !== dishId) : [...prev, dishId]
            );
          }}
        />
      ) : viewMode === 'landing' ? (
        <LandingPage
          onEnterApp={handleEnterApp}
          onOpenReservation={() => setIsReservationOpen(true)}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenOrders={(subTab = 'orders') => {
            setOrdersModalSubTab(subTab);
            setIsOrdersModalOpen(true);
          }}
          onOpenProfile={() => setIsProfileOpen(true)}
          onQuickOrderDish={handleQuickOrderDish}
          favoritesCount={favorites.length}
          cartCount={totalCartCount}
          orders={orders}
          reservations={customerReservations}
          customerUser={customerUser}
          onOpenAuth={(mode = 'signup') => {
            setAuthModalMode(mode);
            setIsAuthModalOpen(true);
          }}
          onLogoutCustomer={handleCustomerLogout}
          onOpenAdmin={handleOpenAdmin}
          onOpenLegal={(tab) => setLegalModalConfig({ isOpen: true, tab: tab || 'privacy' })}
        />
      ) : (
        /* =========================================================================
            VIEW 2: RESTAURANT ORDERING & ACCOUNT PORTAL (Reference Layout)
           ========================================================================= */
        <>
          {/* Top Navigation */}
          <Navbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            cartCount={totalCartCount}
            favoritesCount={favorites.length}
            onOpenCart={() => setIsCartOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenReservation={() => setIsReservationOpen(true)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            userProfile={userProfile}
            customerUser={customerUser}
            onOpenAuth={(mode = 'signup') => {
              setAuthModalMode(mode);
              setIsAuthModalOpen(true);
            }}
            onLogoutCustomer={handleCustomerLogout}
            onReturnToLanding={handleReturnToLanding}
            onOpenAdmin={handleOpenAdmin}
          />

          {/* Main Container */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-8">
            
            {/* Quick banner indicating back to landing */}
            <div className="mb-4 hidden sm:flex items-center justify-between bg-[#CFFFDC]/40 border border-[#68BA7F]/40 px-4 py-2 rounded-2xl text-xs text-[#253D2C]">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#2E6F40] animate-pulse"></span>
                <span>You are in <strong>Maison Aurelia Grand Dining Portal</strong>.</span>
              </span>
              <div className="flex items-center gap-4">
                <button
                  onClick={handleOpenAdmin}
                  className="text-[#253D2C] hover:text-[#2E6F40] font-bold flex items-center gap-1 cursor-pointer"
                >
                  🔒 Staff / Admin Panel
                </button>
                <button
                  onClick={handleReturnToLanding}
                  className="text-[#2E6F40] hover:text-[#192B1F] font-bold hover:underline"
                >
                  ← Return to Animated Landing Page
                </button>
              </div>
            </div>

            {/* Mobile Nav: Compact profile & horizontal pills (Instantly visible on mobile!) */}
            <MobileNav
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              favoritesCount={favorites.length}
              ordersCount={orders.length}
              reservationsCount={customerReservations.length}
              cartCount={totalCartCount}
              notificationsCount={notifications.length}
              userProfile={userProfile}
              customerUser={customerUser}
              onOpenAuth={(mode = 'signup') => {
                setAuthModalMode(mode);
                setIsAuthModalOpen(true);
              }}
              onLogoutCustomer={handleCustomerLogout}
              onOpenCart={() => setIsCartOpen(true)}
              onOpenReservation={() => setIsReservationOpen(true)}
              onOpenProfile={() => setIsProfileOpen(true)}
              onReturnToLanding={handleReturnToLanding}
              onOpenAdmin={handleOpenAdmin}
            />

            {/* Responsive Layout: Sidebar on left + Content Area */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              
              {/* Left Sidebar matching reference image (Only on desktop/laptop) */}
              <Sidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                favoritesCount={favorites.length}
                ordersCount={orders.length}
                reservationsCount={customerReservations.length}
                notificationsCount={notifications.length}
                userProfile={userProfile}
                customerUser={customerUser}
                onOpenAuth={(mode = 'signup') => {
                  setAuthModalMode(mode);
                  setIsAuthModalOpen(true);
                }}
                onLogoutCustomer={handleCustomerLogout}
                onOpenProfile={() => setIsProfileOpen(true)}
                onOpenReservation={() => setIsReservationOpen(true)}
                onReturnToLanding={handleReturnToLanding}
                onOpenAdmin={handleOpenAdmin}
              />

              {/* Right Main Content Area */}
              <div className="flex-1 min-w-0 w-full">
                
                {activeTab === 'favorites' && (
                  <FavoritesView
                    dishes={dishes}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    cart={cart}
                    onAddToCart={handleAddToCart}
                    onUpdateCartQty={handleUpdateCartQty}
                    onAddAllFavoritesToCart={handleAddAllFavoritesToCart}
                    onExploreMenu={() => setActiveTab('menu')}
                    soldOutDishIds={soldOutDishIds}
                  />
                )}

                {activeTab === 'dashboard' && (
                  <DashboardView
                    dishes={dishes}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    cart={cart}
                    onAddToCart={handleAddToCart}
                    onUpdateCartQty={handleUpdateCartQty}
                    onExploreMenu={() => setActiveTab('menu')}
                    onOpenReservation={() => setIsReservationOpen(true)}
                    onViewReservations={() => {
                      setOrdersModalSubTab('reservations');
                      handleEnterApp('orders');
                    }}
                    ordersCount={orders.length}
                    reservations={customerReservations}
                    userProfile={userProfile}
                    soldOutDishIds={soldOutDishIds}
                  />
                )}

                {activeTab === 'menu' && (
                  <OrderMenu
                    dishes={dishes}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    cart={cart}
                    onAddToCart={handleAddToCart}
                    onUpdateCartQty={handleUpdateCartQty}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    soldOutDishIds={soldOutDishIds}
                  />
                )}

                {activeTab === 'orders' && (
                  <MyOrdersView
                    orders={orders}
                    reservations={customerReservations}
                    initialSubTab={ordersModalSubTab}
                    onExploreMenu={() => setActiveTab('menu')}
                    onReorder={handleReorder}
                    onOpenReservation={() => setIsReservationOpen(true)}
                    onDeleteOrder={handleDeleteCustomerOrder}
                    onDeleteReservation={handleDeleteCustomerReservation}
                  />
                )}

                {activeTab === 'story' && (
                  <AboutSection
                    onExploreMenu={() => setActiveTab('menu')}
                    onOpenReservation={() => setIsReservationOpen(true)}
                  />
                )}

                {activeTab === 'reviews' && (
                  <ReviewsSection />
                )}

                {activeTab === 'contact' && (
                  <LocationSection
                    onOpenReservation={() => setIsReservationOpen(true)}
                  />
                )}

                {activeTab === 'addresses' && (
                  <AddressesView onShowToast={showToast} />
                )}

                {activeTab === 'payment' && (
                  <PaymentMethodsView onShowToast={showToast} />
                )}

                {activeTab === 'notifications' && (
                  <NotificationsView
                    notifications={notifications}
                    onClear={() => {
                      setNotifications([]);
                      showToast('All notifications marked as read');
                    }}
                  />
                )}

                {activeTab === 'rewards' && (
                  <RewardsView onShowToast={showToast} />
                )}

                {activeTab === 'settings' && (
                  <SettingsView onShowToast={showToast} />
                )}

              </div>

            </div>

          </main>

          {/* Footer */}
          <Footer
            setActiveTab={setActiveTab}
            onOpenReservation={() => setIsReservationOpen(true)}
            onOpenAdmin={handleOpenAdmin}
            onOpenLegal={(tab) => setLegalModalConfig({ isOpen: true, tab: tab || 'privacy' })}
          />
        </>
      )}

      {/* Cart Drawer Slide-over */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateCartQty={handleUpdateCartQty}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Checkout Modal with Custom Ordered Time & Customer Arrival Time */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        userProfile={userProfile}
        isAuthenticatedCustomer={Boolean(customerUser)}
        onOpenAuth={() => {
          setAuthModalMode('signup');
          setIsAuthModalOpen(true);
        }}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Order Confirmation / Celebration Modal */}
      {isSuccessModalOpen && lastPlacedOrder && (
        <OrderSuccessModal
          isOpen={isSuccessModalOpen}
          order={lastPlacedOrder}
          onClose={() => {
            setIsSuccessModalOpen(false);
            setLastPlacedOrder(null);
          }}
          onViewOrders={() => {
            setIsSuccessModalOpen(false);
            setLastPlacedOrder(null);
            setIsOrdersModalOpen(true);
          }}
        />
      )}

      {/* Table Reservation Modal */}
      <TableReservationModal
        isOpen={isReservationOpen}
        onClose={() => setIsReservationOpen(false)}
        userProfile={userProfile}
        onReservationSuccess={handleReservationSuccess}
        onViewReservations={() => {
          setIsReservationOpen(false);
          setOrdersModalSubTab('reservations');
          setIsOrdersModalOpen(true);
        }}
      />

      {/* Profile Editor Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        userProfile={userProfile}
        onUpdateProfile={(updated) => {
          setUserProfile(updated);
          if (customerUser) {
            loadApi()
              .then(api => api.updateCustomerAccountProfile({
                name: updated.name,
                phone: updated.phone,
                address: updated.address
              }))
              .catch(() => {});
          }
          showToast('Profile information updated successfully');
        }}
      />

      {/* Customer Sign Up / Sign In Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        currentFavorites={favorites}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Dining Orders & Reservations Tracking Modal */}
      {isOrdersModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
          <div className="bg-[#E8DCC4] text-[#1F3D2B] w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-[#1F3D2B]/20">
            {/* Modal Header */}
            <div className="p-4 sm:p-6 bg-[#1F3D2B] text-[#E8DCC4] flex items-center justify-between border-b border-[#E8DCC4]/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#162D1F] border border-[#E8DCC4]/30 flex items-center justify-center text-[#E8DCC4]">
                  <ShoppingBag size={18} />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">Your Dining & Reservations</h2>
                  <p className="text-xs text-[#E8DCC4]/70">Track live orders and confirmed tables at Maison Aurelia</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsOrdersModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#162D1F] hover:bg-[#E8DCC4] hover:text-[#1F3D2B] text-[#E8DCC4] flex items-center justify-center transition cursor-pointer text-sm font-bold"
                aria-label="Close orders modal"
              >
                ✕
              </button>
            </div>
            {/* Modal Content */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-[#F4EDE0]">
              <MyOrdersView 
                orders={orders}
                reservations={customerReservations}
                initialSubTab={ordersModalSubTab}
                onExploreMenu={() => {
                  setIsOrdersModalOpen(false);
                  const el = document.getElementById('menu');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                onReorder={handleReorder}
                onOpenReservation={() => {
                  setIsOrdersModalOpen(false);
                  setIsReservationOpen(true);
                }}
                onDeleteOrder={handleDeleteCustomerOrder}
                onDeleteReservation={handleDeleteCustomerReservation}
              />
            </div>
          </div>
        </div>
      )}

      {/* Legal & Privacy Policy Modal */}
      <LegalModal
        isOpen={legalModalConfig.isOpen}
        initialTab={legalModalConfig.tab}
        onClose={() => setLegalModalConfig({ isOpen: false, tab: 'privacy' })}
      />
      </Suspense>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

    </div>
  );
}
