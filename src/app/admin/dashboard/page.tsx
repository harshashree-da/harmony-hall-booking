'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  Star,
  IndianRupee,
  Wallet,
  LogOut,
  Search,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Ban,
  Settings,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { getAdminEmail, isAdminLoggedIn, logoutAdmin } from '@/lib/auth';
import {
  addBlockedDate,
  DEFAULT_HALL_CONFIG,
  getBlockedDates,
  getBookings,
  getDashboardStats,
  getHallConfig,
  removeBlockedDate,
  updateBooking,
  updateHallConfig,
} from '@/lib/storage';
import type { BlockedDate, Booking, DashboardStats, HallConfig } from '@/lib/types';
import { ADVANCE_AMOUNT, cn, formatCurrency, formatDate } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

type AdminTab = 'bookings' | 'blocked' | 'prices';

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    pendingApprovals: 0,
    todaysEvents: 0,
    monthRevenue: 0,
    advanceCollected: 0,
  });
  const [config, setConfig] = useState<HallConfig>(DEFAULT_HALL_CONFIG);

  const [searchQuery, setSearchQuery] = useState('');
  const [blockDateInput, setBlockDateInput] = useState('');
  const [blockReasonInput, setBlockReasonInput] = useState('');
  const [configSaved, setConfigSaved] = useState(false);

  const refreshData = () => {
    setBookings(getBookings());
    setBlockedDates(getBlockedDates());
    setStats(getDashboardStats());
    setConfig(getHallConfig());
  };

  useEffect(() => {
    if (!isAdminLoggedIn()) {
      router.replace('/admin');
      return;
    }
    setAuthorized(true);
    setAdminEmail(getAdminEmail());
    refreshData();
  }, [router]);

  const handleLogout = () => {
    logoutAdmin();
    router.push('/admin');
  };

  const handleApprove = (booking: Booking) => {
    updateBooking(booking.bookingId, { status: 'confirmed' });
    refreshData();
  };

  const handleReject = (booking: Booking) => {
    updateBooking(booking.bookingId, { status: 'rejected' });
    refreshData();
  };

  const handleVerifyPayment = (booking: Booking) => {
    updateBooking(booking.bookingId, {
      advancePaid: ADVANCE_AMOUNT,
      balanceDue: Math.max(0, booking.totalAmount - ADVANCE_AMOUNT),
      status: 'confirmed',
    });
    refreshData();
  };

  const handleBlockDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDateInput) return;
    addBlockedDate(blockDateInput, blockReasonInput || 'Maintenance');
    setBlockDateInput('');
    setBlockReasonInput('');
    refreshData();
  };

  const handleUnblockDate = (date: string) => {
    removeBlockedDate(date);
    refreshData();
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateHallConfig(config);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 2500);
    refreshData();
  };

  if (!authorized) {
    return (
      <div className="py-24 text-center text-hall-darkGreen font-medium">
        {t.common.loading}
      </div>
    );
  }

  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      b.fullName.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      b.date.toLowerCase().includes(q) ||
      b.bookingId.toLowerCase().includes(q)
    );
  });

  const statCards = [
    {
      label: t.admin.totalBookings,
      value: stats.totalBookings,
      icon: Calendar,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      label: t.admin.pendingApprovals,
      value: stats.pendingApprovals,
      icon: Clock,
      color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    },
    {
      label: t.admin.todaysEvents,
      value: stats.todaysEvents,
      icon: Star,
      color: 'bg-green-50 text-green-700 border-green-200',
    },
    {
      label: t.admin.monthRevenue,
      value: formatCurrency(stats.monthRevenue),
      icon: IndianRupee,
      color: 'bg-gold-50 text-gold-600 border-gold-200',
    },
    {
      label: t.admin.advanceCollected,
      value: formatCurrency(stats.advanceCollected),
      icon: Wallet,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-hall-darkGreen p-6 text-white shadow-lg border border-hall-gold/40">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-hall-lightGold">
            {t.admin.dashboard}
          </h1>
          <p className="text-xs sm:text-sm text-green-200 mt-1">
            Signed in as <span className="font-mono">{adminEmail}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-hall-gold/50 bg-white/10 px-4 py-2.5 text-sm font-semibold text-hall-lightGold hover:bg-hall-gold hover:text-hall-darkGreen transition"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.admin.logout}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {card.label}
                </span>
                <div className={cn('rounded-lg border p-2', card.color)}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-hall-darkGreen">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition',
            activeTab === 'bookings'
              ? 'bg-hall-green text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          )}
        >
          <Calendar className="h-4 w-4" />
          <span>{t.admin.tabs.bookings}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('blocked')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition',
            activeTab === 'blocked'
              ? 'bg-hall-green text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          )}
        >
          <Ban className="h-4 w-4" />
          <span>{t.admin.tabs.blocked}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('prices')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition',
            activeTab === 'prices'
              ? 'bg-hall-green text-white shadow'
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
          )}
        >
          <Settings className="h-4 w-4" />
          <span>{t.admin.tabs.prices}</span>
        </button>
      </div>

      {/* Tab 1: All Bookings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.admin.searchPlaceholder}
              className="w-full rounded-xl border border-gray-300 bg-white pl-10 pr-4 py-3 text-sm focus:border-hall-green focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-primary-50 text-left text-xs font-bold uppercase tracking-wider text-hall-darkGreen">
                <tr>
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Event &amp; Date</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">UTR</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-4 font-mono font-bold text-hall-darkGreen">
                      {b.bookingId}
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-900">{b.fullName}</div>
                      <div className="text-xs text-gray-500">{b.phone}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-medium text-gray-900 capitalize">
                        {b.eventType} ({b.timeSlot})
                      </div>
                      <div className="text-xs text-gray-500">{formatDate(b.date)}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-bold text-gray-900">
                        {formatCurrency(b.totalAmount)}
                      </div>
                      <div className="text-xs text-green-700">
                        Adv: {formatCurrency(b.advancePaid)}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-gray-600">
                      {b.utrNumber ? (
                        <div>
                          <div>{b.utrNumber}</div>
                          {b.paymentScreenshot && (
                            <a
                              href={b.paymentScreenshot}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline"
                            >
                              View Screenshot
                            </a>
                          )}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-4 text-right space-x-2 whitespace-nowrap">
                      {b.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprove(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t.admin.approve}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            {t.admin.reject}
                          </button>
                        </>
                      )}

                      {b.status === 'payment_verifying' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleVerifyPayment(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-hall-green px-3 py-1.5 text-xs font-bold text-white hover:bg-hall-darkGreen"
                          >
                            <ShieldCheck className="h-3.5 w-3.5 text-hall-lightGold" />
                            {t.admin.verifyPayment}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            {t.admin.reject}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-gray-500">
                      {t.common.noData}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Block Dates */}
      {activeTab === 'blocked' && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <form
            onSubmit={handleBlockDate}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-4 h-fit"
          >
            <h3 className="font-display text-xl font-bold text-hall-darkGreen">
              {t.admin.tabs.blocked}
            </h3>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {t.admin.blockDateLabel}
              </label>
              <input
                type="date"
                required
                value={blockDateInput}
                onChange={(e) => setBlockDateInput(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {t.admin.blockReasonLabel}
              </label>
              <input
                type="text"
                value={blockReasonInput}
                onChange={(e) => setBlockReasonInput(e.target.value)}
                placeholder="Maintenance / Cleaning"
                className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700 transition"
            >
              {t.admin.blockBtn}
            </button>
          </form>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-3">
            <h3 className="font-display text-xl font-bold text-hall-darkGreen">
              Blocked Dates
            </h3>
            {blockedDates.length === 0 ? (
              <p className="text-sm text-gray-500">{t.admin.noBlockedDates}</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {blockedDates.map((bd) => (
                  <li
                    key={bd.date}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-bold text-gray-900">{formatDate(bd.date)}</p>
                      <p className="text-xs text-gray-500">{bd.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnblockDate(bd.date)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      {t.admin.unblockBtn}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Edit Prices */}
      {activeTab === 'prices' && (
        <form
          onSubmit={handleSaveConfig}
          className="max-w-xl rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
        >
          <h3 className="font-display text-xl font-bold text-hall-darkGreen">
            {t.admin.tabs.prices}
          </h3>

          {configSaved && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-semibold text-green-700">
              {t.admin.configSaved}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t.admin.fullDayPriceLabel}
            </label>
            <input
              type="number"
              required
              value={config.fullDayPrice}
              onChange={(e) =>
                setConfig((c) => ({ ...c, fullDayPrice: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t.admin.halfDayPriceLabel}
            </label>
            <input
              type="number"
              required
              value={config.halfDayPrice}
              onChange={(e) =>
                setConfig((c) => ({ ...c, halfDayPrice: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t.admin.upiIdLabel}
            </label>
            <input
              type="text"
              required
              value={config.upiId}
              onChange={(e) => setConfig((c) => ({ ...c, upiId: e.target.value }))}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t.admin.phoneLabel}
            </label>
            <input
              type="text"
              required
              value={config.phone}
              onChange={(e) => setConfig((c) => ({ ...c, phone: e.target.value }))}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-hall-green px-6 py-3 text-sm font-bold text-white hover:bg-hall-darkGreen transition"
          >
            {t.admin.saveConfig}
          </button>
        </form>
      )}
    </div>
  );
}
