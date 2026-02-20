'use client';

import { motion } from 'framer-motion';
import { Award, Copy, Share2, ExternalLink } from 'lucide-react';

interface FundingEligibilityCardProps {
  eligibilityScore?: number;
  schemes?: Array<{
    name: string;
    rate: string;
    amount: string;
    score: number;
    status: 'eligible' | 'pending' | 'ineligible';
  }>;
  isDarkMode?: boolean;
}

export default function FundingEligibilityCard({
  eligibilityScore = 85,
  schemes = [
    { name: 'Mudra Yojana', rate: '8-12%', amount: '₹50K - ₹10L', score: 95, status: 'eligible' },
    { name: 'Startup India', rate: 'Tax Benefits', amount: 'Flexible', score: 85, status: 'eligible' },
    { name: 'PMEGP', rate: '6% GST', amount: '₹5L - ₹25L', score: 80, status: 'pending' },
    { name: 'ODOP Scheme', rate: '2% PA', amount: '₹50K - ₹2L', score: 75, status: 'eligible' },
  ],
  isDarkMode = false,
}: FundingEligibilityCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'eligible':
        return { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-300', badge: 'bg-green-200 dark:bg-green-800' };
      case 'pending':
        return { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-700 dark:text-blue-300', badge: 'bg-blue-200 dark:bg-blue-800' };
      default:
        return { bg: 'bg-gray-50 dark:bg-gray-700', text: 'text-gray-700 dark:text-gray-300', badge: 'bg-gray-200 dark:bg-gray-700' };
    }
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
  };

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
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h3 className={`text-2xl font-bold flex items-center gap-3 ${
          isDarkMode ? 'text-gray-100' : 'text-gray-900'
        }`}>
          <Award size={28} className="text-secondary-500" />
          Funding Eligibility
        </h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 ${
            isDarkMode
              ? 'bg-gray-700 text-gray-100 hover:bg-gray-600'
              : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
          }`}
        >
          <Share2 size={16} />
          Share
        </motion.button>
      </div>

      {/* Overall Eligibility Score */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className={`p-6 rounded-xl mb-8 ${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-secondary-50 to-accent-50'} border ${isDarkMode ? 'border-gray-600' : 'border-secondary-200'}`}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Your Overall Eligibility Score
            </p>
            <div className="flex items-baseline gap-3">
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold text-secondary-600"
              >
                {eligibilityScore}%
              </motion.span>
              <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Based on 12 eligibility criteria
              </span>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className={`text-6xl ${eligibilityScore >= 80 ? 'text-green-500' : eligibilityScore >= 60 ? 'text-amber-500' : 'text-orange-500'}`}
          >
            ✓
          </motion.div>
        </div>
      </motion.div>

      {/* Matched Schemes */}
      <h4 className={`font-semibold text-lg mb-4 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
        Matched Schemes ({schemes.filter(s => s.status !== 'ineligible').length} of {schemes.length})
      </h4>

      <div className="space-y-3 mb-8">
        {schemes.map((scheme, idx) => {
          const colors = getStatusColor(scheme.status);
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
              whileHover={{ x: 4 }}
              className={`p-5 rounded-xl border transition-all cursor-pointer ${
                isDarkMode
                  ? 'bg-gray-700 border-gray-600 hover:bg-gray-650'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h5 className={`font-bold text-base ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                      {scheme.name}
                    </h5>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${colors.badge}`}>
                      {scheme.status === 'eligible' ? '✓ Eligible' :
                       scheme.status === 'pending' ? '⏳ Pending' :
                       '✕ Not Eligible'}
                    </span>
                  </div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Interest Rate: <span className="font-semibold">{scheme.rate}</span> • Loan Amount: <span className="font-semibold">{scheme.amount}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className={`text-2xl font-bold ${colors.text}`}>
                    {scheme.score}%
                  </div>
                  <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Match Score
                  </span>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-2 pt-3 border-t" style={{ borderColor: isDarkMode ? '#4B5563' : '#e5e7eb' }}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex-1 px-3 py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-colors ${
                    scheme.status === 'eligible'
                      ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 hover:bg-green-200'
                      : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  }`}
                  disabled={scheme.status !== 'eligible'}
                >
                  Apply Now
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCopyCode(scheme.name)}
                  className={`px-3 py-2 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors ${
                    isDarkMode
                      ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  title="Copy scheme code"
                >
                  <Copy size={14} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-3 py-2 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors ${
                    isDarkMode
                      ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                  title="Learn more"
                >
                  <ExternalLink size={14} />
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Info Box */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className={`p-4 rounded-xl border-l-4 border-blue-500 ${isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50'}`}
      >
        <p className={`text-sm font-medium ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
          💡 Pro Tip: Apply to multiple schemes simultaneously to increase chances of approval. Government schemes have varying eligibility criteria.
        </p>
      </motion.div>
    </motion.div>
  );
}
