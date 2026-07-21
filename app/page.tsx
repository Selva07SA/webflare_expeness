'use client';

import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import ExpenseTable from '@/components/ExpenseTable';
import AddExpenseModal from '@/components/AddExpenseModal';
import AuthGate from '@/components/AuthGate';
import { clearSession, getGroupById, getSession } from '@/lib/groupAuth';
import { Expense, ExpenseFormData } from '@/types/expense';

export default function HomePage() {
  return (
    <AuthGate>
      <DashboardPage />
    </AuthGate>
  );
}

function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoadingId, setDeleteLoadingId] = useState<string | null>(null);
  const [session, setSession] = useState(getSession());
  const [members, setMembers] = useState<Array<{ name: string; email: string; role: string }>>([]);

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  const fetchExpenses = useCallback(async (groupId?: string) => {
    setIsLoading(true);
    setError('');
    try {
      const id = groupId || session?.groupId;
      if (!id) {
        setExpenses([]);
        return;
      }

      const url = `/api/expenses?groupId=${encodeURIComponent(id)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch expenses');
      const data = await res.json();
      setExpenses(data.expenses || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [session?.groupId]);

  useEffect(() => {
    const currentSession = getSession();
    setSession(currentSession);
    if (currentSession) {
      const group = getGroupById(currentSession.groupId);
      setMembers(group?.members || []);
      fetchExpenses(currentSession.groupId);
    }
  }, [fetchExpenses]);

  const handleAddExpense = async (formData: ExpenseFormData) => {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        groupId: session?.groupId,
        amount: parseFloat(formData.amount),
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to add expense');
    }
    const data = await res.json();
    setExpenses((prev) => [data.expense, ...prev]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this expense?')) return;
    setDeleteLoadingId(id);
    try {
      const groupId = session?.groupId;
      const url = groupId
        ? `/api/expenses/${id}?groupId=${encodeURIComponent(groupId)}`
        : `/api/expenses/${id}`;
      const res = await fetch(url, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeleteLoadingId(null);
    }
  };

  const handleLogout = () => {
    clearSession();
    window.location.reload();
  };

  return (
    <div className="min-h-dvh bg-white flex flex-col max-w-2xl mx-auto relative overflow-x-hidden">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName={session?.name || 'Guest'}
        groupName={session?.groupName || 'No group'}
        onLogout={handleLogout}
        members={members}
        isOwner={session?.role === 'owner'}
      />

      <Header onMenuClick={() => setSidebarOpen(true)} userName={session?.name || 'Guest'} />

      <main className="flex-1 px-4 pb-8">
        {session && (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Active group
                  </p>
                  <p className="text-sm font-semibold text-slate-800">{session.groupName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Group code</p>
                  <p className="font-mono text-sm font-semibold text-slate-800">{session.groupId}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Total expense pill */}
        <div className="flex justify-center mt-5 mb-4">
          <div className="bg-[#F87171] rounded-full px-10 py-4 shadow-lg shadow-red-200 min-w-[260px] text-center">
            <span className="text-white text-3xl font-black tracking-tight">
              {isLoading
                ? '— —'
                : '₹ ' + totalExpense.toLocaleString('en-IN', {
                    minimumFractionDigits: 3,
                    maximumFractionDigits: 3,
                  })}
            </span>
          </div>
        </div>

        {/* Add expense button */}
        <div className="flex justify-center mb-5">
          <button
            onClick={() => setModalOpen(true)}
            className="bg-gray-100 hover:bg-gray-200 active:scale-95 rounded-full px-10 py-3
              text-gray-700 text-base font-medium shadow-sm transition-all duration-150
              flex items-center gap-1.5"
          >
            <span className="text-lg font-light leading-none">+</span>
            <span>add expence</span>
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
            <strong>Error:</strong> {error}{' '}
            <button
              onClick={() => fetchExpenses(session?.groupId)}
              className="underline ml-1 font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {/* Expense table */}
        <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm overflow-x-auto scroll-thin">
          <ExpenseTable
            expenses={expenses}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </div>

        {!isLoading && expenses.length > 0 && (
          <p className="text-xs text-gray-400 text-center mt-3">
            {expenses.length} expense{expenses.length !== 1 ? 's' : ''} recorded
          </p>
        )}
      </main>

      <AddExpenseModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAddExpense}
      />
    </div>
  );
}
