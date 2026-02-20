'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Target,
  Users,
  IndianRupee,
  Zap,
  PieChart,
  Clock,
  Download,
  Share2,
  Sparkles,
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart as PieChartIcon, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import RiskGauge from './RiskGauge';
import EmpowermentIndex from './EmpowermentIndex';
import FundingEligibilityCard from './FundingEligibilityCard';
import SchemeRecommendationList from './SchemeRecommendationList';
import BusinessGrowthRecommendations from './BusinessGrowthRecommendations';
import BusinessExpansionSimulator from './BusinessExpansionSimulator';
import EnhancedMetricsPanel from './EnhancedMetricsPanel';

interface EnhancedDashboardProps {
  userData?: any;
  results?: any;
  isDarkMode?: boolean;
}

export default function EnhancedDashboard({ 
  userData, 
  results,
  isDarkMode = false 
}: EnhancedDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('6months');

  // Mock data for charts
  const revenueData = [
    { month: 'M1', revenue: 45000, expense: 15000, profit: 30000 },
    { month: 'M2', revenue: 52000, expense: 17500, profit: 34500 },
    { month: 'M3', revenue: 61000, expense: 20000, profit: 41000 },
    { month: 'M4', revenue: 72000, expense: 24000, profit: 48000 },
    { month: 'M5', revenue: 86000, expense: 28000, profit: 58000 },
    { month: 'M6', revenue: 102000, expense: 33000, profit: 69000 },
  ];

  const empowermentData = [
    { name: 'Digital Literacy', score: 70, description: 'Online tools & platforms' },
    { name: 'Business Experience', score: 85, description: 'Years in business' },
    { name: 'Capital Access', score: 75, description: 'Funding readiness' },
    { name: 'Market Demand', score: 85, description: 'Product-market fit' },
  ];

  const benchmarkData = [
    { category: 'Your Profile', value: 78 },
    { category: 'Average (Category)', value: 62 },
    { category: 'Top 25%', value: 88 },
  ];

  const COLORS = ['#6A0DAD', '#F8C8DC', '#008080', '#9c27b0'];

  // Helper function for risk color
  const getRiskColor = (risk: number) => {
    if (risk < 30) return 'text-green-600';
    if (risk < 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRiskBgColor = (risk: number) => {
    if (risk < 30) return 'bg-green-50 dark:bg-green-900/20';
    if (risk < 60) return 'bg-yellow-50 dark:bg-yellow-900/20';
    return 'bg-red-50 dark:bg-red-900/20';
  };

  const getRiskLabel = (risk: number) => {
    if (risk < 30) return 'Low Risk';
    if (risk < 60) return 'Moderate Risk';
    return 'Higher Risk';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`space-y-6 p-6 min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-gray-50 via-white to-blue-50'}`}
    >
      {/* Welcome Banner */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className={`p-6 rounded-2xl shadow-md-soft border-l-4 border-primary-600 ${
          isDarkMode
            ? 'bg-gradient-to-r from-primary-900/30 to-secondary-900/30'
            : 'bg-gradient-to-r from-primary-50 to-secondary-50'
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className={`text-2xl font-bold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-primary-300' : 'text-primary-700'}`}>
              <Sparkles size={28} />
              Welcome to Your Entrepreneurial Dashboard
            </h2>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Comprehensive insights, recommendations, and tools to grow your business. Your personalized AI analysis is below.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Risk Assessment Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className={`p-6 rounded-2xl shadow-md-soft border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Failure Risk
            </h3>
            <AlertCircle size={20} className={getRiskColor(32)} />
          </div>
          <div className={`text-3xl font-bold mb-2 ${getRiskColor(32)}`}>32%</div>
          <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {getRiskLabel(32)}
          </div>
          <div className={`mt-3 w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div
              className={`h-full ${getRiskColor(32).replace('text-', 'bg-')}`}
              style={{ width: '32%' }}
            />
          </div>
        </motion.div>

        {/* Readiness Score Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`p-6 rounded-2xl shadow-md-soft border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Readiness Score
            </h3>
            <Target size={20} className="text-accent-600" />
          </div>
          <div className="text-3xl font-bold text-accent-600 mb-2">78%</div>
          <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Ready to Launch
          </div>
          <div className={`mt-3 w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div
              className="h-full bg-accent-600"
              style={{ width: '78%' }}
            />
          </div>
        </motion.div>

        {/* 6-Month Profit Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`p-6 rounded-2xl shadow-md-soft border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Projected Profit
            </h3>
            <IndianRupee size={20} className="text-green-600" />
          </div>
          <div className="text-3xl font-bold text-green-600 mb-2">₹69,000</div>
          <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            By Month 6
          </div>
          <div className={`mt-3 w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div
              className="h-full bg-green-600"
              style={{ width: '65%' }}
            />
          </div>
        </motion.div>

        {/* Eligible Schemes Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className={`p-6 rounded-2xl shadow-md-soft border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              Eligible Schemes
            </h3>
            <CheckCircle2 size={20} className="text-primary-600" />
          </div>
          <div className="text-3xl font-bold text-primary-600 mb-2">8</div>
          <div className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Matched to your profile
          </div>
          <div className={`mt-3 w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div
              className="h-full bg-primary-600"
              style={{ width: '80%' }}
            />
          </div>
        </motion.div>
      </div>

      {/* Risk Gauge & Empowerment Index */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <RiskGauge riskScore={32} isDarkMode={isDarkMode} />
        <EmpowermentIndex categories={empowermentData} isDarkMode={isDarkMode} />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Projection Chart */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className={`p-6 rounded-2xl shadow-md-soft border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}
        >
          <h3 className={`font-semibold mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
            6-Month Revenue Projection
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#4B5563' : '#e5e7eb'} />
              <XAxis stroke={isDarkMode ? '#9CA3AF' : '#6B7280'} />
              <YAxis stroke={isDarkMode ? '#9CA3AF' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
                formatter={(value) => `₹${(value as number).toLocaleString()}`}
              />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#6A0DAD" strokeWidth={2} dot={{ fill: '#6A0DAD' }} />
              <Line type="monotone" dataKey="profit" stroke="#008080" strokeWidth={2} dot={{ fill: '#008080' }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Community Benchmark */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className={`p-6 rounded-2xl shadow-md-soft border ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-100'
          }`}
        >
          <h3 className={`font-semibold mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
            Community Benchmark
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={benchmarkData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#4B5563' : '#e5e7eb'} />
              <XAxis type="number" stroke={isDarkMode ? '#9CA3AF' : '#6B7280'} />
              <YAxis dataKey="category" type="category" width={100} stroke={isDarkMode ? '#9CA3AF' : '#6B7280'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                }}
                formatter={(value) => `${value}%`}
              />
              <Bar dataKey="value" fill="#008080" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className={`mt-4 p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-accent-50'}`}>
            <p className={`font-semibold ${isDarkMode ? 'text-gray-100' : 'text-accent-900'}`}>
              You're in 78th Percentile
            </p>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-accent-700'}`}>
              Better than 78% of entrepreneurs
            </p>
          </div>
        </motion.div>
      </div>

      {/* Funding Eligibility */}
      <FundingEligibilityCard isDarkMode={isDarkMode} />

      {/* Scheme Recommendations */}
      <SchemeRecommendationList isDarkMode={isDarkMode} />

      {/* Break-even & Actions */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.9 }}
        className={`p-6 rounded-2xl shadow-md-soft border ${
          isDarkMode
            ? 'bg-gray-800 border-gray-700'
            : 'bg-white border-gray-100'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Break-even */}
          <div>
            <h3 className={`font-semibold mb-3 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
              Break-even Analysis
            </h3>
            <div className={`text-3xl font-bold text-secondary-500 mb-2`}>Month 2</div>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Expected break-even timeline based on your projections
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Initial Investment:</span>
                <span className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>₹250,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Monthly Profit:</span>
                <span className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>₹34,500</span>
              </div>
            </div>
          </div>

          {/* Age-Adaptive Suggestions */}
          <div>
            <h3 className={`font-semibold mb-3 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
              For Your Age Group
            </h3>
            <div className="space-y-2">
              <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-100' : 'text-blue-900'}`}>
                  Digital Skills Training
                </p>
                <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-blue-700'}`}>
                  Recommended for your demographic
                </p>
              </div>
              <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-green-50'}`}>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-100' : 'text-green-900'}`}>
                  Mentorship Program
                </p>
                <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-green-700'}`}>
                  Connect with experienced guides
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className={`font-semibold mb-3 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
              Next Steps
            </h3>
            <div className="space-y-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download size={16} />
                Download Report
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`w-full px-4 py-2 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
                  isDarkMode
                    ? 'bg-gray-700 text-gray-100 hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
                }`}
              >
                <Share2 size={16} />
                Share Profile
              </motion.button>
            </div>
          </div>
        </div>

        {/* Enhanced Metrics Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft border border-gray-200 dark:border-gray-700"
        >
          <EnhancedMetricsPanel />
        </motion.div>

        {/* Business Growth Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft border border-gray-200 dark:border-gray-700"
        >
          <BusinessGrowthRecommendations userData={userData} results={results} />
        </motion.div>

        {/* Business Expansion Simulator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-soft border border-gray-200 dark:border-gray-700"
        >
          <BusinessExpansionSimulator />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}


