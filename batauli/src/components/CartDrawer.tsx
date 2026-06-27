import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { CartItem, User } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (productId: string, size: string, newQty: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
  user: User | null;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  user,
}: CartDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'success'>('cart');
  
  // Shipping form fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Nepal');
  const [zip, setZip] = useState('');
  
  // Payment states
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successOrder, setSuccessOrder] = useState<any>(null);

  React.useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = subtotal > 10000 ? 0 : 150; // free shipping over NPR 10,000
  const total = subtotal + shippingCost;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          address,
          city,
          country,
          zip,
          cartItems,
          total,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Checkout failed');
      }

      setSuccessOrder(data.order);
      setCheckoutStep('success');
      onClearCart();
    } catch (err: any) {
      setError(err.message || 'An error occurred during checkout');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    // Reset steps on close after success
    if (checkoutStep === 'success') {
      setCheckoutStep('cart');
      setSuccessOrder(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            id="cart-backdrop"
          />

          <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="w-screen max-w-md border-l border-neutral-900 bg-[#0A0A0A] text-gold-dominant flex flex-col h-full"
              id="cart-drawer-panel"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-neutral-900">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-5 w-5 text-gold-accent" />
                  <span className="font-sans text-lg font-semibold uppercase tracking-wider gold-gradient-text">
                    {checkoutStep === 'cart' ? 'Your Bag' : checkoutStep === 'shipping' ? 'Checkout' : 'Order Placed'}
                  </span>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-full hover:bg-neutral-900 text-neutral-400 hover:text-gold-bright transition-colors"
                  id="cart-close-btn"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Steps indicators */}
              {checkoutStep !== 'success' && cartItems.length > 0 && (
                <div className="flex bg-neutral-950 px-6 py-2 border-b border-neutral-900 text-xs font-mono text-neutral-500">
                  <span className={checkoutStep === 'cart' ? 'text-gold-bright font-medium' : ''}>01. Bag</span>
                  <span className="mx-2">→</span>
                  <span className={checkoutStep === 'shipping' ? 'text-gold-bright font-medium' : ''}>02. Shipping & Payment</span>
                </div>
              )}

              {/* Main Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* 1. BAG STEP */}
                {checkoutStep === 'cart' && (
                  <>
                    {cartItems.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-20 space-y-4">
                        <ShoppingBag className="h-12 w-12 text-gold-dark animate-pulse" />
                        <div>
                          <p className="font-sans text-lg font-medium text-gold-dominant">Your bag is empty</p>
                          <p className="text-xs text-neutral-500 mt-1 max-w-[200px] mx-auto">
                            Fill it with premium apparel rooted in culture.
                          </p>
                        </div>
                        <button
                          onClick={handleClose}
                          className="mt-4 px-6 py-2.5 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-widest hover:bg-gold-bright transition-colors cursor-pointer font-semibold shadow-[0_0_20px_rgba(197,168,128,0.15)]"
                        >
                          Continue Shopping
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cartItems.map((item) => (
                          <div
                            key={`${item.productId}-${item.size}`}
                            className="flex space-x-4 p-3 rounded-xl border border-neutral-900 bg-neutral-950/40 relative group hover:border-gold-dark/30 transition-colors"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-20 h-20 object-cover rounded-lg border border-neutral-900 flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <h4 className="font-sans font-medium text-sm text-gold-dominant truncate">{item.name}</h4>
                                <p className="text-[11px] font-mono text-neutral-500 mt-0.5 uppercase">
                                  Size: <span className="text-gold-bright">{item.size}</span>
                                </p>
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                {/* Quantity Editor */}
                                <div className="flex items-center space-x-1.5 border border-neutral-900 bg-neutral-950 rounded-full px-2 py-0.5">
                                  <button
                                    onClick={() => onUpdateQty(item.productId, item.size, item.quantity - 1)}
                                    className="p-1 text-neutral-400 hover:text-gold-bright transition-colors"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="text-xs font-mono w-4 text-center text-gold-bright">{item.quantity}</span>
                                  <button
                                    onClick={() => onUpdateQty(item.productId, item.size, item.quantity + 1)}
                                    className="p-1 text-neutral-400 hover:text-gold-bright transition-colors"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                                
                                <span className="font-mono text-sm font-medium text-gold-bright">
                                  NPR {(item.price * item.quantity).toLocaleString()}
                                </span>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => onRemoveItem(item.productId, item.size)}
                              className="absolute top-3 right-3 p-1 rounded-full text-neutral-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-neutral-900"
                              title="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* 2. SHIPPING & PAYMENT STEP */}
                {checkoutStep === 'shipping' && (
                  <form onSubmit={handleSubmitOrder} className="space-y-6" id="checkout-form">
                    {error && (
                      <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-center text-xs text-red-400">
                        {error}
                      </div>
                    )}

                    {/* Shipping Address Header */}
                    <div className="border-b border-neutral-900 pb-2">
                      <h4 className="text-xs font-mono text-neutral-400 uppercase tracking-widest">Shipping Address</h4>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-500 uppercase">Contact Name</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Full name"
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-500 uppercase">Contact Phone</label>
                          <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. 9841******"
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-500 uppercase">Email Address</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="client@batauli.com"
                          className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-neutral-500 uppercase">Delivery Address</label>
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Street, Ward No, Tole"
                          className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-500 uppercase">City</label>
                          <input
                            type="text"
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. Butwal"
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-500 uppercase">Country</label>
                          <input
                            type="text"
                            required
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-neutral-500 uppercase">Zip Code</label>
                          <input
                            type="text"
                            value={zip}
                            onChange={(e) => setZip(e.target.value)}
                            placeholder="Optional"
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-950 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Payment Header */}
                    <div className="border-b border-neutral-900 pb-2 pt-2">
                      <h4 className="text-xs font-mono text-gold-accent uppercase tracking-widest">Payment Methods (Stripe Integrated)</h4>
                    </div>

                    <div className="space-y-3 bg-neutral-950/60 p-4 rounded-xl border border-neutral-900">
                      <div className="flex items-center justify-between text-xs text-neutral-400 font-mono mb-2">
                        <span className="text-gold-bright">💳 CARD PAYMENT</span>
                        <span className="text-[10px] bg-gold-dark/40 text-gold-bright px-1.5 py-0.5 rounded uppercase font-semibold">Mock Gateway</span>
                      </div>
                      
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          required
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Cardholder Name"
                          className="w-full rounded-lg border border-neutral-900 bg-neutral-900/60 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors"
                        />
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                          maxLength={19}
                          placeholder="Card Number (4111 2222 3333 4444)"
                          className="w-full rounded-lg border border-neutral-900 bg-neutral-900/60 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors font-mono"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            maxLength={5}
                            placeholder="MM/YY"
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-900/60 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors font-mono text-center"
                          />
                          <input
                            type="password"
                            required
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            maxLength={3}
                            placeholder="CVC"
                            className="w-full rounded-lg border border-neutral-900 bg-neutral-900/60 py-2 px-3 text-xs text-gold-dominant focus:border-gold-dark focus:outline-none transition-colors font-mono text-center"
                          />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-[10px] text-neutral-500 font-mono mt-3">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        <span>Secure SSL, AES 256 end-to-end encrypted connection.</span>
                      </div>
                    </div>

                    {/* Back to Bag */}
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('cart')}
                      className="text-xs font-mono text-neutral-400 hover:text-gold-bright flex items-center space-x-1.5 focus:outline-none cursor-pointer"
                    >
                      <span>← Back to Bag</span>
                    </button>
                  </form>
                )}

                {/* 3. SUCCESS STEP */}
                {checkoutStep === 'success' && successOrder && (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-6">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', damping: 15 }}
                    >
                      <CheckCircle2 className="h-16 w-16 text-emerald-500" />
                    </motion.div>
                    
                    <div className="space-y-2">
                      <h3 className="font-sans text-xl font-bold uppercase tracking-wider gold-gradient-text">Order Confirmed</h3>
                      <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                        Your streetwear parcel is being curated. We have received your purchase successfully.
                      </p>
                    </div>

                    <div className="w-full border border-neutral-900 bg-neutral-950 p-4 rounded-xl font-mono text-xs text-left space-y-2">
                      <div className="flex justify-between border-b border-neutral-900 pb-2">
                        <span className="text-neutral-500">ORDER NO:</span>
                        <span className="text-gold-bright font-medium">{successOrder.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">DELIVER TO:</span>
                        <span className="text-gold-bright truncate max-w-[150px]">{successOrder.shipping.address}, {successOrder.shipping.city}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">TOTAL COST:</span>
                        <span className="text-gold-bright font-medium">{successOrder.total.toLocaleString()} NPR</span>
                      </div>
                      <div className="flex justify-between pt-1 text-[10px] text-neutral-500">
                        <span>STATUS:</span>
                        <span className="text-emerald-400 uppercase tracking-widest">{successOrder.status}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleClose}
                      className="px-8 py-3 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-widest hover:bg-gold-bright transition-colors cursor-pointer w-full font-semibold"
                    >
                      Continue Exploring
                    </button>
                  </div>
                )}

              </div>

              {/* Sticky Footer */}
              {checkoutStep !== 'success' && cartItems.length > 0 && (
                <div className="p-6 border-t border-neutral-900 bg-neutral-950/60 space-y-4">
                  <div className="space-y-1.5 text-sm font-mono text-neutral-400">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="text-gold-bright">NPR {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span className="text-gold-bright">
                        {shippingCost === 0 ? 'FREE' : `NPR ${shippingCost}`}
                      </span>
                    </div>
                    {subtotal < 10000 && (
                      <div className="text-[10px] text-neutral-500 text-right">
                        Add NPR {(10000 - subtotal).toLocaleString()} more for free shipping
                      </div>
                    )}
                    <div className="flex justify-between border-t border-neutral-900 pt-3 text-base text-gold-bright font-semibold">
                      <span className="font-sans uppercase">Total</span>
                      <span>NPR {total.toLocaleString()}</span>
                    </div>
                  </div>

                  {checkoutStep === 'cart' ? (
                    <button
                      onClick={() => setCheckoutStep('shipping')}
                      className="w-full py-4 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-widest font-semibold hover:bg-gold-bright focus:outline-none transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-[0_0_20px_rgba(197,168,128,0.15)]"
                      id="checkout-next-btn"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitOrder}
                      disabled={loading || !name || !email || !phone || !address || !city || !cardName || !cardNumber}
                      className="w-full py-4 rounded-full bg-gold-dominant text-black text-xs font-mono uppercase tracking-widest font-semibold hover:bg-gold-bright focus:outline-none transition-colors flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-40 disabled:hover:bg-gold-dominant shadow-[0_0_20px_rgba(197,168,128,0.15)]"
                      id="checkout-submit-btn"
                    >
                      {loading ? (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
                      ) : (
                        <>
                          <span>Pay NPR {total.toLocaleString()}</span>
                          <CheckCircle2 className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
