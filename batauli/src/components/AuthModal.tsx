import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lock, Mail, User, Eye, EyeOff } from 'lucide-react';
import { User as UserType } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserType, token: string) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin ? { email, password } : { name, email, password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      onAuthSuccess(data.user, data.token);
      onClose();
      // Reset
      setEmail('');
      setPassword('');
      setName('');
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            id="auth-backdrop"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-gold-dark/30 bg-[#0A0A0A] p-8 text-gold-dominant shadow-2xl z-10"
            id="auth-modal-content"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 text-neutral-400 hover:text-gold-bright transition-colors p-1"
              id="auth-close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="mb-8 text-center">
              <h2 className="font-sans text-2xl font-semibold tracking-tight uppercase gold-gradient-text" id="auth-title">
                {isLogin ? 'Sign In' : 'Join the Club'}
              </h2>
              <p className="mt-2 text-sm text-neutral-400" id="auth-subtitle">
                {isLogin ? 'Welcome back to BATAULI.' : 'Create an account to track your orders.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4" id="auth-form">
              {error && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-center text-xs text-red-400" id="auth-error">
                  {error}
                </div>
              )}

              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sujan Shrestha"
                      className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 pl-10 pr-4 text-sm text-gold-dominant placeholder-neutral-600 focus:border-gold-dominant focus:outline-none focus:ring-1 focus:ring-gold-dominant transition-all"
                      id="auth-input-name"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 pl-10 pr-4 text-sm text-gold-dominant placeholder-neutral-600 focus:border-gold-dominant focus:outline-none focus:ring-1 focus:ring-gold-dominant transition-all"
                    id="auth-input-email"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-neutral-400">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-900/50 py-2.5 pl-10 pr-10 text-sm text-gold-dominant placeholder-neutral-600 focus:border-gold-dominant focus:outline-none focus:ring-1 focus:ring-gold-dominant transition-all"
                    id="auth-input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500 hover:text-gold-bright"
                    id="auth-toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full rounded-full bg-gold-dominant py-3 text-sm font-medium text-black hover:bg-gold-bright focus:outline-none focus:ring-2 focus:ring-gold-bright focus:ring-offset-2 focus:ring-offset-[#0A0A0A] transition-all disabled:opacity-50 flex items-center justify-center cursor-pointer shadow-[0_0_20px_rgba(197,168,128,0.2)] hover:shadow-[0_0_25px_rgba(217,195,163,0.3)]"
                id="auth-submit-btn"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-black border-t-transparent" />
                ) : isLogin ? (
                  'Sign In'
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            {/* Admin hint */}
            {isLogin && (
              <div className="mt-4 text-center text-[11px] font-mono text-neutral-500" id="auth-admin-hint">
                Admin test: <span className="text-neutral-400">admin@batauli.com</span> / password: <span className="text-neutral-400">admin123</span>
              </div>
            )}

            {/* Toggle Footer */}
            <div className="mt-6 border-t border-neutral-900 pt-6 text-center text-sm text-neutral-400" id="auth-toggle-footer">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="ml-1.5 font-medium text-gold-bright hover:underline focus:outline-none cursor-pointer"
                id="auth-toggle-mode"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
