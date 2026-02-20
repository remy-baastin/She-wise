'use client';

/**
 * Comprehensive Business Dashboard Component
 * Displays all key metrics and insights from the AI economic acceleration platform
 * 
 * Features:
 * - Startup Health Meter
 * - Profit Probability Gauge
 * - Funding Match Timeline
 * - Risk Indicator
 * - Revenue Projection Chart
 * - Readiness Level Badge
 * - Peer Benchmarking
 */

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Main Dashboard Component
export default function EconomicAccelerationDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Mock data load - replace with actual API call
    const mockData = {
      user: {
        name: "Priya Sharma",
        skill: "Digital Teaching",
        location: "Mumbai",
        joinDate: "2024-01-15"
      },
      skillIntelligence: {
        demandScore: 85,
        competitionDensity: 70,
        saturation: "Medium",
        profitProbability: 78,
        nicheSuggestions: [
          "Corporate Team Training",
          "Specialized Certification Courses",
          "1-on-1 Executive Coaching"
        ]
      },
      riskAnalysis: {
        failureRisk: 25,
        riskLevel: "Low",
        burnoutRisk: "Low",
        saferAlternatives: [
          "Start with part-time model",
          "Build 3-month emergency fund",
          "Focus on recurring revenue"
        ]
      },
      financialProjection: {
        month1: 8500,
        month2: 10200,
        month3: 12300,
        month4: 14800,
        month5: 17600,
        month6: 21000,
        totalRevenue: 84400,
        roi: 68.5,
        breakEvenMonth: 2
      },
      readiness: {
        overallScore: 72,
        level: "Active Seller",
        digitalScore: 85,
        businessScore: 68,
        executionScore: 75,
        nextMilestone: "Generate ₹25,000/month revenue"
      },
      benchmarking: {
        userIncome: 15000,
        medianIncome: 22000,
        percentile: 42,
        peerMessage: "You're earning more than 42% of peers. Push for ₹25,000 with premium offerings."
      },
      eligibleSchemes: [
        {
          name: "Stand-Up India",
          eligibilityScore: 95,
          maxLoan": 500000,
          interestRate: 4.5
        },
        {
          name: "Women Startup Programme",
          eligibilityScore: 92,
          maxLoan: 1000000,
          interestRate: 4.0
        }
      ],
      logistics: {
        requiresDelivery: false,
        feasibilityScore: 100,
        model: "Service-based (no delivery)"
      }
    };

    setDashboardData(mockData);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl font-bold">Loading Dashboard...</div>
      </div>
    );
  }

  return (
    <div className={darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}>
      {/* Header */}
      <header className={`${darkMode ? 'bg-gray-800' : 'bg-white'} shadow`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">🚀 SHE-AGENT Dashboard</h1>
            <p className="text-gray-500">AI-Powered Economic Acceleration Platform</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* User Profile Section */}
        <section className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6 mb-8`}>
          <h2 className="text-2xl font-bold mb-4">👤 User Profile</h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-gray-500">Name</p>
              <p className="text-xl font-semibold">{dashboardData.user.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Primary Skill</p>
              <p className="text-xl font-semibold">{dashboardData.user.skill}</p>
            </div>
            <div>
              <p className="text-gray-500">Location</p>
              <p className="text-xl font-semibold">{dashboardData.user.location}</p>
            </div>
            <div>
              <p className="text-gray-500">Member Since</p>
              <p className="text-xl font-semibold">{dashboardData.user.joinDate}</p>
            </div>
          </div>
        </section>

        {/* Key Metrics Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Startup Health Meter */}
          <MetricCard
            title="Startup Health"
            icon="❤️"
            value={dashboardData.readiness.overallScore}
            maxValue={100}
            color="red"
            darkMode={darkMode}
          />

          {/* Demand Score */}
          <MetricCard
            title="Market Demand"
            icon="📊"
            value={dashboardData.skillIntelligence.demandScore}
            maxValue={100}
            color="blue"
            darkMode={darkMode}
          />

          {/* Profit Probability */}
          <MetricCard
            title="Profit Probability"
            icon="💰"
            value={dashboardData.skillIntelligence.profitProbability}
            maxValue={100}
            color="green"
            darkMode={darkMode}
          />

          {/* Failure Risk */}
          <MetricCard
            title="Failure Risk"
            icon="⚠️"
            value={100 - dashboardData.riskAnalysis.failureRisk}
            maxValue={100}
            color="orange"
            darkMode={darkMode}
          />
        </section>

        {/* Readiness Meter and Risk Indicator */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Readiness Level Badge */}
          <ReadinessBadge data={dashboardData.readiness} darkMode={darkMode} />

          {/* Risk Gauge */}
          <RiskGauge data={dashboardData.riskAnalysis} darkMode={darkMode} />
        </section>

        {/* Revenue Projection */}
        <section className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6 mb-8`}>
          <h2 className="text-2xl font-bold mb-6">📈 6-Month Revenue Projection</h2>
          <RevenueChart data={dashboardData.financialProjection} />
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 dark:bg-gray-700 p-4 rounded">
              <p className="text-gray-500 text-sm">Total Projected Revenue</p>
              <p className="text-2xl font-bold">₹{dashboardData.financialProjection.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-green-50 dark:bg-gray-700 p-4 rounded">
              <p className="text-gray-500 text-sm">Expected ROI</p>
              <p className="text-2xl font-bold">{dashboardData.financialProjection.roi.toFixed(1)}%</p>
            </div>
            <div className="bg-yellow-50 dark:bg-gray-700 p-4 rounded">
              <p className="text-gray-500 text-sm">Break-Even Month</p>
              <p className="text-2xl font-bold">Month {dashboardData.financialProjection.breakEvenMonth}</p>
            </div>
          </div>
        </section>

        {/* Benchmarking */}
        <section className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6 mb-8`}>
          <h2 className="text-2xl font-bold mb-6">📊 Peer Benchmarking</h2>
          <BenchmarkingCard data={dashboardData.benchmarking} darkMode={darkMode} />
        </section>

        {/* Funding Opportunities */}
        <section className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6 mb-8`}>
          <h2 className="text-2xl font-bold mb-6">💼 Eligible Government Schemes</h2>
          <FundingOpportunities schemes={dashboardData.eligibleSchemes} darkMode={darkMode} />
        </section>

        {/* Niche Suggestions & Recommendations */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Niche Suggestions */}
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6`}>
            <h3 className="text-xl font-bold mb-4">🎯 Niche Suggestions</h3>
            <ul className="space-y-3">
              {dashboardData.skillIntelligence.nicheSuggestions.map((niche, idx) => (
                <li key={idx} className="flex items-center">
                  <span className="text-green-500 mr-3">✓</span>
                  <span>{niche}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Risk Mitigation Strategies */}
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6`}>
            <h3 className="text-xl font-bold mb-4">⚡ Risk Mitigation Strategies</h3>
            <ul className="space-y-3">
              {dashboardData.riskAnalysis.saferAlternatives.map((alt, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-blue-500 mr-3 mt-1">→</span>
                  <span>{alt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}

// ==================== HELPER COMPONENTS ====================

function MetricCard({ title, icon, value, maxValue, color, darkMode }) {
  const percentage = (value / maxValue) * 100;
  const colorClass = {
    red: 'bg-red-100',
    blue: 'bg-blue-100',
    green: 'bg-green-100',
    orange: 'bg-orange-100'
  };

  return (
    <div className={`${darkMode ? 'bg-gray-800' : colorClass[color]} rounded-lg shadow p-6`}>
      <div className="text-4xl mb-2">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <div className="mb-2">
        <p className="text-3xl font-bold">{value.toFixed(0)}</p>
      </div>
      <div className={`h-2 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 bg-${color}-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-sm text-gray-500 mt-2">{percentage.toFixed(0)}% Complete</p>
    </div>
  );
}

function ReadinessBadge({ data, darkMode }) {
  const levelConfig = {
    "Beginner": { icon: "🌱", color: "bg-yellow-500", nextTargets": ["Complete 5 projects", "Achieve 4.5+ rating", "Generate ₹5,000/month"] },
    "Active Seller": { icon: "📈", color: "bg-blue-500", nextTargets: ["Generate ₹25,000/month", "Build 25+ clients", "Create service packages"] },
    "Growth Mode": { icon: "🚀", color: "bg-green-500", nextTargets": ["₹100,000+/month", "Build team of 2-3", "Scale to other cities"] }
  };

  const config = levelConfig[data.level] || levelConfig["Beginner"];

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6`}>
      <h3 className="text-xl font-bold mb-4">🏆 Readiness Level</h3>
      <div className={`${config.color} text-white rounded-lg p-6 text-center mb-6`}>
        <div className="text-6xl mb-2">{config.icon}</div>
        <p className="text-3xl font-bold">{data.level}</p>
        <p className="text-xl mt-2">Score: {data.overallScore}/100</p>
      </div>
      <div className="mb-6">
        <h4 className="font-semibold mb-3">Next Milestones:</h4>
        <ul className="space-y-2">
          {config.nextTargets.map((target, idx) => (
            <li key={idx} className="flex items-center text-sm">
              <span className="text-blue-500 mr-2">→</span> {target}
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t pt-4">
        <p className="text-sm text-gray-500">Next Level: {data.nextMilestone}</p>
      </div>
    </div>
  );
}

function RiskGauge({ data, darkMode }) {
  const getRiskColor = (risk) => {
    if (risk < 30) return { color: 'text-green-600', bg: 'bg-green-100' };
    if (risk < 60) return { color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { color: 'text-red-600', bg: 'bg-red-100' };
  };

  const riskColor = getRiskColor(data.failureRisk);

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow p-6`}>
      <h3 className="text-xl font-bold mb-4">⚠️ Risk Assessment</h3>
      <div className={`${riskColor.bg} rounded-lg p-6 text-center mb-6`}>
        <p className="text-gray-600 text-sm mb-2">Failure Risk</p>
        <p className={`text-5xl font-bold ${riskColor.color}`}>{data.failureRisk}%</p>
        <p className="text-lg font-semibold mt-2">{data.riskLevel} Risk</p>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Burnout Risk:</span>
          <span className="font-semibold">{data.burnoutRisk}</span>
        </div>
      </div>
    </div>
  );
}

function RevenueChart({ data }) {
  const chartData = [
    { name: 'Month 1', revenue: data.month1 },
    { name: 'Month 2', revenue: data.month2 },
    { name: 'Month 3', revenue: data.month3 },
    { name: 'Month 4', revenue: data.month4 },
    { name: 'Month 5', revenue: data.month5 },
    { name: 'Month 6', revenue: data.month6 }
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip formatter={(value) => `₹${value}`} />
        <Legend />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6' }}
          name="Monthly Revenue"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function BenchmarkingCard({ data, darkMode }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-blue-50'} p-4 rounded`}>
          <p className="text-gray-500 text-sm">Your Income</p>
          <p className="text-2xl font-bold">₹{data.userIncome.toLocaleString()}</p>
        </div>
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-purple-50'} p-4 rounded`}>
          <p className="text-gray-500 text-sm">Peer Median</p>
          <p className="text-2xl font-bold">₹{data.medianIncome.toLocaleString()}</p>
        </div>
        <div className={`${darkMode ? 'bg-gray-700' : 'bg-green-50'} p-4 rounded`}>
          <p className="text-gray-500 text-sm">Percentile Rank</p>
          <p className="text-2xl font-bold">{data.percentile}th</p>
        </div>
      </div>
      <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-100'} p-4 rounded border-l-4 border-blue-500`}>
        <p className="font-semibold">{data.peerMessage}</p>
      </div>
    </div>
  );
}

function FundingOpportunities({ schemes, darkMode }) {
  return (
    <div className="space-y-4">
      {schemes.map((scheme, idx) => (
        <div key={idx} className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded border-l-4 border-green-500`}>
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-semibold text-lg">{scheme.name}</h4>
            <span className="bg-green-500 text-white px-3 py-1 rounded text-sm">
              {scheme.eligibilityScore}% Match
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Max Loan</p>
              <p className="font-semibold">₹{scheme.maxLoan.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-gray-500">Interest Rate</p>
              <p className="font-semibold">{scheme.interestRate}% p.a.</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
