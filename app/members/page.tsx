'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthGate from '@/components/AuthGate';
import { addGroupMember, clearSession, getGroupById, getSession } from '@/lib/groupAuth';

function MembersPageContent() {
  const router = useRouter();
  const [session, setSession] = useState(getSession());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setSession(getSession());
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!session) {
      setMessage('Please sign in first.');
      return;
    }

    if (session.role !== 'owner') {
      setMessage('Only the group owner can add members.');
      return;
    }

    if (!name.trim() || !email.trim()) {
      setMessage('Please enter both name and email.');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    try {
      const updatedGroup = addGroupMember(session.groupId, name, email);
      setName('');
      setEmail('');
      setMessage(`Added ${updatedGroup.members[updatedGroup.members.length - 1]?.name || 'member'} to ${updatedGroup.name}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to add member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Group members</p>
            <h1 className="text-2xl font-black text-slate-800">Add a member</h1>
          </div>
          <button
            onClick={() => router.push('/')}
            className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700"
          >
            Back home
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-600">Active group: <span className="font-semibold text-slate-800">{session?.groupName || 'None'}</span></p>
          <p className="mt-1 text-sm text-slate-600">Group code: <span className="font-mono font-semibold text-slate-800">{session?.groupId || 'None'}</span></p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Member name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Member email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#3BB5F7] px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSubmitting ? 'Adding…' : 'Add member'}
          </button>
        </form>

        {message && <p className="text-sm text-slate-600">{message}</p>}

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-800">Current members</p>
          <div className="mt-3 space-y-2">
            {session ? (
              (getGroupById(session.groupId)?.members || []).map((member) => (
                <div key={member.email} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.email}</p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{member.role}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No active group.</p>
            )}
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default function MembersPage() {
  return (
    <AuthGate>
      <MembersPageContent />
    </AuthGate>
  );
}
