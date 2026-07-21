'use client';

import { Trash2 } from 'lucide-react';
import { Expense } from '@/types/expense';

interface ExpenseTableProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export default function ExpenseTable({
  expenses,
  onDelete,
  isLoading = false,
}: ExpenseTableProps) {
  if (isLoading) {
    return (
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse min-w-[500px]">
          <thead>
            <TableHeader />
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="border-b border-gray-200">
                {[...Array(5)].map((_, j) => (
                  <td key={j} className="py-4 px-3">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse min-w-[500px]">
          <thead>
            <TableHeader />
          </thead>
          <tbody>
            <tr>
              <td
                colSpan={6}
                className="py-16 text-center text-gray-400 text-sm"
              >
                No expenses yet. Add your first expense above.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse min-w-[500px]">
        <thead>
          <TableHeader />
        </thead>
        <tbody>
          {expenses.map((expense, idx) => (
            <tr
              key={expense.id}
              className={`border-b border-gray-200 hover:bg-blue-50/40 transition-colors ${
                idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
              }`}
            >
              <td className="py-3.5 px-3 text-center text-sm text-gray-700 font-medium">
                {expense.date}
              </td>
              <td className="py-3.5 px-3 text-center text-sm text-gray-700">
                {expense.name}
              </td>
              <td className="py-3.5 px-3 text-center text-sm text-gray-700">
                {expense.purpose}
              </td>
              <td className="py-3.5 px-3 text-center text-sm text-gray-700">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold
                    ${
                      expense.modeOfPayment.toLowerCase() === 'cash'
                        ? 'bg-green-100 text-green-700'
                        : expense.modeOfPayment.toLowerCase() === 'gpay' ||
                            expense.modeOfPayment.toLowerCase() === 'upi'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700'
                    }`}
                >
                  {expense.modeOfPayment}
                </span>
              </td>
              <td className="py-3.5 px-3 text-center text-sm font-semibold text-gray-800">
                ₹{expense.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
              <td className="py-3.5 px-3 text-center">
                <button
                  onClick={() => onDelete(expense.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300
                    transition-colors"
                  aria-label="Delete expense"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableHeader() {
  const cols = ['date', 'name', 'purpose', 'mode of payment', 'amount', ''];
  return (
    <tr className="bg-[#3BB5F7]">
      {cols.map((col) => (
        <th
          key={col}
          className="py-3.5 px-3 text-center text-sm font-bold text-black border border-[#3BB5F7]
            first:rounded-tl-sm last:rounded-tr-sm"
        >
          {col}
        </th>
      ))}
    </tr>
  );
}
