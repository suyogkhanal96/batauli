import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, Plus, Package, ClipboardList, Mail, Users, Trash2, Edit3, 
  Check, X, TrendingUp, DollarSign, RefreshCw, Layers 
} from 'lucide-react';
import { Product, Order, Subscriber, Analytics } from '../types';

interface AdminDashboardProps {
  token: string;
  onClose: () => void;
  products: Product[];
  onRefreshProducts: () => void;
}

export default function AdminDashboard({ token, onClose, products, onRefreshProducts }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'subscribers'>('analytics');
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Create / Edit Product Form State
  const [isEditing, setIsEditing] = useState<Product | null>(null); // if null, in 'create' mode
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('Hoodies');
  const [prodDescription, setProdDescription] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodSizes, setProdSizes] = useState('S,M,L,XL');
  const [prodImages, setProdImages] = useState('yellow_tracksuit');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch analytics
      const rAnal = await fetch('/api/admin/analytics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (rAnal.ok) {
        const dAnal = await rAnal.json();
        setAnalytics(dAnal);
      }

      // Fetch orders
      const rOrd = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (rOrd.ok) {
        const dOrd = await rOrd.json();
        setOrders(dOrd);
      }

      // Fetch subscribers
      const rSub = await fetch('/api/newsletter/subscribers', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (rSub.ok) {
        const dSub = await rSub.json();
        setSubscribers(dSub);
      }
    } catch (err: any) {
      setError('Failed to fetch admin data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('Failed to update order status');
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm('Delete this order permanently?')) return;
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to delete order');
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleOpenCreateProduct = () => {
    setIsEditing(null);
    setProdName('');
    setProdPrice('');
    setProdCategory('Hoodies');
    setProdDescription('');
    setProdStock('20');
    setProdSizes('S,M,L,XL');
    setProdImages('yellow_tracksuit');
    setShowProductForm(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setIsEditing(p);
    setProdName(p.name);
    setProdPrice(p.price.toString());
    setProdCategory(p.category);
    setProdDescription(p.description);
    setProdStock(p.stock.toString());
    setProdSizes(p.sizes.join(','));
    setProdImages(p.images.join(','));
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const body = {
      name: prodName.toUpperCase(),
      price: Number(prodPrice),
      category: prodCategory,
      description: prodDescription,
      stock: Number(prodStock),
      sizes: prodSizes.split(',').map(s => s.trim()),
      images: prodImages.split(',').map(i => i.trim())
    };

    try {
      const url = isEditing ? `/api/products/${isEditing.id}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Product operation failed');
      }

      setShowProductForm(false);
      onRefreshProducts();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const response = await fetch(`/api/products/${prodId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Product delete failed');
      onRefreshProducts();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gold-dominant p-6 md:p-12 font-sans" id="admin-dashboard-root">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between border-b border-neutral-900 pb-8 mb-8">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-gold-dark mb-1.5">
            <span>ADMINISTRATOR GATEWAY</span>
            <span>•</span>
            <span className="text-emerald-400">SECURE SHELL CONNECTED</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight uppercase gold-gradient-text">Batauli Central</h1>
        </div>
        <div className="flex items-center space-x-4 mt-4 md:mt-0">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-full border border-neutral-800 bg-neutral-900/40 hover:bg-neutral-900 text-neutral-400 hover:text-gold-bright transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-wider font-semibold hover:bg-gold-bright transition-colors cursor-pointer shadow-[0_0_20px_rgba(197,168,128,0.15)]"
          >
            Return to Store
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        {error && (
          <div className="mb-6 rounded-lg bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-400 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-neutral-400 hover:text-gold-bright">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-1 space-y-1.5" id="admin-sidebar">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'analytics' ? 'bg-gold-dominant text-black' : 'text-neutral-400 hover:text-gold-bright hover:bg-neutral-900/50'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'products' ? 'bg-gold-dominant text-black' : 'text-neutral-400 hover:text-gold-bright hover:bg-neutral-900/50'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Catalog ({products.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'orders' ? 'bg-gold-dominant text-black' : 'text-neutral-400 hover:text-gold-bright hover:bg-neutral-900/50'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              <span>Orders ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('subscribers')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'subscribers' ? 'bg-gold-dominant text-black' : 'text-neutral-400 hover:text-gold-bright hover:bg-neutral-900/50'
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Newsletter ({subscribers.length})</span>
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="lg:col-span-3 min-h-[500px]">
            {loading && !analytics ? (
              <div className="h-full flex items-center justify-center py-20">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold-dominant border-t-transparent" />
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                {/* A. ANALYTICS VIEW */}
                {activeTab === 'analytics' && analytics && (
                  <div className="space-y-8">
                    {/* Bento Grid Analytics Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6 flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">TOTAL SALES REVENUE</p>
                          <h3 className="text-3xl font-extrabold font-mono text-emerald-400">
                            NPR {analytics.totalRevenue.toLocaleString()}
                          </h3>
                        </div>
                        <div className="flex items-center space-x-1 text-xs text-neutral-500 mt-4">
                          <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Including processing and shipped</span>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6 flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">TOTAL CONFLICT / PENDING</p>
                          <h3 className="text-3xl font-extrabold font-mono text-neutral-300">
                            NPR {orders.filter(o => o.status === 'pending').reduce((s,o) => s + o.total, 0).toLocaleString()}
                          </h3>
                        </div>
                        <p className="text-xs text-neutral-500 mt-4 font-mono">
                          {analytics.pendingOrders} pending orders
                        </p>
                      </div>

                      <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6 flex flex-col justify-between">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">AUDIENCE BASE</p>
                          <h3 className="text-3xl font-extrabold font-mono text-white">
                            {analytics.totalUsers + analytics.totalSubscribers}
                          </h3>
                        </div>
                        <p className="text-xs text-neutral-500 mt-4 font-mono">
                          {analytics.totalUsers} registered, {analytics.totalSubscribers} subscribers
                        </p>
                      </div>
                    </div>

                    {/* Order Metrics breakdown */}
                    <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6">
                      <h4 className="text-xs font-mono text-neutral-400 uppercase tracking-widest mb-6">Fulfillment Distribution</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="border border-neutral-900 bg-neutral-950 p-4 rounded-xl text-center">
                          <p className="text-[10px] font-mono text-neutral-500 uppercase">PENDING</p>
                          <p className="text-2xl font-bold font-mono text-amber-500 mt-1">{analytics.pendingOrders}</p>
                        </div>
                        <div className="border border-neutral-900 bg-neutral-950 p-4 rounded-xl text-center">
                          <p className="text-[10px] font-mono text-neutral-500 uppercase">PROCESSING</p>
                          <p className="text-2xl font-bold font-mono text-blue-400 mt-1">{analytics.processingOrders}</p>
                        </div>
                        <div className="border border-neutral-900 bg-neutral-950 p-4 rounded-xl text-center">
                          <p className="text-[10px] font-mono text-neutral-500 uppercase">SHIPPED</p>
                          <p className="text-2xl font-bold font-mono text-purple-400 mt-1">{analytics.shippedOrders}</p>
                        </div>
                        <div className="border border-neutral-900 bg-neutral-950 p-4 rounded-xl text-center">
                          <p className="text-[10px] font-mono text-neutral-500 uppercase">DELIVERED</p>
                          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{analytics.deliveredOrders}</p>
                        </div>
                      </div>
                    </div>

                    {/* Recent sales logs */}
                    <div className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6">
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="text-xs font-mono text-neutral-400 uppercase tracking-widest">Live Activity Log</h4>
                        <span className="text-[10px] bg-neutral-900 px-2 py-0.5 rounded text-neutral-500 uppercase font-mono">Real-time update</span>
                      </div>
                      <div className="space-y-3.5">
                        {orders.slice(0, 5).map(o => (
                          <div key={o.id} className="flex justify-between items-center p-3 border border-neutral-900 bg-[#0c0c0c] rounded-xl text-xs font-mono">
                            <div className="space-y-0.5">
                              <div className="flex items-center space-x-2">
                                <span className="text-neutral-400 font-medium">{o.user.name}</span>
                                <span className="text-neutral-600">({o.user.email})</span>
                              </div>
                              <p className="text-[10px] text-neutral-500">
                                Purchased {o.products.reduce((acc, p) => acc + p.quantity, 0)} streetwear items • {o.shipping.city}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-white font-semibold">NPR {o.total.toLocaleString()}</span>
                              <div className="text-[10px] text-neutral-500 mt-0.5">{o.status.toUpperCase()}</div>
                            </div>
                          </div>
                        ))}
                        {orders.length === 0 && (
                          <p className="text-xs text-neutral-500 font-mono text-center py-6">No sales logs recorded yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* B. PRODUCT CATALOG VIEW */}
                {activeTab === 'products' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="font-sans text-lg font-bold uppercase tracking-wider">Product Catalog</h3>
                      <button
                        onClick={handleOpenCreateProduct}
                        className="px-4 py-2 rounded-full bg-white text-black text-xs font-mono uppercase tracking-wider font-semibold hover:bg-neutral-200 transition-colors cursor-pointer flex items-center space-x-1.5"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add New Product</span>
                      </button>
                    </div>

                    {/* Catalog list */}
                    <div className="space-y-4">
                      {products.map(p => (
                        <div 
                          key={p.id}
                          className="flex items-center justify-between p-4 rounded-2xl border border-neutral-900 bg-neutral-950/60 hover:border-neutral-800 transition-colors"
                        >
                          <div className="flex items-center space-x-4 min-w-0">
                            <img
                              src={p.imageUrls && p.imageUrls[0] ? p.imageUrls[0] : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200'}
                              alt={p.name}
                              className="w-16 h-16 object-cover rounded-xl border border-neutral-900 flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center space-x-2">
                                <span className="text-xs font-mono bg-neutral-900 text-neutral-400 px-2 py-0.5 rounded">
                                  {p.category}
                                </span>
                                <span className="text-xs font-mono text-neutral-600">ID: {p.id}</span>
                              </div>
                              <h4 className="font-sans font-semibold text-white mt-1 uppercase text-sm truncate">{p.name}</h4>
                              <div className="flex items-center space-x-4 text-xs font-mono text-neutral-500 mt-1">
                                <span>Price: <span className="text-white">NPR {p.price.toLocaleString()}</span></span>
                                <span>Stock: <span className={`${p.stock < 10 ? 'text-amber-400' : 'text-emerald-400'}`}>{p.stock}</span></span>
                                <span>Sizes: <span className="text-neutral-300">{p.sizes.join(', ')}</span></span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleOpenEditProduct(p)}
                              className="p-2 rounded-full border border-neutral-900 hover:bg-neutral-900 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                              title="Edit Product"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-2 rounded-full border border-neutral-900 hover:bg-red-950/40 text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Add/Edit Product Modal Dialog Form */}
                    {showProductForm && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowProductForm(false)} />
                        <motion.div
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="relative w-full max-w-xl rounded-2xl border border-neutral-800 bg-[#0c0c0c] p-8 text-white z-10 max-h-[90vh] overflow-y-auto"
                        >
                          <h3 className="font-sans text-xl font-bold uppercase tracking-wider mb-6">
                            {isEditing ? 'Modify Streetwear Product' : 'Add New Streetwear Product'}
                          </h3>
                          <form onSubmit={handleSaveProduct} className="space-y-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-neutral-400 uppercase">Product Name</label>
                              <input
                                type="text"
                                required
                                value={prodName}
                                onChange={e => setProdName(e.target.value)}
                                placeholder="e.g. SHADOW HOODIE"
                                className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500"
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                              <div className="space-y-1 col-span-1">
                                <label className="text-[10px] font-mono text-neutral-400 uppercase">Price (NPR)</label>
                                <input
                                  type="number"
                                  required
                                  value={prodPrice}
                                  onChange={e => setProdPrice(e.target.value)}
                                  placeholder="4500"
                                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500"
                                />
                              </div>
                              <div className="space-y-1 col-span-1">
                                <label className="text-[10px] font-mono text-neutral-400 uppercase">Stock Count</label>
                                <input
                                  type="number"
                                  required
                                  value={prodStock}
                                  onChange={e => setProdStock(e.target.value)}
                                  placeholder="20"
                                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500"
                                />
                              </div>
                              <div className="space-y-1 col-span-1">
                                <label className="text-[10px] font-mono text-neutral-400 uppercase">Category</label>
                                <select
                                  value={prodCategory}
                                  onChange={e => setProdCategory(e.target.value)}
                                  className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500 h-[42px]"
                                >
                                  <option value="Hoodies">Hoodies</option>
                                  <option value="Tees">Tees</option>
                                  <option value="Cargos">Cargos</option>
                                  <option value="Accessories">Accessories</option>
                                </select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-neutral-400 uppercase">Sizes (comma-separated)</label>
                              <input
                                type="text"
                                required
                                value={prodSizes}
                                onChange={e => setProdSizes(e.target.value)}
                                placeholder="S,M,L,XL"
                                className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-neutral-400 uppercase">Description Narratives</label>
                              <textarea
                                required
                                rows={4}
                                value={prodDescription}
                                onChange={e => setProdDescription(e.target.value)}
                                placeholder="Type descriptive brand and fabric information..."
                                className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500 resize-none"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-neutral-400 uppercase">Image Asset Key (yellow_tracksuit, shadow_hoodie, skeletal_tee, red_tee)</label>
                              <input
                                type="text"
                                required
                                value={prodImages}
                                onChange={e => setProdImages(e.target.value)}
                                placeholder="yellow_tracksuit"
                                className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 px-3 text-sm text-white focus:outline-none focus:border-neutral-500"
                              />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                              <button
                                type="button"
                                onClick={() => setShowProductForm(false)}
                                className="px-6 py-2.5 rounded-full border border-neutral-800 text-xs font-mono uppercase text-neutral-400 hover:text-white transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-8 py-2.5 rounded-full bg-white text-black text-xs font-mono uppercase tracking-wider font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
                              >
                                Save Product
                              </button>
                            </div>
                          </form>
                        </motion.div>
                      </div>
                    )}
                  </div>
                )}

                {/* C. ORDERS MANAGEMENT VIEW */}
                {activeTab === 'orders' && (
                  <div className="space-y-6">
                    <h3 className="font-sans text-lg font-bold uppercase tracking-wider">Order Management</h3>
                    
                    <div className="space-y-6">
                      {orders.map(o => (
                        <div 
                          key={o.id}
                          className="rounded-2xl border border-neutral-900 bg-neutral-950 p-6 space-y-4"
                        >
                          {/* Top Row details */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-900 pb-4 text-xs font-mono">
                            <div>
                              <p className="text-neutral-500">ORDER ID: <span className="text-white font-medium">{o.id}</span></p>
                              <p className="text-neutral-500 mt-1">PLACED AT: <span className="text-neutral-300">{new Date(o.createdAt).toLocaleString()}</span></p>
                            </div>
                            <div className="flex items-center space-x-3 mt-3 sm:mt-0">
                              <label className="text-neutral-500 uppercase">Fulfillment Status:</label>
                              <select
                                value={o.status}
                                onChange={e => handleUpdateOrderStatus(o.id, e.target.value)}
                                className="bg-neutral-900 border border-neutral-800 text-white py-1 px-3 rounded-lg focus:outline-none"
                              >
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                              </select>
                              <button
                                onClick={() => handleDeleteOrder(o.id)}
                                className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-neutral-900 rounded-full transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {/* Customer Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono border-b border-neutral-900 pb-4">
                            <div>
                              <h5 className="text-neutral-500 uppercase font-semibold mb-1">Customer Details</h5>
                              <p className="text-white">{o.user.name}</p>
                              <p className="text-neutral-400 mt-0.5">{o.user.email}</p>
                              <p className="text-neutral-400 mt-0.5">{o.shipping.phone}</p>
                            </div>
                            <div>
                              <h5 className="text-neutral-500 uppercase font-semibold mb-1">Shipping Address</h5>
                              <p className="text-white">{o.shipping.address}</p>
                              <p className="text-neutral-300 mt-0.5">{o.shipping.city}, {o.shipping.country} {o.shipping.zip}</p>
                            </div>
                          </div>

                          {/* Order items lists */}
                          <div className="space-y-3">
                            <h5 className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Ordered Items</h5>
                            {o.products.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs font-mono">
                                <div className="flex items-center space-x-3">
                                  <img 
                                    src={item.image} 
                                    alt={item.name} 
                                    className="w-8 h-8 object-cover rounded border border-neutral-900 flex-shrink-0"
                                  />
                                  <span>{item.name} ({item.size}) <span className="text-neutral-500">x{item.quantity}</span></span>
                                </div>
                                <span className="text-neutral-300">NPR {(item.price * item.quantity).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>

                          {/* Bottom Row Totals */}
                          <div className="flex justify-between items-center border-t border-neutral-900 pt-4 font-mono text-xs">
                            <span className="text-neutral-500 font-semibold">TOTAL TRANSACTION:</span>
                            <span className="text-emerald-400 font-bold text-sm">NPR {o.total.toLocaleString()}</span>
                          </div>
                        </div>
                      ))}

                      {orders.length === 0 && (
                        <p className="text-xs text-neutral-500 font-mono text-center py-20 border border-dashed border-neutral-900 rounded-2xl">
                          No customer orders placed yet.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* D. SUBSCRIBERS VIEW */}
                {activeTab === 'subscribers' && (
                  <div className="space-y-6">
                    <h3 className="font-sans text-lg font-bold uppercase tracking-wider">Newsletter Subscribers</h3>
                    
                    <div className="rounded-2xl border border-neutral-900 bg-neutral-950 overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs font-mono">
                        <thead>
                          <tr className="bg-[#0e0e0e] text-neutral-500 uppercase border-b border-neutral-900">
                            <th className="p-4">Subscriber Email</th>
                            <th className="p-4 text-right">Date Joined</th>
                          </tr>
                        </thead>
                        <tbody>
                          {subscribers.map(s => (
                            <tr key={s.id} className="border-b border-neutral-900 hover:bg-[#0c0c0c] transition-colors">
                              <td className="p-4 text-white font-medium">{s.email}</td>
                              <td className="p-4 text-right text-neutral-500">
                                {new Date(s.subscribedAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {subscribers.length === 0 && (
                        <p className="text-xs text-neutral-500 font-mono text-center py-20">
                          No newsletter subscribers found.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
