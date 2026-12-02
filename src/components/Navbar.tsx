'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Globe, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const pathname = usePathname();
  const { t, language, toggleLanguage } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/our-hall', label: t.nav.ourHall },
    { href: '/availability', label: t.nav.availability },
    { href: '/book', label: t.nav.bookNow },
    { href: '/my-booking', label: t.nav.myBooking },
    { href: '/contact', label: t.nav.contact },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  return (
    <header className="no-print sticky top-0 z-50 w-full border-b border-hall-gold/25 bg-hall-darkGreen/95 text-white backdrop-blur-md shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight transition-opacity hover:opacity-90"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-hall-gold/20 border border-hall-gold/50 text-xl shadow-inner">
            🏛️
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg sm:text-xl text-hall-lightGold">
              Harmony Hall
            </span>
            <span className="text-[11px] font-medium uppercase tracking-widest text-green-200/80">
              Mandya
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200',
                isActive(link.href)
                  ? 'bg-hall-gold text-hall-darkGreen font-semibold shadow-sm'
                  : 'text-green-50 hover:bg-white/10 hover:text-hall-lightGold'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Controls: Language Toggle + Admin + Mobile Menu */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Toggle Language"
            className="flex items-center gap-1.5 rounded-full border border-hall-gold/50 bg-hall-green/80 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-hall-lightGold transition hover:bg-hall-gold hover:text-hall-darkGreen"
          >
            <Globe className="h-4 w-4" />
            <span>{language === 'en' ? 'ಕನ್ನಡ' : 'EN'}</span>
          </button>

          <Link
            href="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-green-100 transition hover:bg-white/10"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-hall-gold" />
            <span>{t.nav.admin}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden rounded-lg p-2 text-green-100 hover:bg-white/10"
            aria-label="Toggle Navigation"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-hall-gold/20 bg-hall-darkGreen px-4 py-4 shadow-xl animate-fadeIn">
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'rounded-xl px-4 py-3 text-base font-medium transition',
                  isActive(link.href)
                    ? 'bg-hall-gold text-hall-darkGreen font-semibold'
                    : 'text-green-50 hover:bg-white/10'
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-xl border border-hall-gold/30 px-4 py-3 text-sm font-medium text-hall-lightGold hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t.nav.admin}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
