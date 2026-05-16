'use client';

import { SideNav } from './SideNav';

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg">
      <SideNav />
      <div className="flex flex-1 flex-col md:pl-60">
        <TopBar />
        <main className="flex-1 px-4 py-6 md:px-10 md:py-10">{children}</main>
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface/80 px-4 backdrop-blur md:px-10">
      <div className="flex items-center gap-3">
        <span className="text-xs uppercase tracking-[0.18em] text-text-tertiary">Hotel</span>
        <span className="font-display text-base">Gappy Stay デモ施設</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden text-xs text-text-secondary md:inline">運営者デモアカウント</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-medium text-accent">
          GS
        </div>
      </div>
    </header>
  );
}
