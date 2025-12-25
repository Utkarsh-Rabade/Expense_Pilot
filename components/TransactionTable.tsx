import React from 'react';
import { Transaction, CATEGORY_COLORS, TransactionType } from '../types';

interface TransactionTableProps {
  transactions: Transaction[];
}

export const TransactionTable: React.FC<TransactionTableProps> = ({ transactions }) => {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-gray-700 flex justify-between items-center">
        <h3 className="text-xl font-semibold text-white">Recent Transactions</h3>
        <span className="text-sm text-gray-400">{transactions.length} entries</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-800/50 text-gray-400 text-xs uppercase font-medium">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Description</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700/50">
            {transactions.map((tx, idx) => (
              <tr key={idx} className="hover:bg-slate-700/30 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-300 font-mono">{tx.date}</td>
                <td className="px-6 py-4 text-sm text-white font-medium">{tx.description}</td>
                <td className="px-6 py-4 text-sm">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                      backgroundColor: `${CATEGORY_COLORS[tx.category]}20`,
                      color: CATEGORY_COLORS[tx.category],
                      border: `1px solid ${CATEGORY_COLORS[tx.category]}40`
                    }}
                  >
                    {tx.category}
                  </span>
                </td>
                <td className={`px-6 py-4 text-sm font-bold text-right ${tx.type === TransactionType.CREDIT ? 'text-green-400' : 'text-gray-200'}`}>
                  {tx.type === TransactionType.CREDIT ? '+' : '-'} ₹{tx.amount.toLocaleString()}
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">
                  No transactions found. Upload a statement to begin.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};