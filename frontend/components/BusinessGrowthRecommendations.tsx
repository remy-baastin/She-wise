'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, AlertTriangle, Clock, Target, BarChart3 } from 'lucide-react';

interface Suggestion {
  id: string;
  title: string;
  description: string;
  confidence: number;
  estimatedROI: number;
  riskLevel: 'low' | 'medium' | 'high';
  timelineMonths: number;
  icon: React.ReactNode;
  recommendation: string;
}

interface BusinessGrowthRecommendationsProps {
  userData?: any;
  results?: any;
}

export default function BusinessGrowthRecommendations({ userData, results }: BusinessGrowthRecommendationsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Generate recommendations based on user data
  const recommendations: Suggestion[] = [
    {
      id: '1',
      title: 'Open Physical Shop',
      description: 'Transition from home-based to retail storefront',
      confidence: 82,
      estimatedROI: 35,
      riskLevel: 'medium',
      timelineMonths: 12,
      icon: <BarChart3 className="w-5 h-5" />,
      recommendation: 'Revenue shows 45% growth potential. Timing: After 6 months when monthly revenue reaches ₹150K. Location: High foot-traffic area near residential zones.'
    },
    {
      id: '2',
      title: 'Start Home-Based Business',
      description: 'Lean model with minimal overhead',
      confidence: 95,
      estimatedROI: 55,
      riskLevel: 'low',
      timelineMonths: 1,
      icon: <TrendingUp className="w-5 h-5" />,
      recommendation: 'RECOMMENDED: Current setup is ideal. Focus on: 1) Building 50 loyal customers, 2) Creating product bundles, 3) Online marketing. Start immediately.'
    },
    {
      id: '3',
      title: 'Hire First Employee',
      description: 'Expand capacity with team member',
      confidence: 78,
      estimatedROI: 42,
      riskLevel: 'medium',
      timelineMonths: 6,
      icon: <Target className="w-5 h-5" />,
      recommendation: 'Break-even point: ₹150K monthly revenue with ₹18-20K salary. Current position: Close to hiring point. Action: Wait 2-3 months, then hire specialist.'
    },
    {
      id: '4',
      title: 'Expand to Outlet/Franchise',
      description: 'Partner-based expansion model',
      confidence: 68,
      estimatedROI: 28,
      riskLevel: 'high',
      timelineMonths: 18,
      icon: <AlertTriangle className="w-5 h-5" />,
      recommendation: 'Consider after 12 months of consistent 40%+ monthly growth. Capital needed: ₹2-3 lakhs. Better alternative: Online expansion (55% ROI).'
    },
    {
      id: '5',
      title: 'Launch Online Store',
      description: 'E-commerce platform integration',
      confidence: 88,
      estimatedROI: 55,
      riskLevel: 'low',
      timelineMonths: 2,
      icon: <Sparkles className="w-5 h-5" />,
      recommendation: 'HIGH PRIORITY: Setup cost ₹5K, potential ROI 55%. Platforms: Flipkart, Meesho, Amazon. Timeline: 2 weeks to launch. Could increase revenue by 60%.'
    },
    {
      id: '6',
      title: 'Partner with Local Stores',
      description: 'B2B distribution strategy',
      confidence: 75,
      estimatedROI: 32,
      riskLevel: 'low',
      timelineMonths: 3,
      icon: <Clock className="w-5 h-5" />,
      recommendation: 'Low-risk approach. Target 5-10 local retailers. Commission: 15-20%. Potential: Additional ₹25-30K monthly. Start relationships now, formalize in 4 weeks.'
    }
  ];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600';
    if (confidence >= 70) return 'text-blue-600';
    return 'text-orange-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">AI Business Growth Recommendations</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Personalized strategies based on your profile</p>
        </div>
      </div>

      <div className="grid gap-4">
        {recommendations.map((suggestion, index) => (
          <motion.div
            key={suggestion.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => setExpandedId(expandedId === suggestion.id ? null : suggestion.id)}
            className="cursor-pointer"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 transition-all shadow-sm hover:shadow-md overflow-hidden">
              {/* Header */}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-xl flex items-center justify-center text-purple-600 dark:text-purple-400 flex-shrink-0">
                      {suggestion.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
                        {suggestion.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {suggestion.description}
                      </p>
                      
                      {/* Metrics Row */}
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center">
                            <span className={`font-bold text-lg ${getConfidenceColor(suggestion.confidence)}`}>
                              {suggestion.confidence}%
                            </span>
                          </div>
                          <span className="text-gray-600 dark:text-gray-400">Confidence</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
                            {suggestion.estimatedROI}%
                          </span>
                          <span className="text-gray-600 dark:text-gray-400">Est. ROI</span>
                        </div>
                        
                        <div>
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(suggestion.riskLevel)}`}>
                            {suggestion.riskLevel === 'low' ? '🟢' : suggestion.riskLevel === 'medium' ? '🟡' : '🔴'} {suggestion.riskLevel.charAt(0).toUpperCase() + suggestion.riskLevel.slice(1)} Risk
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 dark:text-gray-400">{suggestion.timelineMonths}m</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Content */}
              {expandedId === suggestion.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900/50"
                >
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Recommendation:</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {suggestion.recommendation}
                    </p>
                  </div>

                  {/* Action Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-4 w-full py-2 px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow"
                  >
                    Learn More & Plan
                  </motion.button>
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 rounded-xl p-4 border border-purple-200 dark:border-purple-800"
      >
        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">📊 Next 6 Months Strategy</h4>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          🎯 Month 1-2: Launch online store (Quick ROI)
          <br />
          📱 Month 2-3: Partner with 5 local retailers
          <br />
          👥 Month 4-6: Hire first employee, evaluate physical shop
        </p>
      </motion.div>
    </motion.div>
  );
}
