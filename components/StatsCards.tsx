import React from 'react';
import { DashboardStats } from '../types';

interface StatsCardsProps {
  stats: DashboardStats;
}

const Card: React.FC<{ title: string; value: string; subValue?: string; color: string; icon: React.ReactNode }> = ({ title, value, subValue, color, icon }) => (
  <div className="glass-panel rounded-2xl p-6 flex items-center justify-between transition-transform hover:scale-[1.02]">
    <div>
      <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</p>
      <h3 className="text-2xl font-bold mt-1 text-white">{value}</h3>
      {subValue && <p className={`text-xs mt-2 ${color}`}>{subValue}</p>}
    </div>
    <div className={`p-3 rounded-full bg-opacity-20 ${color.replace('text-', 'bg-')}`}>
      {icon}
    </div>
  </div>
);

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card
        title="Total Spent"
        value={`₹${stats.totalSpent.toLocaleString()}`}
        subValue="Monthly Outflow"
        color="text-red-400"
        icon={
          <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        }
      />
      <Card
        title="Total Income"
        value={`₹${stats.totalIncome.toLocaleString()}`}
        subValue="Monthly Inflow"
        color="text-green-400"
        icon={
          <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        }
      />
      <Card
        title="Top Category"
        value={stats.topCategory}
        subValue="Most frequent spend"
        color="text-purple-400"
        icon={
          <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        }
      />
      <Card
        title="Peak Spending Day"
        value={stats.topDay}
        subValue="Highest daily total"
        color="text-cyan-400"
        icon={
          <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        }
      />
    </div>
  );
};