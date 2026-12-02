'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { isAdminLoggedIn, loginAdmin } from '@/lib/auth';

export default function AdminLoginPage() {
  const { t } = useLanguage();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAdminLoggedIn()) {
      router.replace('/admin/dashboard');
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (loginAdmin(email, password)) {
      router.push('/admin/dashboard');
    } else {
      setError(t.admin.invalidCreds);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-hall-darkGreen via-hall-green to-primary-900 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border-2 border-hall-gold/50 bg-white p-8 shadow-2xl animate-slideUp">
        <div className="text-center mb-8">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-hall-darkGreen text-3xl shadow-md border border-hall-gold/50">
            🏛️
          </div>
          <h1 className="font-display text-2xl font-bold text-hall-darkGreen">
            {t.admin.loginTitle}
          </h1>
          <p className="mt-1 text-sm text-gray-600">{t.admin.loginSubtitle}</p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
              {t.admin.email}
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@harmonyhall.com"
                className="w-full rounded-xl border border-gray-300 pl-10 pr-4 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-hall-darkGreen mb-1.5">
              {t.admin.password}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-gray-300 pl-10 pr-11 py-3 text-sm focus:border-hall-green focus:outline-none focus:ring-2 focus:ring-hall-green/20"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                aria-label="Toggle Password"
              >
                {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-hall-gold px-6 py-3.5 text-base font-bold text-hall-darkGreen shadow-md hover:bg-hall-lightGold transition"
          >
            {t.admin.loginBtn}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-gray-50 border border-gray-200 p-3 text-center text-xs text-gray-500">
          Demo credentials: <span className="font-mono font-semibold">admin@harmonyhall.com</span> /{' '}
          <span className="font-mono font-semibold">admin123</span>
        </div>
      </div>
    </div>
  );
}
