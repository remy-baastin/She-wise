'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, TrendingDown, AlertCircle } from 'lucide-react';

interface RiskGaugeProps {
  riskScore?: number;
  isDarkMode?: boolean;
}

export default function RiskGauge({ 
  riskScore = 32,
  isDarkMode = false 
}: RiskGaugeProps) {
  // Risk levels
  const getRiskLevel = (score: number) => {
    if (score < 30) return { level: 'Low Risk', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' };
    if (score < 60) return { level: 'Moderate Risk', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' };
    return { level: 'High Risk', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900/30' };
  };

  const riskData = getRiskLevel(riskScore);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (riskScore / 100) * circumference;

  const riskFactors = [
    { label: 'Capital Required', value: 35, color: 'text-yellow-600' },
    { label: 'Market Volatility', value: 28, color: 'text-orange-600' },
    { label: 'Competition', value: 32, color: 'text-red-600' },
    { label: 'Operational Risk', value: 25, color: 'text-amber-600' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-8 rounded-2xl shadow-md-soft border ${
        isDarkMode
          ? 'bg-gray-800 border-gray-700'
          : 'bg-white border-gray-100'
      }`}
    >
      <h3 className={`text-2xl font-bold mb-8 flex items-center gap-2 ${
        isDarkMode ? 'text-gray-100' : 'text-gray-900'
      }`}>
        <AlertTriangle size={24} className={riskData.color} />
        Failure Risk Assessment
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Gauge Chart */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center justify-center"
        >
          <div className="relative w-48 h-48 mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              {/* Background circle */}
              <circle
                cx="60"
                cy="60"
                r="45"
                stroke={isDarkMode ? '#374151' : '#e5e7eb'}
                strokeWidth="8"
                fill="none"
              />
              {/* Progress circle */}
              <motion.circle
                cx="60"
                cy="60"
                r="45"
                stroke={riskScore < 30 ? '#10b981' : riskScore < 60 ? '#f59e0b' : '#ef4444'}
                strokeWidth="8"
                fill="none"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1, ease: 'easeInOut' }}
                strokeDasharray={circumference}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
                className={`${riskData.color} font-bold text-4xl`}
              >
                {riskScore}%
              </motion.div>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Risk Level
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className={`text-center p-4 rounded-xl w-full ${riskData.bgColor}`}
          >
            <p className={`font-semibold text-lg ${riskData.color}`}>
              {riskData.level}
            </p>
            <p className={`text-xs mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {riskScore < 30 ? 'Your business is relatively well-positioned.' : 
               riskScore < 60 ? 'Consider gathering more capital and market research.' :
               'Higher risk detected. Consider additional planning and resources.'}
            </p>
          </motion.div>
        </motion.div>

        {/* Risk Factors */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h4 className={`font-semibold mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
            Risk Breakdown
          </h4>
          {riskFactors.map((factor, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
            >
              <div className="flex justify-between items-center mb-2">
                <label className={`font-medium text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  {factor.label}
                </label>
                <span className={`font-bold ${factor.color}`}>{factor.value}%</span>
              </div>
              <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'}`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${factor.value}%` }}
                  transition={{ delay: 0.4 + idx * 0.1, duration: 0.8 }}
                  className={`h-full rounded-full ${
                    factor.color === 'text-green-600' ? 'bg-green-500' :
                    factor.color === 'text-yellow-600' ? 'bg-yellow-500' :
                    factor.color === 'text-orange-600' ? 'bg-orange-500' :
                    'bg-amber-500'
                  }`}
                />
              </div>
            </motion.div>
          ))}

          {/* Recommendation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className={`p-4 rounded-lg border-l-4 ${
              riskScore < 30
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : riskScore < 60
                ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}
          >
            <p className={`text-sm font-medium flex items-start gap-2 ${
              riskScore < 30
                ? isDarkMode ? 'text-green-300' : 'text-green-700'
                : riskScore < 60
                ? isDarkMode ? 'text-yellow-300' : 'text-yellow-700'
                : isDarkMode ? 'text-red-300' : 'text-red-700'
            }`}>
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              {riskScore < 30 ? 'Great position! Focus on growth initiatives.' : 
               riskScore < 60 ? 'Document processes and build contingency plans.' :
               'Seek mentorship and build a stronger support network.'}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
