'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { Lock, Mail, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      router.push('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark p-4">
      <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-[#16221B] border border-primary p-8 sm:p-10 shadow-2xl relative z-10 architectural-card">
        
        {/* Logo */}
        <div className="flex flex-col items-center text-center mb-8">
          <Image
            src="/vulpine-logo.png"
            alt="Vulpine Limited"
            width={160}
            height={60}
            className="h-16 w-auto object-contain brightness-0 invert mb-3"
          />
          <span className="text-[10px] tracking-[0.2em] text-accent uppercase font-bold font-sans">CMS Control Center</span>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-950/40 border border-red-800 text-red-300 text-xs font-sans flex items-start space-x-2.5">
            <AlertCircle className="shrink-0 mt-0.5" size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="email" className="text-[10px] font-bold uppercase tracking-wider text-white/50 block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark/50 border border-primary pl-11 pr-4 py-3.5 text-sm text-white focus:outline-none focus:border-accent font-sans"
                placeholder="admin@vulpineltd.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-[10px] font-bold uppercase tracking-wider text-white/50 block">Security Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
              <input
                type="password"
                id="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark/50 border border-primary pl-11 pr-4 py-3.5 text-sm text-white focus:outline-none focus:border-accent font-sans"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="architectural-btn w-full bg-accent text-dark font-sans text-xs font-bold uppercase tracking-widest py-4 hover:bg-accent-mid transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-55"
          >
            <span>{loading ? 'Processing...' : (isRegistering ? 'Create Account' : 'Authenticate')}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        <div className="mt-8 text-center border-t border-primary/20 pt-6">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-xs text-white/50 hover:text-accent font-sans transition-colors cursor-pointer"
          >
            {isRegistering ? 'Already have an account? Sign In' : 'First time? Create Admin Account'}
          </button>
        </div>

      </div>
    </div>
  );
}
