'use client';

import { useEffect, useState } from 'react';
import { clearSession, createGroup, getSession, joinGroup } from '@/lib/groupAuth';

interface AuthGateProps {
  children: React.ReactNode;
}

export default function AuthGate({ children }: AuthGateProps) {
  const [session, setSession] = useState<ReturnType<typeof getSession>>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [mode, setMode] = useState<'login' | 'create' | 'join'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setSession(getSession());
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-sm text-slate-500">Loading your workspace…</div>
      </div>
    );
  }

  if (session) {
    return <>{children}</>;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email');
      return;
    }

    try {
      if (mode === 'create') {
        if (!groupName.trim()) {
          setError('Please enter a group name');
          return;
        }
        createGroup(groupName, name, email);
      } else if (mode === 'join') {
        if (!groupId.trim()) {
          setError('Please enter the group code');
          return;
        }
        joinGroup(groupId, name, email);
      } else {
        const fallbackGroup = 'default-group';
        createGroup(fallbackGroup, name, email);
      }

      setSession(getSession());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
        <h1 className="text-2xl font-black text-slate-800">Expense Group Access</h1>
        <p className="mt-2 text-sm text-slate-500">Create a group or join one with a shared group code.</p>

        <div className="mt-4 flex gap-2">
          <button
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium ${mode === 'create' ? 'bg-[#3BB5F7] text-white' : 'bg-slate-100 text-slate-700'}`}
            onClick={() => setMode('create')}
          >
            Create group
          </button>
          <button
            className={`flex-1 rounded-xl px-3 py-2 text-sm font-medium ${mode === 'join' ? 'bg-[#3BB5F7] text-white' : 'bg-slate-100 text-slate-700'}`}
            onClick={() => setMode('join')}
          >
            Join group
          </button>
        </div>

        <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
          <input
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {mode === 'create' && (
            <>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Group name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
              <p className="text-xs text-slate-500">After you create a group, share the code shown on the next screen with your team.</p>
            </>
          )}

          {mode === 'join' && (
            <>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="Group code"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
              />
              <p className="text-xs text-slate-500">Ask the group owner for the code they shared with you.</p>
            </>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button className="w-full rounded-xl bg-black px-3 py-2 text-sm font-semibold text-white" type="submit">
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
