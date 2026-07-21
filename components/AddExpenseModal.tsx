'use client';

import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';
import { ExpenseFormData } from '@/types/expense';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: ExpenseFormData) => Promise<void>;
}

const PAYMENT_MODES = ['cash', 'gpay', 'upi', 'card', 'other'];

const emptyForm: ExpenseFormData = {
  date: '',
  name: '',
  purpose: '',
  modeOfPayment: '',
  amount: '',
};

export default function AddExpenseModal({
  isOpen,
  onClose,
  onAdd,
}: AddExpenseModalProps) {
  const [form, setForm] = useState<ExpenseFormData>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Focus first input when modal opens
  useEffect(() => {
    if (isOpen) {
      setForm(emptyForm);
      setError('');
      setTimeout(() => firstInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Set today's date as default
  useEffect(() => {
    if (isOpen) {
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();
      setForm((f) => ({ ...f, date: `${dd}/${mm}/${yyyy}` }));
    }
  }, [isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async () => {
    const { date, name, purpose, modeOfPayment, amount } = form;
    if (!date || !name || !purpose || !modeOfPayment || !amount) {
      setError('Please fill in all fields.');
      return;
    }
    if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setError('Amount must be a positive number.');
      return;
    }

    setLoading(true);
    try {
      await onAdd(form);
      onClose();
    } catch {
      setError('Failed to add expense. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add expense"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal card */}
      <div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl px-7 py-8 z-10">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-black italic mb-7 text-black tracking-tight">
          add expence:-
        </h2>

        {/* Form fields */}
        <div className="space-y-3">
          {/* Date */}
          <div className="relative">
            <input
              ref={firstInputRef}
              type="text"
              name="date"
              value={form.date}
              onChange={handleChange}
              placeholder="date: dd/mm/yyyy"
              className="w-full bg-gray-100 rounded-2xl px-5 py-3.5 text-sm text-gray-700
                placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#3BB5F7]/60
                transition-all"
              onFocus={(e) => {
                e.target.type = 'date';
                if (form.date) {
                  // parse dd/mm/yyyy to yyyy-mm-dd for the date input
                  const parts = form.date.split('/');
                  if (parts.length === 3) {
                    e.target.value = `${parts[2]}-${parts[1]}-${parts[0]}`;
                  }
                }
              }}
              onBlur={(e) => {
                if (e.target.value) {
                  const d = new Date(e.target.value);
                  const dd = String(d.getDate()).padStart(2, '0');
                  const mm = String(d.getMonth() + 1).padStart(2, '0');
                  const yyyy = d.getFullYear();
                  setForm((f) => ({ ...f, date: `${dd}/${mm}/${yyyy}` }));
                }
                e.target.type = 'text';
              }}
            />
          </div>

          {/* Name */}
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name: XXXXXXXX"
            className="w-full bg-gray-100 rounded-2xl px-5 py-3.5 text-sm text-gray-700
              placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#3BB5F7]/60
              transition-all"
          />

          {/* Purpose */}
          <input
            type="text"
            name="purpose"
            value={form.purpose}
            onChange={handleChange}
            placeholder="purpose: YYYYYYYY"
            className="w-full bg-gray-100 rounded-2xl px-5 py-3.5 text-sm text-gray-700
              placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#3BB5F7]/60
              transition-all"
          />

          {/* Mode of payment */}
          <select
            name="modeOfPayment"
            value={form.modeOfPayment}
            onChange={handleChange}
            className="w-full bg-gray-100 rounded-2xl px-5 py-3.5 text-sm text-gray-700
              focus:outline-none focus:ring-2 focus:ring-[#3BB5F7]/60 transition-all appearance-none
              cursor-pointer"
          >
            <option value="" disabled>
              mode of payment: ---
            </option>
            {PAYMENT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>

          {/* Amount */}
          <input
            type="number"
            name="amount"
            value={form.amount}
            onChange={handleChange}
            placeholder="amount: 000.00"
            min="0"
            step="0.01"
            className="w-full bg-gray-100 rounded-2xl px-5 py-3.5 text-sm text-gray-700
              placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#3BB5F7]/60
              transition-all"
          />
        </div>

        {/* Error message */}
        {error && (
          <p className="mt-3 text-xs text-red-500 font-medium px-1">{error}</p>
        )}

        {/* ADD button */}
        <div className="flex justify-end mt-6">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-[#3BB5F7] hover:bg-[#22a3ec] disabled:opacity-60 disabled:cursor-not-allowed
              text-black font-bold text-base px-10 py-3 rounded-2xl shadow-md
              active:scale-95 transition-all duration-150"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Adding...
              </span>
            ) : (
              'ADD'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
