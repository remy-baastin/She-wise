'use client';

import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Users, ShoppingCart, Zap, AlertTriangle, Target } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ReactNode;
  trend?: 'up' | 'down';
  color: string;
}

const MetricCard = ({ title, value, change, icon, trend, color }: MetricCardProps) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className={`bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 ${color}`}
  >
    <div className="flex items-start justify-between mb-3">
      <div className={`p-3 rounded-lg bg-${color}-100 dark:bg-${color}-900/30`}>
        {icon}
      </div>
      {change !== undefined && trend && (
        <div className={`flex items-center gap-1 text-sm font-semibold ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
          {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          {Math.abs(change)}%
        </div>
      )}
    </div>
    <h3 className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">{title}</h3>
    <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
  </motion.div>
);

export default function EnhancedMetricsPanel() {
  const monthlyData = [
    { month: 'W1', revenue: 21000, expense: 7000 },
    { month: 'W2', revenue: 28000, expense: 9500 },
    { month: 'W3', revenue: 35000, expense: 11000 },
    { month: 'W4', revenue: 42000, expense: 14500 }
  ];

  const competitionData = [
    { name: 'You', value: 78, fill: '#8B5CF6' },
    { name: 'Competitors', value: 22, fill: '#D1D5DB' }
  ];

  const cashFlowData = [
    { week: 'W1', inflow: 21000, outflow: 7000 },
    { week: 'W2', inflow: 28000, outflow: 9500 },
    { week: 'W3', inflow: 35000, outflow: 11000 },
    { week: 'W4', inflow: 42000, outflow: 14500 }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Monthly Revenue"
          value="₹1,26,000"
          change={18}
          trend="up"
          icon={<DollarSign className="w-6 h-6 text-green-600" />}
          color="border-l-4 border-l-green-600"
        />
        <MetricCard
          title="Net Profit"
          value="₹69,000"
          change={22}
          trend="up"
          icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
          color="border-l-4 border-l-blue-600"
        />
        <MetricCard
          title="Total Orders"
          value="127"
          change={15}
          trend="up"
          icon={<ShoppingCart className="w-6 h-6 text-purple-600" />}
          color="border-l-4 border-l-purple-600"
        />
        <MetricCard
          title="Profit Margin"
          value="55%"
          change={5}
          trend="up"
          icon={<Zap className="w-6 h-6 text-yellow-600" />}
          color="border-l-4 border-l-yellow-600"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue vs Expense */}
        <motion.div
          whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Monthly Revenue vs Expense</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#e5e7eb' }}
              />
              <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
              <Bar dataKey="expense" fill="#EF4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Cash Flow Health */}
        <motion.div
          whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Cash Flow Health</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="week" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#e5e7eb' }}
              />
              <Line type="monotone" dataKey="inflow" stroke="#10B981" strokeWidth={2} name="Inflow" />
              <Line type="monotone" dataKey="outflow" stroke="#EF4444" strokeWidth={2} name="Outflow" />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <p className="text-sm text-green-800 dark:text-green-300"><strong>Status:</strong> Strong positive cash flow ✓</p>
          </div>
        </motion.div>
      </div>

      {/* Business Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Competition Analysis */}
        <motion.div
          whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" /> Market Position
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={competitionData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value">
                {competitionData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Your Score</span>
              <span className="font-bold text-purple-600">78/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Competitors Avg</span>
              <span className="font-bold text-gray-500">62/100</span>
            </div>
          </div>
        </motion.div>

        {/* Pricing Recommendation */}
        <motion.div
          whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Suggested Product Pricing</h3>
          <div className="space-y-3">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Premium Products</p>
              <p className="text-xl font-bold text-blue-600 dark:text-blue-400">₹500-800</p>
              <p className="text-xs text-gray-500 mt-1">+15% margin increase</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Standard Products</p>
              <p className="text-xl font-bold text-green-600 dark:text-green-400">₹300-450</p>
              <p className="text-xs text-gray-500 mt-1">+10% margin increase</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Bundle Offer</p>
              <p className="text-xl font-bold text-purple-600 dark:text-purple-400">₹1000</p>
              <p className="text-xs text-gray-500 mt-1">3x items, 20% savings</p>
            </div>
          </div>
        </motion.div>

        {/* Team & Operations */}
        <motion.div
          whileHover={{ boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" /> Operations
          </h3>
          <div className="space-y-3">
            <div className="border-b border-gray-200 dark:border-gray-700 pb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Recommended Staff</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">1 assistant (₹18-20K/month)</p>
              <p className="text-xs text-gray-500 mt-1">Break-even at ₹150K+ monthly revenue</p>
            </div>
            <div className="border-b border-gray-200 dark:border-gray-700 pb-3">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Ideal Working Hours</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">5-6 hours/day (40h/week)</p>
              <p className="text-xs text-gray-500 mt-1">Balances productivity & burnout</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Target Segment</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">Women 25-45, Mid-income</p>
              <p className="text-xs text-gray-500 mt-1">Highest lifetime value</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Alert Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-amber-900 dark:text-amber-200 mb-1">Key Insight</h4>
          <p className="text-sm text-amber-800 dark:text-amber-300">
            Current inventory turn-over ratio is healthy (8.5x/month). Consider increasing stock by 15% to capture seasonal demand peaks.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
