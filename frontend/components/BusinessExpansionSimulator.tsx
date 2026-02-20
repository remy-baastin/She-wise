'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Building2, Home, Users, TrendingUp, DollarSign, AlertCircle } from 'lucide-react';

interface ExpansionScenario {
  name: string;
  icon: React.ReactNode;
  initialCost: number;
  monthlyFixed: number;
  projectedROI: number;
  breakEvenMonths: number;
  riskLevel: 'low' | 'medium' | 'high';
  description: string;
  pros: string[];
  cons: string[];
}

interface SimulationData {
  month: number;
  'Home-Based': number;
  'Small Shop': number;
  'Online': number;
  'Employee': number;
}

export default function BusinessExpansionSimulator() {
  const [selectedScenario, setSelectedScenario] = useState<string>('home-based');

  const scenarios: { [key: string]: ExpansionScenario } = {
    'home-based': {
      name: 'Home-Based Business',
      icon: <Home className="w-6 h-6" />,
      initialCost: 15000,
      monthlyFixed: 3000,
      projectedROI: 55,
      breakEvenMonths: 2,
      riskLevel: 'low',
      description: 'Traditional home-based operating model with minimal overhead',
      pros: [
        'Lowest startup cost (₹15K)',
        'Highest profit margin (55%)',
        'Flexible working hours',
        'Quick break-even (2 months)',
        'Low operational risk'
      ],
      cons: [
        'Limited production capacity',
        'Lower brand perception',
        'Space constraints',
        'Difficulty hiring employees'
      ]
    },
    'online': {
      name: 'Online Store',
      icon: <TrendingUp className="w-6 h-6" />,
      initialCost: 8000,
      monthlyFixed: 2000,
      projectedROI: 55,
      breakEvenMonths: 2,
      riskLevel: 'low',
      description: 'E-commerce platform integration (Flipkart, Amazon, Meesho)',
      pros: [
        'Very low setup cost (₹8K)',
        'Huge potential reach',
        'Passive income possible',
        '55% projected ROI',
        'Scalable without overhead'
      ],
      cons: [
        'Higher competition',
        'Shipping logistics',
        'Payment gateway fees',
        'Takes time to build traffic'
      ]
    },
    'employee': {
      name: 'Hire Employees',
      icon: <Users className="w-6 h-6" />,
      initialCost: 25000,
      monthlyFixed: 20000,
      projectedROI: 42,
      breakEvenMonths: 4,
      riskLevel: 'medium',
      description: 'Team-based expansion with employee support',
      pros: [
        'Increased production capacity',
        'Can scale faster',
        'Delegate operations',
        'Better work-life balance'
      ],
      cons: [
        'High monthly cost (₹20K salary)',
        'Need ₹150K+ monthly revenue',
        'HR management', 'Need 4 months to break-even'
      ]
    },
    'shop': {
      name: 'Physical Shop',
      icon: <Building2 className="w-6 h-6" />,
      initialCost: 150000,
      monthlyFixed: 18000,
      projectedROI: 35,
      breakEvenMonths: 8,
      riskLevel: 'high',
      description: 'Retail storefront in good location',
      pros: [
        'Better brand visibility',
        'Higher perceived value',
        'Direct customer interaction',
        'Higher daily turnover potential'
      ],
      cons: [
        'Very high setup cost (₹1.5L)',
        'Lowest ROI (35%)',
        'Requires loan',
        'Longest payback period (8 months)',
        'Business risk higher'
      ]
    }
  };

  const simulationData: SimulationData[] = [
    { month: 0, 'Home-Based': 15000, 'Small Shop': 150000, 'Online': 8000, 'Employee': 25000 },
    { month: 1, 'Home-Based': 45000, 'Small Shop': 180000, 'Online': 15000, 'Employee': 45000 },
    { month: 2, 'Home-Based': 62000, 'Small Shop': 215000, 'Online': 38000, 'Employee': 65000 },
    { month: 3, 'Home-Based': 78000, 'Small Shop': 255000, 'Online': 72000, 'Employee': 82000 },
    { month: 4, 'Home-Based': 95000, 'Small Shop': 300000, 'Online': 115000, 'Employee': 105000 },
    { month: 5, 'Home-Based': 112000, 'Small Shop': 352000, 'Online': 168000, 'Employee': 128000 },
    { month: 6, 'Home-Based': 130000, 'Small Shop': 410000, 'Online': 230000, 'Employee': 152000 }
  ];

  const profitData: SimulationData[] = [
    { month: 1, 'Home-Based': 30000, 'Small Shop': -20000, 'Online': 13000, 'Employee': 5000 },
    { month: 2, 'Home-Based': 47000, 'Small Shop': -5000, 'Online': 34000, 'Employee': 15000 },
    { month: 3, 'Home-Based': 63000, 'Small Shop': 18000, 'Online': 68000, 'Employee': 25000 },
    { month: 4, 'Home-Based': 80000, 'Small Shop': 48000, 'Online': 105000, 'Employee': 40000 },
    { month: 5, 'Home-Based': 97000, 'Small Shop': 85000, 'Online': 158000, 'Employee': 60000 },
    { month: 6, 'Home-Based': 115000, 'Small Shop': 130000, 'Online': 215000, 'Employee': 87000 }
  ];

  const current = scenarios[selectedScenario];

  const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-500 rounded-xl flex items-center justify-center">
          <BarChart className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Business Expansion Simulator</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Compare different growth models</p>
        </div>
      </div>

      {/* Scenario Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(scenarios).map(([key, scenario]) => (
          <motion.button
            key={key}
            onClick={() => setSelectedScenario(key)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-4 rounded-xl border-2 transition-all text-left ${
              selectedScenario === key
                ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-purple-300'
            }`}
          >
            <div className="flex items-start gap-3 mb-2">
              <div className={`p-2 rounded-lg ${selectedScenario === key ? 'bg-purple-200 dark:bg-purple-800' : 'bg-gray-100 dark:bg-gray-800'}`}>
                {scenario.icon}
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{scenario.name}</h3>
            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
              <p>💰 ₹{scenario.initialCost.toLocaleString()} startup</p>
              <p>📈 {scenario.projectedROI}% ROI</p>
              <p>⏱️ {scenario.breakEvenMonths}mo break-even</p>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Details Panel */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{current.name}</h3>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{current.description}</p>

          {/* Key Metrics */}
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Initial Cost</span>
              <span className="font-bold text-lg text-gray-900 dark:text-white">₹{current.initialCost.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Monthly Fixed</span>
              <span className="font-bold text-lg text-gray-900 dark:text-white">₹{current.monthlyFixed.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Break-even</span>
              <span className="font-bold text-lg text-gray-900 dark:text-white">{current.breakEvenMonths} months</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Projected ROI</span>
              <span className="font-bold text-lg text-blue-600 dark:text-blue-400">{current.projectedROI}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 dark:text-gray-400">Risk Level</span>
              <span className={`font-bold text-lg ${
                current.riskLevel === 'low' ? 'text-green-600' :
                current.riskLevel === 'medium' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {current.riskLevel === 'low' ? '🟢' : current.riskLevel === 'medium' ? '🟡' : '🔴'} {current.riskLevel.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Pros & Cons */}
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-green-600 dark:text-green-400 mb-2 text-sm">✓ Advantages</h4>
              <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                {current.pros.map((pro, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-green-600">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-400 mb-2 text-sm">✕ Challenges</h4>
              <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                {current.cons.map((con, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-red-600">✕</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Charts Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Projection */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">6-Month Revenue Projection</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={simulationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#e5e7eb' }}
                />
                <Legend wrapperStyle={{ color: '#9ca3af' }} />
                <Line type="monotone" dataKey="Home-Based" stroke="#8B5CF6" strokeWidth={2} />
                <Line type="monotone" dataKey="Online" stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey="Employee" stroke="#3B82F6" strokeWidth={2} />
                <Line type="monotone" dataKey="Small Shop" stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Profit Comparison */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Net Profit Growth</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={profitData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                  labelStyle={{ color: '#e5e7eb' }}
                />
                <Legend wrapperStyle={{ color: '#9ca3af' }} />
                <Bar dataKey="Home-Based" fill="#8B5CF6" />
                <Bar dataKey="Online" fill="#10B981" />
                <Bar dataKey="Employee" fill="#3B82F6" />
                <Bar dataKey="Small Shop" fill="#F59E0B" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendation Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4"
      >
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Recommended Strategy</h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Start with <strong>Home-Based Model</strong> (proven, low-risk) while launching <strong>Online Store</strong> (quick ROI). 
              After 6 months with ₹150K+ monthly revenue, consider hiring your first employee.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
