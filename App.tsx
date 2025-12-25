import React, { useState, useMemo } from 'react';
import { InputSection } from './components/InputSection';
import { StatsCards } from './components/StatsCards';
import { Charts } from './components/Charts';
import { TransactionTable } from './components/TransactionTable';
import { parseTransactions, TransactionInput } from './services/geminiService';
import { Transaction, DashboardStats, Category, TransactionType } from './types';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processTransactions = async (input: TransactionInput) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseTransactions(input);
      setTransactions(data);
    } catch (err) {
      console.error(err);
      let errorMessage = "An unexpected error occurred.";
      
      if (err instanceof Error) {
        errorMessage = err.message;
        // Attempt to extract cleaner message from SDK JSON errors
        if (errorMessage.includes('"message":')) {
           try {
             const match = errorMessage.match(/"message":\s*"([^"]+)"/);
             if (match && match[1]) {
               errorMessage = match[1];
             }
           } catch (e) {
             // Fallback to original message if regex fails
           }
        } else if (errorMessage.includes('API key not valid')) {
          errorMessage = "Invalid API Key. Please refresh or try again.";
        }
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const stats: DashboardStats | null = useMemo(() => {
    if (transactions.length === 0) return null;

    let totalSpent = 0;
    let totalIncome = 0;
    const categoryTotals: Record<string, number> = {};
    const dailyTotals: Record<string, number> = {};

    transactions.forEach((tx) => {
      if (tx.type === TransactionType.DEBIT) {
        totalSpent += tx.amount;
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
        dailyTotals[tx.date] = (dailyTotals[tx.date] || 0) + tx.amount;
      } else {
        totalIncome += tx.amount;
      }
    });

    const categoryBreakdown = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
    }));

    const topCategoryEntry = categoryBreakdown.sort((a, b) => b.value - a.value)[0];
    const topCategory = topCategoryEntry ? topCategoryEntry.name : 'N/A';

    const dailySpending = Object.entries(dailyTotals)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const topDayEntry = [...dailySpending].sort((a, b) => b.amount - a.amount)[0];
    const topDay = topDayEntry ? topDayEntry.date : 'N/A';

    return {
      totalSpent,
      totalIncome,
      topCategory,
      topDay,
      dailySpending,
      categoryBreakdown,
    };
  }, [transactions]);

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 max-w-7xl mx-auto font-sans">
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Expense <span className="text-cyan-400">Pilot</span>
          </h1>
        </div>
      </header>

      <main>
        {transactions.length === 0 ? (
          <InputSection onAnalyze={processTransactions} isLoading={loading} />
        ) : (
          <div className="animate-fade-in space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Dashboard</h2>
              <button 
                onClick={() => setTransactions([])}
                className="px-4 py-2 text-sm text-cyan-400 border border-cyan-400/30 rounded-lg hover:bg-cyan-950/30 transition-colors"
              >
                Upload New Statement
              </button>
            </div>
            
            {stats && <StatsCards stats={stats} />}
            {stats && <Charts stats={stats} />}
            <TransactionTable transactions={transactions} />
          </div>
        )}

        {error && (
          <div className="mt-6 p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-200 text-center flex flex-col items-center animate-fade-in">
            <span className="font-semibold text-lg mb-1">Error Processing Request</span>
            <span className="opacity-90">{error}</span>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;