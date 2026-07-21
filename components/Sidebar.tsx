'use client';

import { X, Home, Users, UserPlus, LogOut, ChevronDown } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  groupName?: string;
  onLogout?: () => void;
  members?: Array<{ name: string; email: string; role: string }>;
  isOwner?: boolean;
}

export default function Sidebar({ isOpen, onClose, userName = 'GOPI E', groupName = 'No group', onLogout, members = [], isOwner = false }: SidebarProps) {
  const navItems = [
    { label: 'home', icon: Home, href: '/' },
    { label: 'create group', icon: Users, href: '#' },
    ...(isOwner ? [{ label: 'add member', icon: UserPlus, href: '/members' }] : []),
  ];
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-[#3BB5F7] z-50 flex flex-col shadow-2xl
          transition-transform duration-300 ease-in-out rounded-r-3xl
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Close / collapse arrow */}
        <div className="flex justify-between items-center p-5 pt-8">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Close menu"
          >
            <ChevronDown className="w-6 h-6 rotate-90 text-black" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 text-black" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-8 pt-6 space-y-2">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 py-3 px-3 rounded-xl text-black text-xl font-medium
                hover:bg-white/20 active:bg-white/30 transition-colors"
              onClick={onClose}
            >
              <item.icon className="w-5 h-5 opacity-70" />
              {item.label}
            </a>
          ))}
        </nav>

        {/* User section */}
        <div className="px-8 pb-10 space-y-4">
          {members.length > 0 && (
            <div className="rounded-2xl bg-white/70 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/70">Members</p>
              <div className="mt-2 space-y-2">
                {members.map((member) => (
                  <div key={member.email} className="text-sm text-black">
                    <p className="font-semibold">{member.name}</p>
                    <p className="text-xs text-black/70">{member.email}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center flex-shrink-0">
              <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
            <div>
              <span className="block text-black font-bold text-lg tracking-wide">{userName}</span>
              <span className="block text-sm text-black/70">{groupName}</span>
            </div>
          </div>
          <button
            className="text-black text-base underline underline-offset-2 hover:opacity-70 transition-opacity font-medium"
            onClick={() => {
              onClose();
              onLogout?.();
            }}
          >
            logout
          </button>
        </div>
      </aside>
    </>
  );
}
