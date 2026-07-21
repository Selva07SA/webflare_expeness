'use client';

import { Menu } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
  userName?: string;
}

export default function Header({ onMenuClick, userName = 'E.GOPI' }: HeaderProps) {
  return (
    <header className="relative flex items-center justify-between px-4 pt-4 pb-2 bg-white">
      {/* Blue decorative circle (top-left design element from mockup) */}
      <div
        className="absolute -top-8 -left-8 w-28 h-28 rounded-full bg-[#3BB5F7] opacity-90 pointer-events-none"
        aria-hidden="true"
      />

      {/* Hamburger button */}
      <button
        onClick={onMenuClick}
        className="relative z-10 p-2 rounded-xl hover:bg-gray-100 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-7 h-7 text-black" strokeWidth={2.5} />
      </button>

      {/* App title */}
      <h1 className="text-xl font-black italic tracking-tight text-black select-none">
        webflar expense
      </h1>

      {/* User info */}
      <div className="flex items-center gap-2">
        <div className="text-right">
          <span className="block text-xs font-semibold text-gray-800 leading-none">{userName}</span>
          <span className="block text-[10px] text-gray-500 mt-0.5">EN</span>
        </div>
        <div className="w-9 h-9 rounded-full bg-black flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
        </div>
      </div>
    </header>
  );
}
