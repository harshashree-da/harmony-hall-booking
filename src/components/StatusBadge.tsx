'use client';

import React from 'react';
import type { BookingStatus } from '@/lib/types';
import { useLanguage } from '@/lib/i18n';
import { cn, getStatusColor } from '@/lib/utils';

interface StatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useLanguage();

  const dotColor: Record<BookingStatus, string> = {
    confirmed: 'bg-green-600',
    rejected: 'bg-red-600',
    payment_verifying: 'bg-blue-600 animate-pulse',
    pending: 'bg-yellow-600 animate-pulse',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        getStatusColor(status),
        className
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', dotColor[status])} />
      <span>{t.statuses[status]}</span>
    </span>
  );
}
