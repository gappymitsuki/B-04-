'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Users,
  FileText,
  Mail,
  LineChart,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const NAV_ITEMS = [
  { label: 'オファー', href: '/admin/offers', icon: LayoutGrid, active: true },
  { label: 'ゲスト情報', href: '#', icon: Users, active: false },
  { label: 'フォーム設定', href: '#', icon: FileText, active: false },
  { label: 'メール配信', href: '#', icon: Mail, active: false },
  { label: '分析', href: '#', icon: LineChart, active: false },
];

export function SideNav() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-border bg-surface md:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border px-5">
        <Sparkles className="h-4 w-4 text-accent" />
        <span className="font-display text-lg leading-none">Gappy Stay</span>
      </div>
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.active && pathname.startsWith('/admin/offers');
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={cn(
                    'group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-200',
                    isActive
                      ? 'bg-accent-soft text-text-primary'
                      : item.active
                        ? 'text-text-primary hover:bg-surface-elevated'
                        : 'cursor-default text-text-tertiary hover:text-text-tertiary',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  aria-disabled={!item.active}
                  onClick={(e) => {
                    if (!item.active) e.preventDefault();
                  }}
                >
                  {isActive && (
                    <span
                      aria-hidden
                      className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-accent"
                    />
                  )}
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{item.label}</span>
                  {!item.active && (
                    <span className="ml-auto text-[10px] uppercase tracking-wider text-text-tertiary">
                      soon
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="px-5 py-4 text-[11px] text-text-tertiary">
        <p className="leading-tight">B-04 Offer Builder · MVP</p>
        <p className="leading-tight">localStorage 永続化</p>
      </div>
    </aside>
  );
}
