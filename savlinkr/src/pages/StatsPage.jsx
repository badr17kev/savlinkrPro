import React, { useState, useEffect, useMemo } from 'react';
import { BarChart3, TrendingUp, PieChart as PieChartIcon, Activity, AlertTriangle } from 'lucide-react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, CartesianGrid, AreaChart, Area 
} from 'recharts';
import { statsAPI } from '../services/api';

const COLORS = ['#22c55e', '#3b82f6', '#eab308', '#ec4899', '#8b5cf6', '#f97316'];

const StatsPage = () => {
  const [statsData, setStatsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const response = await statsAPI.getStats();
        if (response.data) {
          setStatsData(response.data);
        } else {
          setError('Failed to load analytics.');
        }
      } catch (err) {
        setError('Failed to load analytics.');
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  // Format and sanitize data (force numeric types for Recharts)
  // Moved before early returns to satisfy React Hook rules
  const chartData = useMemo(() => statsData?.by_month?.map(item => ({
    name: item.month,
    links: Number(item.count) || 0
  })) || [], [statsData?.by_month]);

  const platformData = useMemo(() => statsData?.by_platform?.map(item => ({
    platform: item.platform || 'Unknown',
    count: Number(item.count) || 0
  })) || [], [statsData?.by_platform]);

  const categoryData = useMemo(() => statsData?.by_category?.map(item => ({
    category: item.category || 'Uncategorized',
    count: Number(item.count) || 0
  })) || [], [statsData?.by_category]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (error || !statsData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500">
        <AlertTriangle className="w-12 h-12 text-red-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-800">Error loading statistics</h3>
        <p className="text-sm">{error || 'Unknown error occurred'}</p>
      </div>
    );
  }

  const { total_videos, total_favorites, total_platforms } = statsData || {};

  const topLevelStats = [
    { label: 'Total Links', value: total_videos || 0, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Favorites', value: total_favorites || 0, icon: PieChartIcon, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Total Platforms', value: total_platforms || 0, icon: Activity, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Categories', value: categoryData.length || 0, icon: BarChart3, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
      <div className="mb-10 mt-6">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Analytics Dashboard</h1>
        <p className="text-gray-500 mt-2 text-lg">Detailed insights and performance metrics for your saved content.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {topLevelStats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner`}>
               <stat.icon className="w-7 h-7" />
            </div>
            <div>
               <p className="text-3xl font-black text-gray-900">{stat.value}</p>
               <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Monthly Activity Chart (Large) */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-black text-gray-900 text-xl tracking-tight">Monthly Growth</h3>
              <p className="text-sm text-gray-400 font-medium">Link collection activity over time</p>
            </div>
            <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Active
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorLinks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 12}}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#94a3b8', fontSize: 12}}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="links" 
                    stroke="#22c55e" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorLinks)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300">
                <Activity className="w-12 h-12 mb-2 opacity-20" />
                <p className="text-sm">No activity data for this period</p>
              </div>
            )}
          </div>
        </div>

        {/* Platform Distribution (Small) */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col min-h-[400px]">
          <h3 className="font-black text-gray-900 mb-2 text-xl tracking-tight">Platforms</h3>
          <p className="text-sm text-gray-400 font-medium mb-8">Content source distribution</p>
          
          <div className="flex-1">
            {platformData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="count"
                    nameKey="platform"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={4} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300">
                <PieChartIcon className="w-12 h-12 mb-2 opacity-20" />
                <p className="text-sm">No platform data</p>
              </div>
            )}
          </div>
        </div>

        {/* Category Insights (Small) */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col min-h-[400px]">
          <h3 className="font-black text-gray-900 mb-2 text-xl tracking-tight">Top Categories</h3>
          <p className="text-sm text-gray-400 font-medium mb-8">Most active topics</p>
          
          <div className="flex-1">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={categoryData.slice(0, 5)} layout="vertical" margin={{ left: -20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="category" 
                    type="category" 
                    tickFormatter={val => val.charAt(0).toUpperCase() + val.slice(1)}
                    axisLine={false}
                    tickLine={false}
                    tick={{fill: '#475569', fontSize: 11, fontWeight: 600}}
                    width={80}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300">
                <BarChart3 className="w-12 h-12 mb-2 opacity-20" />
                <p className="text-sm">No categories yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Insights / Recommendations */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 p-8 rounded-[2.5rem] shadow-xl text-white overflow-hidden relative min-h-[220px]">
          <div className="relative z-10">
            <h3 className="font-black text-xl mb-6 tracking-tight">Quick Insights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/5">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Power User Rank</p>
                <p className="text-2xl font-black">Top 15%</p>
                <div className="w-full bg-white/10 h-1.5 rounded-full mt-3">
                  <div className="bg-green-400 w-[85%] h-full rounded-full shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/5">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Most Used Platform</p>
                <p className="text-2xl font-black">{platformData[0]?.platform?.toUpperCase() || 'N/A'}</p>
                <p className="text-[10px] text-slate-500 mt-2 font-medium">Represents {platformData[0] && total_videos > 0 ? Math.round((platformData[0].count / total_videos) * 100) : 0}% of your links</p>
              </div>
            </div>
          </div>
          {/* Decorative element */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-64 h-64 bg-green-500/10 blur-[100px] rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default StatsPage;
