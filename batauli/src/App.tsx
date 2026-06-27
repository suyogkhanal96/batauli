import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Search, User, ArrowRight, Star, X, 
  Menu, ChevronRight, SlidersHorizontal, Info, Sparkles, AlertCircle, Play,
  Mountain, Leaf, Waves, Globe
} from 'lucide-react';
import { Product, CartItem, User as UserType } from './types';
import AuthModal from './components/AuthModal';
import CartDrawer from './components/CartDrawer';
import AdminDashboard from './components/AdminDashboard';

export function BatauliLogo({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 120" 
      className={className} 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="4" 
      strokeLinecap="miter" 
      strokeLinejoin="miter"
    >
      <path d="M 30,15 L 30,105" strokeWidth="6" />
      <path d="M 30,15 L 75,15 L 90,38 L 65,60 L 30,60" />
      <path d="M 30,60 L 65,60 L 90,82 L 75,105 L 30,105" />
    </svg>
  );
}

export default function App() {
  // Global Auth State
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Cart State (Persisted in localStorage)
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // UI States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  // Product States
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [productDetail, setProductDetail] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  
  // Lookbook Modal State
  const [lookbookIndex, setLookbookIndex] = useState<number | null>(null);
  const [lookbookMapping, setLookbookMapping] = useState<Record<string, string>>({});

  // Newsletter State
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  // Countdown timer: 04 Days, 12 Hours, 33 Minutes, 09 Seconds
  const [timeLeft, setTimeLeft] = useState({
    days: 4,
    hours: 12,
    minutes: 33,
    seconds: 9
  });

  // Reference hooks for smooth scroll anchors
  const shopRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const lookbookRef = useRef<HTMLDivElement>(null);
  const lookbookContainerRef = useRef<HTMLDivElement>(null);

  // Lookbook drag-to-scroll states
  const [isLookbookDragging, setIsLookbookDragging] = useState(false);
  const lookbookDragStartX = useRef(0);
  const lookbookDragStartScrollLeft = useRef(0);
  const lookbookHasMoved = useRef(false);

  const handleLookbookMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!lookbookContainerRef.current) return;
    setIsLookbookDragging(true);
    lookbookHasMoved.current = false;
    lookbookDragStartX.current = e.clientX;
    lookbookDragStartScrollLeft.current = lookbookContainerRef.current.scrollLeft;
  };

  const handleLookbookMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLookbookDragging || !lookbookContainerRef.current) return;
    e.preventDefault();
    const x = e.clientX;
    const walk = (x - lookbookDragStartX.current) * 1.5;
    if (Math.abs(walk) > 5) {
      lookbookHasMoved.current = true;
    }
    lookbookContainerRef.current.scrollLeft = lookbookDragStartScrollLeft.current - walk;
  };

  const handleLookbookMouseUpOrLeave = () => {
    setIsLookbookDragging(false);
  };

  // 1. Initial hydration and scroll triggers
  useEffect(() => {
    // Scroll blur trigger
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);

    // Sync auth from localStorage
    const savedToken = localStorage.getItem('batauli_token');
    const savedUser = localStorage.getItem('batauli_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    // Sync cart from localStorage
    const savedCart = localStorage.getItem('batauli_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart([]);
      }
    }

    // Load BATAULI Products & lookbook assets mapping
    fetchProducts();
    fetchLookbookAssets();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync cart helper
  useEffect(() => {
    localStorage.setItem('batauli_cart', JSON.stringify(cart));
  }, [cart]);

  // 2. Countdown timer interval logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        } else {
          // Reset countdown on complete to keep preview active
          return { days: 4, hours: 12, minutes: 33, seconds: 9 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 3. API Actions
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
        setFilteredProducts(data);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    }
  };

  const fetchLookbookAssets = async () => {
    try {
      const response = await fetch('/api/assets/lookbook');
      if (response.ok) {
        const data = await response.json();
        setLookbookMapping(data);
      }
    } catch (err) {
      console.error('Failed to load lookbook assets:', err);
    }
  };

  // Filter products on category or search query change
  useEffect(() => {
    let result = products;

    if (categoryFilter !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === categoryFilter.toLowerCase());
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    setFilteredProducts(result);
  }, [categoryFilter, searchQuery, products]);

  // Auth Modal Callback handler
  const handleAuthSuccess = (u: UserType, t: string) => {
    setUser(u);
    setToken(t);
    localStorage.setItem('batauli_token', t);
    localStorage.setItem('batauli_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setIsAdminOpen(false);
    localStorage.removeItem('batauli_token');
    localStorage.removeItem('batauli_user');
  };

  // 4. Cart Logic Handlers
  const handleAddToCart = (product: Product, size: string, qty: number = 1) => {
    if (!size) {
      alert('Please select a size first.');
      return;
    }
    setCart(prev => {
      const existsIdx = prev.findIndex(item => item.productId === product.id && item.size === size);
      if (existsIdx > -1) {
        const updated = [...prev];
        updated[existsIdx].quantity = Math.min(product.stock, updated[existsIdx].quantity + qty);
        return updated;
      } else {
        return [...prev, {
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.imageUrls?.[0] || '',
          quantity: qty,
          size: size,
          stock: product.stock
        }];
      }
    });
    setIsCartOpen(true);
    setProductDetail(null); // Close detail modal on add
  };

  const handleUpdateCartQty = (prodId: string, size: string, newQty: number) => {
    if (newQty < 1) {
      handleRemoveCartItem(prodId, size);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.productId === prodId && item.size === size) {
        return { ...item, quantity: Math.min(item.stock, newQty) };
      }
      return item;
    }));
  };

  const handleRemoveCartItem = (prodId: string, size: string) => {
    setCart(prev => prev.filter(item => !(item.productId === prodId && item.size === size)));
  };

  // Newsletter Submit
  const handleSubscribeNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setNewsletterStatus('error');
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }

    setNewsletterStatus('loading');
    try {
      const r = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      const d = await r.json();
      if (r.ok) {
        setNewsletterStatus('success');
        setNewsletterMsg(d.message || 'Subscribed successfully!');
        setNewsletterEmail('');
      } else {
        throw new Error(d.message || 'Subscription failed');
      }
    } catch (err: any) {
      setNewsletterStatus('error');
      setNewsletterMsg(err.message || 'An unexpected error occurred.');
    }
  };

  // Smooth Scroll Helper
  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    setMobileMenuOpen(false);
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Lookbook slides
  const lookbookImages = [
    lookbookMapping.yellow_tracksuit,
    lookbookMapping.male_portrait,
    lookbookMapping.flower_dress,
    lookbookMapping.yellow_tracksuit,
    lookbookMapping.red_tee
  ].filter(Boolean);

  // Quick Action triggers
  const openProductDetail = (p: Product) => {
    setProductDetail(p);
    setSelectedSize(p.sizes[0] || 'M');
  };

  const cartTotalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Render Admin Dashboard exclusively if open and user is admin
  if (isAdminOpen && user?.isAdmin && token) {
    return (
      <AdminDashboard
        token={token}
        products={products}
        onRefreshProducts={fetchProducts}
        onClose={() => setIsAdminOpen(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gold-dominant selection:bg-gold-bright selection:text-black overflow-x-hidden relative" id="batauli-app-root">
      
      {/* 0. GLOBAL DECORATIVE POSTER BACKGROUND & GRAIN */}
      <div className="noise-overlay" />
      
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none">
        {/* Vignette Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,#000000_100%)] opacity-85" />
        
        {/* Drifting Background Dust/Smoke Spots */}
        <div className="absolute top-[5%] left-[-15%] w-[60vw] h-[60vw] rounded-full bg-gold-dark/5 blur-[130px] mix-blend-screen animate-float-slow" />
        <div className="absolute top-[35%] right-[-15%] w-[55vw] h-[55vw] rounded-full bg-gold-dominant/4 blur-[150px] mix-blend-screen animate-float-slow" style={{ animationDelay: '3.5s' }} />
        <div className="absolute bottom-[10%] left-[5%] w-[70vw] h-[70vw] rounded-full bg-gold-dark/3 blur-[180px] mix-blend-screen animate-float-slow" style={{ animationDelay: '7s' }} />
        
        {/* Subtle Luxury Technical Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(197,168,128,0.012)_1px,transparent_1px),linear-gradient(to_bottom,rgba(197,168,128,0.012)_1px,transparent_1px)] bg-[size:56px_56px] opacity-45" />

        {/* Vertical Border lines flanking content */}
        <div className="absolute top-0 bottom-0 left-[6%] w-[1px] bg-neutral-900/40 hidden xl:block" />
        <div className="absolute top-0 bottom-0 right-[6%] w-[1px] bg-neutral-900/40 hidden xl:block" />
      </div>
      
      {/* 1. NAVBAR */}
      <nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled 
            ? 'bg-[#0A0A0A]/95 backdrop-blur-md border-b border-neutral-900/40 py-2 shadow-[0_4px_25px_rgba(0,0,0,0.4)]' 
            : 'bg-[#0A0A0A]/50 backdrop-blur-sm border-b border-transparent py-2.5'
        }`}
        id="navbar"
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          
          {/* Menu Button for Mobile */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden text-neutral-400 hover:text-gold-bright transition-colors"
            id="nav-menu-btn"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Logo */}
          <div className="flex-1 md:flex-none flex justify-center md:justify-start">
            <a 
              href="#" 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="font-display font-extrabold text-lg uppercase tracking-widest text-gold-dominant relative group flex items-center space-x-2"
              id="brand-logo"
            >
              <BatauliLogo className="w-4 h-5 text-gold-dominant group-hover:text-gold-bright transition-colors" />
              <span>BATAULI</span>
              <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-gold-dominant group-hover:w-full transition-all duration-300"></span>
            </a>
          </div>

          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center space-x-10 text-[11px] font-mono uppercase tracking-widest text-neutral-400" id="desktop-nav-links">
            <button onClick={() => scrollToSection(shopRef)} className="hover:text-gold-bright transition-colors cursor-pointer relative py-1 group">
              Shop
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold-dominant group-hover:w-full transition-all duration-300"></span>
            </button>
            <button onClick={() => scrollToSection(shopRef)} className="hover:text-gold-bright transition-colors cursor-pointer relative py-1 group">
              Drops
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold-dominant group-hover:w-full transition-all duration-300"></span>
            </button>
            <button onClick={() => scrollToSection(lookbookRef)} className="hover:text-gold-bright transition-colors cursor-pointer relative py-1 group">
              Lookbook
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold-dominant group-hover:w-full transition-all duration-300"></span>
            </button>
            <button onClick={() => scrollToSection(aboutRef)} className="hover:text-gold-bright transition-colors cursor-pointer relative py-1 group">
              About
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold-dominant group-hover:w-full transition-all duration-300"></span>
            </button>
            <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="hover:text-gold-bright transition-colors cursor-pointer relative py-1 group">
              Contact
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gold-dominant group-hover:w-full transition-all duration-300"></span>
            </button>
          </div>

          {/* Action Icons */}
          <div className="flex items-center space-x-5 text-neutral-400">
            {/* Search Input Toggle */}
            <div className="relative flex items-center justify-end" id="search-control">
              <AnimatePresence>
                {searchOpen && (
                  <motion.input
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 150, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    type="text"
                    placeholder="Search drops..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="absolute right-8 bg-neutral-950/95 border border-neutral-800/85 rounded-full px-3 py-1 text-[11px] font-mono text-gold-bright placeholder-neutral-600 focus:outline-none focus:border-gold-dominant focus:ring-1 focus:ring-gold-dominant shadow-xl z-20"
                  />
                )}
              </AnimatePresence>
              <button 
                onClick={() => setSearchOpen(!searchOpen)} 
                className="hover:text-gold-bright transition-colors cursor-pointer p-1 z-10"
                id="search-icon-btn"
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>
            </div>

            {/* Profile / Admin dashboard access */}
            {user ? (
              <div className="flex items-center space-x-3 text-xs" id="user-profile-menu">
                <span className="hidden lg:inline text-[10px] font-mono text-neutral-500 uppercase">
                  Hi, {user.name.split(' ')[0]}
                </span>
                {user.isAdmin && (
                  <button
                    onClick={() => setIsAdminOpen(true)}
                    className="px-2.5 py-0.5 rounded border border-gold-dark text-[10px] font-mono text-gold-dominant hover:bg-gold-dominant hover:text-black transition-all cursor-pointer"
                  >
                    Portal
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="hover:text-gold-bright transition-colors font-mono text-[10px] uppercase tracking-wider"
                  title="Sign Out"
                >
                  Exit
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthOpen(true)} 
                className="hover:text-gold-bright transition-colors cursor-pointer p-1"
                id="profile-icon-btn"
              >
                <User className="h-4 w-4" />
              </button>
            )}

            {/* Cart Icon */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="hover:text-gold-bright transition-colors cursor-pointer p-1 relative flex items-center"
              id="cart-icon-btn"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartTotalQty > 0 && (
                <motion.span
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-gold-dominant text-black font-mono font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-lg"
                >
                  {cartTotalQty}
                </motion.span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Navigation Links */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="absolute inset-y-0 left-0 w-full max-w-xs bg-[#0A0A0A] p-8 border-r border-neutral-900 text-gold-dominant flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between border-b border-neutral-900 pb-6 mb-10">
                  <span className="font-display font-extrabold tracking-widest text-lg gold-gradient-text">BATAULI</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="text-neutral-400 hover:text-gold-bright p-1">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="flex flex-col space-y-6 text-sm font-mono uppercase tracking-wider">
                  <button onClick={() => scrollToSection(shopRef)} className="text-left py-2 hover:text-gold-bright text-neutral-400 transition-colors">
                    Shop
                  </button>
                  <button onClick={() => scrollToSection(shopRef)} className="text-left py-2 hover:text-gold-bright text-neutral-400 transition-colors">
                    Drops
                  </button>
                  <button onClick={() => scrollToSection(lookbookRef)} className="text-left py-2 hover:text-gold-bright text-neutral-400 transition-colors">
                    Lookbook
                  </button>
                  <button onClick={() => scrollToSection(aboutRef)} className="text-left py-2 hover:text-gold-bright text-neutral-400 transition-colors">
                    About
                  </button>
                  <button onClick={() => { setMobileMenuOpen(false); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }} className="text-left py-2 hover:text-gold-bright text-neutral-400 transition-colors">
                    Contact
                  </button>
                </div>
              </div>

              <div className="border-t border-neutral-900 pt-6 text-xs text-neutral-500 font-mono space-y-2">
                <p>NEPAL STREETWEAR SINCE 2026</p>
                <p>CRAFTED FOR THE STREETS.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center px-6 md:px-12 overflow-hidden bg-black" id="hero-section">
        {/* Cinematic Backdrop ambient glows */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-gold-dominant/[0.012] blur-[150px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-gold-dominant/[0.012] blur-[180px] pointer-events-none" />

        {/* Giant outline of the B logo in the right background matching the poster */}
        <div className="absolute right-[-2%] top-[10%] w-[38%] h-[80%] opacity-[0.035] pointer-events-none z-0 hidden lg:block select-none">
          <svg 
            viewBox="0 0 100 120" 
            className="w-full h-full text-gold-dominant" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.2"
          >
            <path d="M 30,15 L 30,105" />
            <path d="M 30,15 L 75,15 L 90,38 L 65,60 L 30,60" />
            <path d="M 30,60 L 65,60 L 90,82 L 75,105 L 30,105" />
          </svg>
        </div>

        {/* Left Side vertical brand elements matching the poster */}
        <div className="absolute left-6 lg:left-12 top-[20%] bottom-[20%] flex flex-col items-center justify-between z-10 hidden lg:flex pointer-events-none select-none">
          <div className="text-[9px] font-mono tracking-[0.4em] uppercase text-neutral-600 transform -rotate-90 origin-left translate-y-28 whitespace-nowrap">
            TIMELESS APPAREL. — ROOTED IN CULTURE.
          </div>
          <div className="w-[1px] h-36 bg-gold-dark/20" />
          <div className="text-[9px] font-mono tracking-[0.5em] uppercase text-gold-dark transform -rotate-90 origin-left translate-y-8 whitespace-nowrap">
            EST. 2026
          </div>
        </div>

        {/* Right Side bottom box: Butwal Nepal matching the poster */}
        <div className="absolute right-6 lg:right-12 bottom-12 z-10 hidden lg:block pointer-events-none select-none">
          <div className="poster-box px-4 py-2 bg-neutral-950/80 backdrop-blur-sm text-center">
            <p className="text-[9px] font-mono text-gold-bright uppercase tracking-[0.25em] leading-tight">BUTWAL</p>
            <p className="text-[9px] font-mono text-gold-dark uppercase tracking-[0.25em] leading-tight mt-0.5">NEPAL</p>
          </div>
        </div>

        {/* Hero content container */}
        <div className="max-w-4xl mx-auto text-center z-10 flex flex-col items-center pt-24 pb-20 md:py-16">
          
          {/* Poster-like Logo and Subheader */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex flex-col items-center mb-5 md:mb-6"
          >
            <BatauliLogo className="w-12 h-16 text-gold-dominant mb-3 drop-shadow-[0_0_12px_rgba(197,168,128,0.2)]" />
            <h2 className="font-display font-extrabold text-xl tracking-[0.3em] uppercase gold-gradient-text">
              BATAULI
            </h2>
            <p className="text-[9px] font-mono tracking-[0.45em] uppercase text-gold-dark mt-1.5">
              ROOTED WEST.
            </p>
          </motion.div>

          {/* Title block with COMING Soon styling */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col items-center justify-center relative select-none w-full max-w-2xl px-4"
          >
            <span className="text-[10px] sm:text-xs font-mono tracking-[0.5em] text-gold-accent/80 uppercase mb-1.5">
              SOMETHING REAL IS
            </span>
            <div className="relative flex flex-col items-center justify-center w-full">
              {/* Giant COMING */}
              <span className="font-display font-black text-5xl sm:text-7xl lg:text-[7.5rem] tracking-[0.06em] leading-[0.85] text-neutral-950 uppercase selection:bg-transparent" style={{ WebkitTextStroke: '1.5px rgba(197, 168, 128, 0.35)', color: '#090909', textShadow: '0 0 40px rgba(0,0,0,0.85)' }}>
                COMING
              </span>
              {/* Overlapping cursive Soon */}
              <span className="absolute bottom-[-10px] sm:bottom-[-20px] font-cursive italic text-4xl sm:text-6xl lg:text-7xl text-gold-bright tracking-normal lowercase transform -rotate-6 select-none" style={{ fontFamily: "'Alex Brush', cursive", textShadow: '0 4px 12px rgba(0,0,0,0.95), 0 0 20px rgba(197,168,128,0.4)' }}>
                Soon
              </span>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-xs sm:text-sm text-neutral-400 font-light tracking-[0.1em] mt-8 md:mt-10 max-w-xs uppercase font-mono text-center border-y border-gold-dark/10 py-1.5"
          >
            Timeless apparel. Rooted in culture.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 mt-6 md:mt-8 w-full sm:w-auto"
          >
            <button
              onClick={() => scrollToSection(shopRef)}
              className="px-8 py-3 rounded-full bg-gold-dominant text-black text-xs font-mono font-semibold uppercase tracking-widest hover:bg-gold-bright transition-all cursor-pointer flex items-center justify-center space-x-2 shadow-[0_0_30px_rgba(197,168,128,0.2)] hover:shadow-[0_0_35px_rgba(197,168,128,0.3)]"
            >
              <span>Explore Collection</span>
              <ArrowRight className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => scrollToSection(aboutRef)}
              className="px-8 py-3 rounded-full border border-gold-dark/40 bg-black/20 text-gold-dominant text-xs font-mono font-semibold uppercase tracking-widest hover:border-gold-dominant hover:bg-neutral-900/30 transition-all cursor-pointer"
            >
              Our Story
            </button>
          </motion.div>
        </div>

        {/* Scroll down indicator */}
        <div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center text-gold-dominant/70 hover:text-gold-bright transition-all duration-300 cursor-pointer group z-20" 
          onClick={() => scrollToSection(shopRef)}
          id="hero-scroll-indicator"
        >
          <div className="w-[1px] h-12 bg-gradient-to-b from-gold-dominant/50 to-transparent relative overflow-hidden">
            <motion.div
              animate={{ 
                y: [-24, 48],
                opacity: [0, 1, 1, 0]
              }}
              transition={{ 
                repeat: Infinity, 
                duration: 2,
                ease: "easeInOut"
              }}
              className="absolute top-0 left-0 w-[1px] h-3 bg-gold-bright"
            />
          </div>
        </div>
      </section>

      {/* 3. COLLECTION GRID SECTION */}
      <section 
        ref={shopRef}
        className="max-w-7xl mx-auto px-6 py-24 md:py-32 border-t border-neutral-900/50" 
        id="shop-section"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 space-y-6 lg:space-y-0">
          <div>
            <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-gold-accent mb-2">SS25 — FEATURED DROPS</p>
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl uppercase tracking-tight gold-gradient-text">
              The Collection.
            </h2>
          </div>

          {/* Catalog Filter Controls */}
          <div className="flex flex-wrap gap-2 text-xs font-mono" id="category-filters">
            {['All', 'Hoodies', 'Tees', 'Cargos', 'Accessories'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                  categoryFilter === cat 
                    ? 'bg-gold-dominant text-black border-gold-dominant font-medium shadow-[0_0_15px_rgba(197,168,128,0.15)]' 
                    : 'bg-neutral-950 text-neutral-400 border-neutral-900 hover:text-gold-bright hover:border-gold-bright/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" id="products-grid">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              onClick={() => openProductDetail(product)}
              className="group cursor-pointer flex flex-col h-full rounded-2xl overflow-hidden border border-neutral-900 bg-neutral-950/20 hover:border-neutral-800 transition-all hover:-translate-y-1.5 duration-500"
            >
              {/* Product Image Frame */}
              <div className="aspect-[4/5] overflow-hidden bg-neutral-950 relative border-b border-neutral-900">
                <img
                  src={product.imageUrls?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                {/* Out of stock overlay */}
                {product.stock === 0 && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                    <span className="font-mono text-xs uppercase tracking-widest text-red-500 border border-red-500/30 px-3 py-1 bg-red-950/10 rounded">Sold Out</span>
                  </div>
                )}
                {product.stock > 0 && product.stock <= 5 && (
                  <div className="absolute top-4 left-4">
                    <span className="font-mono text-[9px] uppercase tracking-widest bg-amber-500 text-black px-2 py-0.5 rounded font-bold animate-pulse">Limited Drop</span>
                  </div>
                )}
              </div>

              {/* Product Information Card */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-[10px] font-mono text-gold-accent/75 uppercase tracking-widest">
                    <span>{product.category}</span>
                    <span>{product.stock > 0 ? `${product.stock} items` : 'No Stock'}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-gold-dominant mt-1 uppercase tracking-tight group-hover:text-gold-bright transition-colors">
                    {product.name}
                  </h3>
                </div>
                <div className="flex items-center justify-between mt-4 border-t border-neutral-900/60 pt-4">
                  <span className="font-mono text-sm font-semibold text-gold-bright">
                    NPR {product.price.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500 group-hover:text-gold-bright group-hover:translate-x-1 transition-all duration-300">
                    VIEW DETAILS →
                  </span>
                </div>
              </div>
            </motion.div>
          ))}

          {filteredProducts.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4 rounded-2xl border border-dashed border-neutral-900">
              <AlertCircle className="h-8 w-8 text-neutral-700 mx-auto" />
              <p className="text-sm font-mono text-neutral-500">No premium apparel matching filters.</p>
            </div>
          )}
        </div>

        {/* Bottom Call to action catalog */}
        <div className="mt-16 text-center">
          <button 
            onClick={() => setCategoryFilter('All')}
            className="px-6 py-2.5 rounded-full border border-neutral-800 bg-neutral-950 hover:border-gold-dominant hover:text-gold-bright transition-all text-xs font-mono uppercase tracking-widest text-neutral-400 cursor-pointer"
          >
            View All Drops
          </button>
        </div>
      </section>

      {/* 4. PHILOSOPHY SECTION */}
      <section className="bg-neutral-950/40 border-y border-neutral-900/50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-gold-accent mb-2">OUR PHILOSOPHY</p>
            <h3 className="font-display font-black text-3xl uppercase tracking-tight gold-gradient-text">CULTURE AND STRENGTH</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="philosophy-cards">
            {/* Philosophy Card 1 */}
            <div className="poster-box bg-[#0A0A0A]/95 p-10 text-center flex flex-col items-center justify-center space-y-4 hover:border-gold-dominant/40 transition-all duration-500">
              <Mountain className="h-7 w-7 text-gold-dominant drop-shadow-[0_0_8px_rgba(197,168,128,0.3)] mb-2" />
              <h4 className="font-display font-extrabold text-lg uppercase tracking-[0.2em] text-gold-dominant">New Drop.</h4>
              <p className="text-[11px] font-mono tracking-widest text-neutral-400 uppercase leading-relaxed">
                Bold designs.<br />Built different.
              </p>
            </div>

            {/* Philosophy Card 2 */}
            <div className="poster-box bg-[#0A0A0A]/95 p-10 text-center flex flex-col items-center justify-center space-y-4 hover:border-gold-dominant/40 transition-all duration-500">
              <Leaf className="h-7 w-7 text-gold-dominant drop-shadow-[0_0_8px_rgba(197,168,128,0.3)] mb-2" />
              <h4 className="font-display font-extrabold text-lg uppercase tracking-[0.2em] text-gold-dominant">New Energy.</h4>
              <p className="text-[11px] font-mono tracking-widest text-neutral-400 uppercase leading-relaxed">
                Inspired by roots.<br />Driven by purpose.
              </p>
            </div>

            {/* Philosophy Card 3 */}
            <div className="poster-box bg-[#0A0A0A]/95 p-10 text-center flex flex-col items-center justify-center space-y-4 hover:border-gold-dominant/40 transition-all duration-500">
              <Waves className="h-7 w-7 text-gold-dominant drop-shadow-[0_0_8px_rgba(197,168,128,0.3)] mb-2" />
              <h4 className="font-display font-extrabold text-lg uppercase tracking-[0.2em] text-gold-dominant">Same Roots.</h4>
              <p className="text-[11px] font-mono tracking-widest text-neutral-400 uppercase leading-relaxed">
                West in our heart.<br />Always.
              </p>
            </div>
          </div>

          <div className="mt-16 text-center">
            <h2 className="font-display font-black text-4xl sm:text-5xl italic tracking-tight text-gold-dominant/90">
              Wear Your Roots.
            </h2>
          </div>
        </div>
      </section>

      {/* 5. BRAND STORY SECTION */}
      <section ref={aboutRef} className="max-w-7xl mx-auto px-6 py-24 md:py-32" id="about-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column Editorial Image */}
          <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-neutral-900 bg-neutral-950 aspect-[3/4] shadow-[0_10px_50px_rgba(0,0,0,0.8)] relative group">
            <img
              src={lookbookMapping.yellow_tracksuit || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800'}
              alt="Model Streetwear Shoot"
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 font-mono text-[10px] text-neutral-300">
              BUTWAL BACKSTAGE // SS25
            </div>
          </div>

          {/* Right Column Editorial Text */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-gold-accent mb-2">BUTWAL, NEPAL — FOUNDED 2024</p>
              <h2 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight gold-gradient-text leading-none">
                Built from the West.
              </h2>
            </div>

            <div className="space-y-4 text-gold-dominant/80 font-light text-sm sm:text-base leading-relaxed">
              <p>
                BATAULI is where global streetwear collides with Nepali identity. Rooted in the streets of Butwal, every stitch carries the grit of the west and the soul of a generation finding its own voice.
              </p>
              <p>
                We believe in authenticity over hype. Our pieces arrive in limited drops — never mass produced, never diluted. What you wear is rare by design, made to mean something beyond the moment.
              </p>
              <p>
                This is a movement powered by community. From local creatives to the diaspora, BATAULI is culture built together — driven by the people who live it, not just those who buy it.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 font-mono text-xs pt-2">
              <div className="flex items-center space-x-2 text-gold-bright">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-bright" />
                <span>Limited Drops Only</span>
              </div>
              <div className="flex items-center space-x-2 text-gold-bright ml-4">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-bright" />
                <span>Community First</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => scrollToSection(shopRef)}
                className="px-8 py-3.5 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-wider font-semibold hover:bg-gold-bright transition-colors cursor-pointer flex items-center justify-center space-x-1.5 shadow-[0_0_20px_rgba(197,168,128,0.15)]"
              >
                <span>Read Our Full Story</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollToSection(lookbookRef)}
                className="px-8 py-3.5 rounded-full border border-gold-dark text-gold-dominant text-xs font-mono uppercase tracking-wider hover:border-gold-dominant transition-colors cursor-pointer"
              >
                View Campaign
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 6. COUNTDOWN & 7. NEWSLETTER SECTION */}
      <section className="bg-neutral-950/20 border-t border-neutral-900/50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
            
            {/* Left: Countdown */}
            <div className="border border-neutral-900 bg-neutral-950 p-8 rounded-3xl flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-gold-accent">NEXT DROP — LIMITED RELEASE</span>
                <div className="grid grid-cols-4 gap-4 mt-8 text-center" id="countdown-timer">
                  <div className="space-y-1">
                    <p className="text-3xl sm:text-4xl font-extrabold font-mono text-gold-bright tracking-tight">
                      {timeLeft.days.toString().padStart(2, '0')}
                    </p>
                    <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Days</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-3xl sm:text-4xl font-extrabold font-mono text-gold-bright tracking-tight">
                      {timeLeft.hours.toString().padStart(2, '0')}
                    </p>
                    <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Hours</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-3xl sm:text-4xl font-extrabold font-mono text-gold-bright tracking-tight">
                      {timeLeft.minutes.toString().padStart(2, '0')}
                    </p>
                    <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Minutes</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-3xl sm:text-4xl font-extrabold font-mono text-gold-bright tracking-tight">
                      {timeLeft.seconds.toString().padStart(2, '0')}
                    </p>
                    <p className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Seconds</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-neutral-900/60 pt-4 text-center">
                <p className="text-xs font-mono text-gold-accent font-semibold animate-pulse uppercase tracking-widest">
                  Only 50 pieces. No restock.
                </p>
              </div>
            </div>

            {/* Right: Newsletter */}
            <div className="border border-neutral-900 bg-neutral-950 p-8 rounded-3xl flex flex-col justify-between">
              <div>
                <h3 className="font-display font-extrabold text-3xl uppercase tracking-tight gold-gradient-text">Join the Journey.</h3>
                <p className="text-xs text-neutral-400 font-light mt-2">
                  Be first for every drop, story, and release. No spam. Only culture.
                </p>
              </div>

              <form onSubmit={handleSubscribeNewsletter} className="mt-6 space-y-4" id="newsletter-form">
                {newsletterStatus === 'success' && (
                  <div className="p-3 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-center">
                    {newsletterMsg}
                  </div>
                )}
                {newsletterStatus === 'error' && (
                  <div className="p-3 text-xs font-mono text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg text-center">
                    {newsletterMsg}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter email to subscribe"
                    className="flex-1 rounded-full border border-neutral-800 bg-neutral-900/40 px-5 py-3 text-xs text-gold-dominant placeholder-neutral-600 focus:outline-none focus:border-gold-dominant focus:ring-1 focus:ring-gold-dominant transition-all"
                  />
                  <button
                    type="submit"
                    disabled={newsletterStatus === 'loading'}
                    className="px-6 py-3 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-widest font-semibold hover:bg-gold-bright transition-colors cursor-pointer flex items-center justify-center min-w-[120px] shadow-[0_0_20px_rgba(197,168,128,0.15)]"
                  >
                    {newsletterStatus === 'loading' ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                    ) : (
                      'SUBSCRIBE'
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 text-[9px] font-mono text-neutral-500 uppercase tracking-widest text-center">
                ROOTED IN CULTURE. BUILT FOR THE STREETS.
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 8. LOOKBOOK GALLERY */}
      <section ref={lookbookRef} className="py-24 md:py-32" id="lookbook-section">
        <div className="max-w-7xl mx-auto px-6 mb-8 flex justify-between items-end">
          <div>
            <p className="text-[10px] font-mono tracking-[0.3em] uppercase text-gold-accent mb-2">LOOKBOOK — SS25</p>
            <h2 className="font-display font-extrabold text-4xl uppercase tracking-tight gold-gradient-text">
              Lookbook.
            </h2>
          </div>
          <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-widest hidden sm:inline">
            Click & Drag to explore
          </span>
        </div>

        {/* Horizontal scroll wrap */}
        <div 
          ref={lookbookContainerRef}
          onMouseDown={handleLookbookMouseDown}
          onMouseMove={handleLookbookMouseMove}
          onMouseUp={handleLookbookMouseUpOrLeave}
          onMouseLeave={handleLookbookMouseUpOrLeave}
          className={`flex overflow-x-auto space-x-6 px-6 pb-6 scrollbar-none ${
            isLookbookDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          } ${isLookbookDragging ? '' : 'snap-x'}`}
          id="lookbook-gallery"
        >
          {lookbookImages.map((imgUrl, idx) => (
            <div
              key={idx}
              onClick={() => {
                if (!lookbookHasMoved.current) {
                  setLookbookIndex(idx);
                }
              }}
              className="w-72 sm:w-80 aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-900 flex-shrink-0 cursor-pointer snap-start relative group hover:border-gold-dominant/40 transition-colors duration-500 select-none"
            >
              <img
                src={imgUrl}
                alt={`Lookbook Editorial ${idx + 1}`}
                draggable="false"
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-700 pointer-events-none"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <span className="text-[10px] font-mono uppercase tracking-widest text-gold-bright border border-gold-dark/20 px-3 py-1 bg-black/40 rounded">
                  Expand Slide
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. TESTIMONIALS */}
      <section className="bg-neutral-950/40 border-t border-neutral-900/50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[10px] font-mono tracking-[0.4em] uppercase text-gold-accent mb-2">COMMUNITY TRUST</p>
            <h3 className="font-display font-black text-3xl uppercase tracking-tight gold-gradient-text">Verified fit tests</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="testimonials">
            {/* Review 1 */}
            <div className="border border-neutral-900 bg-[#0A0A0A]/80 rounded-2xl p-6 space-y-4 hover:border-gold-dark/30 transition-colors">
              <div className="flex text-gold-bright space-x-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
              </div>
              <p className="text-sm font-light text-gold-dominant/80 italic leading-relaxed">
                "This brand hits different. Real identity, real quality."
              </p>
              <div className="flex items-center space-x-2 text-xs font-mono text-neutral-500">
                <span className="text-gold-bright">AARAV</span>
                <span>—</span>
                <span>KATHMANDU</span>
              </div>
            </div>

            {/* Review 2 */}
            <div className="border border-neutral-900 bg-[#0A0A0A]/80 rounded-2xl p-6 space-y-4 hover:border-gold-dark/30 transition-colors">
              <div className="flex text-gold-bright space-x-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
              </div>
              <p className="text-sm font-light text-gold-dominant/80 italic leading-relaxed">
                "Finally a Nepali label that feels world-class. The fits are unmatched."
              </p>
              <div className="flex items-center space-x-2 text-xs font-mono text-neutral-500">
                <span className="text-gold-bright">SNEHA</span>
                <span>—</span>
                <span>POKHARA</span>
              </div>
            </div>

            {/* Review 3 */}
            <div className="border border-neutral-900 bg-[#0A0A0A]/80 rounded-2xl p-6 space-y-4 hover:border-gold-dark/30 transition-colors">
              <div className="flex text-gold-bright space-x-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
              </div>
              <p className="text-sm font-light text-gold-dominant/80 italic leading-relaxed">
                "Every drop sells out for a reason. BATAULI is the culture now."
              </p>
              <div className="flex items-center space-x-2 text-xs font-mono text-neutral-500">
                <span className="text-gold-bright">BISHAL</span>
                <span>—</span>
                <span>BUTWAL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="bg-neutral-950 border-t border-neutral-900/60 py-16 md:py-20" id="footer">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 pb-16">
          
          {/* Col 1 Brand logo */}
          <div className="space-y-4">
            <h3 className="font-display font-extrabold text-2xl uppercase tracking-widest gold-gradient-text">BATAULI</h3>
            <p className="text-xs font-mono text-gold-accent uppercase tracking-widest">ROOTED WEST.</p>
            <p className="text-xs text-neutral-400 max-w-xs font-light mt-4">
              Premium street culture apparel founded in Butwal, Nepal. Bridging modern technical wear with organic identity.
            </p>
          </div>

          {/* Col 2 Shop Links */}
          <div className="space-y-4 font-mono text-xs">
            <h5 className="text-gold-accent uppercase tracking-widest">Shop</h5>
            <div className="flex flex-col space-y-2.5 text-neutral-400">
              <button onClick={() => { setCategoryFilter('Hoodies'); scrollToSection(shopRef); }} className="text-left hover:text-gold-bright transition-colors">Hoodies</button>
              <button onClick={() => { setCategoryFilter('Tees'); scrollToSection(shopRef); }} className="text-left hover:text-gold-bright transition-colors">Tees</button>
              <button onClick={() => { setCategoryFilter('Cargos'); scrollToSection(shopRef); }} className="text-left hover:text-gold-bright transition-colors">Cargos</button>
              <button onClick={() => { setCategoryFilter('Accessories'); scrollToSection(shopRef); }} className="text-left hover:text-gold-bright transition-colors">Accessories</button>
            </div>
          </div>

          {/* Col 3 Info Links */}
          <div className="space-y-4 font-mono text-xs">
            <h5 className="text-gold-accent uppercase tracking-widest">Info</h5>
            <div className="flex flex-col space-y-2.5 text-neutral-400">
              <button onClick={() => scrollToSection(aboutRef)} className="text-left hover:text-gold-bright transition-colors">About</button>
              <button onClick={() => scrollToSection(shopRef)} className="text-left hover:text-gold-bright transition-colors">Drops</button>
              <button onClick={() => scrollToSection(lookbookRef)} className="text-left hover:text-gold-bright transition-colors">Lookbook</button>
              <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="text-left hover:text-gold-bright transition-colors">Contact</button>
            </div>
          </div>

          {/* Col 4 Socials Links */}
          <div className="space-y-4 font-mono text-xs">
            <h5 className="text-gold-accent uppercase tracking-widest">Follow</h5>
            <div className="flex flex-col space-y-2.5 text-neutral-400">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-gold-bright transition-colors flex items-center space-x-2">
                <span>Instagram</span>
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-gold-bright transition-colors flex items-center space-x-2">
                <span>TikTok</span>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-gold-bright transition-colors flex items-center space-x-2">
                <span>Facebook</span>
              </a>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-neutral-900/40 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-neutral-400 gap-4">
          <p>© 2026 BATAULI. All Rights Reserved. Butwal, Nepal.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-gold-bright">Privacy Policy</a>
            <a href="#" className="hover:text-gold-bright">Terms of Service</a>
          </div>
        </div>
      </footer>

      {/* 11. PRODUCT DETAIL MODAL DRAWER */}
      <AnimatePresence>
        {productDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProductDetail(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
              id="detail-backdrop"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-4xl rounded-3xl border border-neutral-900 bg-[#0A0A0A] overflow-hidden z-10 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto shadow-2xl"
              id="detail-container"
            >
              {/* Close Button */}
              <button
                onClick={() => setProductDetail(null)}
                className="absolute right-4 top-4 z-10 p-2 rounded-full bg-black/60 border border-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                id="detail-close-btn"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Left Column: Product Image Carousel/Static */}
              <div className="bg-neutral-950 aspect-[4/5] md:aspect-auto md:h-full relative border-b md:border-b-0 md:border-r border-neutral-900">
                <img
                  src={productDetail.imageUrls?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600'}
                  alt={productDetail.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Right Column: Information & size selector */}
              <div className="p-8 md:p-12 flex flex-col justify-between space-y-8">
                <div className="space-y-6">
                  <div>
                    <span className="text-[10px] font-mono bg-neutral-900 px-2.5 py-1 rounded text-gold-accent uppercase tracking-widest">
                      {productDetail.category}
                    </span>
                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-gold-dominant uppercase tracking-tight mt-3">
                      {productDetail.name}
                    </h3>
                    <p className="font-mono text-lg font-semibold text-gold-bright mt-2">
                      NPR {productDetail.price.toLocaleString()}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
                    {productDetail.description}
                  </p>

                  {/* Size selector */}
                  {productDetail.stock > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-xs font-mono text-neutral-500">
                        <span>SELECT SIZE</span>
                        <span className="underline cursor-pointer hover:text-gold-bright">Size Chart</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {productDetail.sizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSelectedSize(sz)}
                            className={`w-10 h-10 rounded-full border text-xs font-mono flex items-center justify-center transition-colors cursor-pointer ${
                              selectedSize === sz 
                                ? 'bg-gold-dominant text-black border-gold-dominant font-semibold shadow-md' 
                                : 'bg-neutral-950 text-neutral-400 border-neutral-900 hover:text-gold-bright hover:border-gold-bright/40'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Stock count */}
                  <div className="text-[11px] font-mono text-neutral-500">
                    STATUS: {productDetail.stock === 0 ? (
                      <span className="text-red-500 uppercase font-semibold">Sold Out</span>
                    ) : productDetail.stock <= 5 ? (
                      <span className="text-amber-400 uppercase font-semibold animate-pulse">Only {productDetail.stock} pieces remaining</span>
                    ) : (
                      <span className="text-emerald-400 uppercase">In Stock ( Nepal Warehouse )</span>
                    )}
                  </div>
                </div>

                {/* Add to Bag trigger */}
                {productDetail.stock > 0 ? (
                  <button
                    onClick={() => handleAddToCart(productDetail, selectedSize, 1)}
                    className="w-full py-3.5 rounded-full bg-gold-dominant text-black text-xs font-mono font-bold uppercase tracking-widest hover:bg-gold-bright transition-colors cursor-pointer shadow-[0_0_20px_rgba(197,168,128,0.15)] hover:shadow-[0_0_25px_rgba(197,168,128,0.25)]"
                    id="add-to-bag-btn"
                  >
                    Add to Bag
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full py-3.5 rounded-full bg-neutral-900 text-neutral-600 text-xs font-mono uppercase tracking-widest cursor-not-allowed"
                  >
                    Sold Out
                  </button>
                )}
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 12. FULLSCREEN LOOKBOOK MODAL */}
      <AnimatePresence>
        {lookbookIndex !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md">
            <button
              onClick={() => setLookbookIndex(null)}
              className="absolute right-6 top-6 z-10 p-2 rounded-full border border-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="relative max-w-4xl max-h-[85vh] p-4 flex items-center justify-center">
              {/* Previous Slide */}
              <button
                disabled={lookbookIndex === 0}
                onClick={() => setLookbookIndex(prev => prev !== null && prev > 0 ? prev - 1 : prev)}
                className="absolute left-4 z-10 p-2 rounded-full border border-neutral-800 text-neutral-400 hover:text-white disabled:opacity-20 cursor-pointer"
              >
                ←
              </button>

              <motion.img
                key={lookbookIndex}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                src={lookbookImages[lookbookIndex]}
                alt="Campaign Editorial slide"
                className="max-h-[80vh] max-w-full object-contain rounded-xl border border-neutral-900"
              />

              {/* Next Slide */}
              <button
                disabled={lookbookIndex === lookbookImages.length - 1}
                onClick={() => setLookbookIndex(prev => prev !== null && prev < lookbookImages.length - 1 ? prev + 1 : prev)}
                className="absolute right-4 z-10 p-2 rounded-full border border-neutral-800 text-neutral-400 hover:text-white disabled:opacity-20 cursor-pointer"
              >
                →
              </button>
            </div>
            
            <div className="absolute bottom-6 font-mono text-xs text-neutral-500 uppercase tracking-widest">
              SLIDE {lookbookIndex + 1} OF {lookbookImages.length}
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* 13. GLOBAL POPUP OVERLAYS */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        user={user}
      />

    </div>
  );
}
