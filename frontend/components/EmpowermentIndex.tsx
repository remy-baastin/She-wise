'use client';

import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Zap } from 'lucide-react';

interface EmpowermentIndexProps {
  categories?: Array<{
    name: string;
    score: number;
    description?: string;
  }>;
  isDarkMode?: boolean;
}

export default function EmpowermentIndex({
  categories = [
    { name: 'Digital Literacy', score: 70, description: 'Online tools & platforms' },
    { name: 'Business Experience', score: 85, description: 'Years in business' },
    { name: 'Capital Access', score: 75, description: 'Funding readiness' },
    { name: 'Market Demand', score: 85, description: 'Product-market fit' },
  ],
  isDarkMode = false,
}: EmpowermentIndexProps) {
  const overallScore = Math.round(
    categories.reduce((sum, cat) => sum + cat.score, 0) / categories.length
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981'; // green
    if (score >= 60) return '#f59e0b'; // amber
    if (score >= 40) return '#f97316'; // orange
    return '#ef4444'; // red
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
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
      <h3 className={`text-2xl font-bold mb-8 flex items-center gap-3 ${
        isDarkMode ? 'text-gray-100' : 'text-gray-900'
      }`}>
        <Zap size={28} className="text-primary-600" />
        Entrepreneur Empowerment Index
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Overall Score */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center justify-center py-8"
        >
          <div className="w-48 h-48">
            <CircularProgressbar
              value={overallScore}
              text={`${overallScore}%`}
              styles={buildStyles({
                rotation: 0.25,
                strokeLinecap: 'round',
                textSize: '2rem',
                pathTransitionDuration: 1.5,
                pathColor: getScoreColor(overallScore),
                textColor: getScoreColor(overallScore),
                trailColor: isDarkMode ? '#374151' : '#e5e7eb',
                backgroundColor: '#3e98c7',
              })}
            />
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-center"
          >
            <p className={`text-lg font-semibold ${
              getScoreColor(overallScore) === '#10b981' ? 'text-green-600' :
              getScoreColor(overallScore) === '#f59e0b' ? 'text-amber-600' :
              getScoreColor(overallScore) === '#f97316' ? 'text-orange-600' :
              'text-red-600'
            }`}>
              {getScoreLabel(overallScore)} Readiness
            </p>
            <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              You're in the top tier of entrepreneurs ready to scale
            </p>
          </motion.div>
        </motion.div>

        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <h4 className={`font-semibold text-lg mb-6 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
            Dimension Breakdown
          </h4>

          {categories.map((category, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-gray-100'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h5 className={`font-semibold text-sm ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                    {category.name}
                  </h5>
                  {category.description && (
                    <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {category.description}
                    </p>
                  )}
                </div>
                <span className={`font-bold text-lg ${
                  category.score >= 80 ? 'text-green-600' :
                  category.score >= 60 ? 'text-amber-600' :
                  category.score >= 40 ? 'text-orange-600' :
                  'text-red-600'
                }`}>
                  {category.score}%
                </span>
              </div>
              <div className={`w-full h-2 rounded-full overflow-hidden ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'}`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${category.score}%` }}
                  transition={{ delay: 0.4 + idx * 0.1, duration: 0.8 }}
                  className={`h-full rounded-full ${
                    category.score >= 80 ? 'bg-green-500' :
                    category.score >= 60 ? 'bg-amber-500' :
                    category.score >= 40 ? 'bg-orange-500' :
                    'bg-red-500'
                  }`}
                />
              </div>
            </motion.div>
          ))}

          {/* Action Items */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className={`mt-6 p-4 rounded-xl ${
              isDarkMode ? 'bg-primary-900/20 border border-primary-700' : 'bg-primary-50 border border-primary-200'
            }`}
          >
            <p className={`text-sm font-semibold ${isDarkMode ? 'text-primary-300' : 'text-primary-700'}`}>
              💡 Next Steps
            </p>
            <ul className={`text-xs mt-2 space-y-1 list-disc list-inside ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              <li>Strengthen capital planning with detailed financial projections</li>
              <li>Document your unique value proposition</li>
              <li>Build strategic partnerships in your niche</li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
