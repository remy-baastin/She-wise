'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, TrendingUp, Heart } from 'lucide-react';

interface BusinessHealthScoreProps {
  profile: any;
  healthScore?: number;
}

export default function BusinessHealthScore({ profile, healthScore = 65 }: BusinessHealthScoreProps) {
  const [score, setScore] = useState(healthScore);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate score from 0 to actual score
    let current = 0;
    const interval = setInterval(() => {
      if (current < score) {
        current += 2;
        setAnimatedScore(Math.min(current, score));
      } else {
        clearInterval(interval);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [score]);

  const getHealthStatus = () => {
    if (score >= 80) return { status: 'Strong', color: 'text-green-600', bg: 'bg-green-50', icon: '💪' };
    if (score >= 60) return { status: 'Moderate', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: '⚖️' };
    return { status: 'At Risk', color: 'text-red-600', bg: 'bg-red-50', icon: '⚠️' };
  };

  const status = getHealthStatus();
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (animatedScore / 100) * circumference;

  const factors = [
    {
      title: 'Capital Available',
      value: `₹${profile.capital?.toLocaleString() || 0}`,
      impact: profile.capital > 50000 ? '+15' : profile.capital > 20000 ? '+10' : '+5',
      status: profile.capital > 20000 ? 'good' : 'decent'
    },
    {
      title: 'Risk Tolerance',
      value: profile.riskTolerance || 'Medium',
      impact: profile.riskTolerance === 'high' ? '+8' : '+5',
      status: 'good'
    },
    {
      title: 'Location Type',
      value: profile.locationType || 'Semi-urban',
      impact: profile.locationType === 'urban' ? '+10' : profile.locationType === 'semi-urban' ? '+5' : '+2',
      status: profile.locationType === 'urban' ? 'excellent' : 'good'
    },
    {
      title: 'Experience',
      value: `${profile.experience || 0} years`,
      impact: profile.experience > 5 ? '+10' : '+3',
      status: profile.experience > 2 ? 'good' : 'fair'
    }
  ];

  const recommendations = [
    {
      title: 'Build Emergency Fund',
      description: `Save at least ₹${Math.round(profile.capital * 0.2).toLocaleString()} as emergency buffer`,
      priority: 'HIGH'
    },
    {
      title: 'Start Small',
      description: 'Begin with limited offerings, test market demand, then scale up',
      priority: 'HIGH'
    },
    {
      title: 'Track Everything',
      description: 'Maintain daily income/expense records for financial health',
      priority: 'MEDIUM'
    },
    {
      title: 'Build Customer Base',
      description: 'Focus on getting first 20 satisfied customers for testimonials',
      priority: 'MEDIUM'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Main Health Score Display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`${status.bg} rounded-2xl p-8 border-2 ${status.color.replace('text-', 'border-')}`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Circular Score */}
          <div className="flex flex-col items-center">
            <div className="relative w-40 h-40">
              <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-gray-200"
                />
                {/* Progress circle */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  className={status.color}
                  style={{ transition: 'stroke-dashoffset 0.3s' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-4xl font-bold text-gray-900">{animatedScore}</div>
                <div className="text-xs text-gray-600">/100</div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <p className="text-lg font-bold text-gray-900">{status.status}</p>
              <p className="text-sm text-gray-600">{status.icon}</p>
            </div>
          </div>

          {/* Health Explanation */}
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Why This Score?</h3>
            <div className="space-y-3">
              {factors.map((factor, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-white rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                    {factor.impact}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{factor.title}</p>
                    <p className="text-sm text-gray-600">{factor.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Health Factors Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-600" />
          Health Factors
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {factors.map((factor, idx) => {
            const statusColor = factor.status === 'excellent' ? 'bg-green-100' :
                               factor.status === 'good' ? 'bg-blue-100' :
                               factor.status === 'decent' ? 'bg-yellow-100' : 'bg-red-100';
            const textColor = factor.status === 'excellent' ? 'text-green-700' :
                             factor.status === 'good' ? 'text-blue-700' :
                             factor.status === 'decent' ? 'text-yellow-700' : 'text-red-700';

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * idx }}
                className={`${statusColor} rounded-xl p-4`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className={`font-semibold ${textColor}`}>{factor.title}</h4>
                  <span className={`text-sm font-bold px-2 py-1 rounded bg-white ${textColor}`}>
                    {factor.impact}
                  </span>
                </div>
                <p className={`text-sm ${textColor}`}>{factor.value}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Heart className="w-6 h-6 text-pink-600" />
          Improve Your Health Score
        </h3>

        <div className="space-y-3">
          {recommendations.map((rec, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
              className="p-4 border-l-4 border-purple-600 bg-purple-50 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-bold text-gray-900">{rec.title}</h4>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  rec.priority === 'HIGH' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                }`}>
                  {rec.priority}
                </span>
              </div>
              <p className="text-sm text-gray-700">{rec.description}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Status Alert */}
      {score < 60 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-red-50 border-l-4 border-red-600 rounded-lg p-4 flex gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-red-900">Low Health Score</h4>
            <p className="text-sm text-red-800 mt-1">
              Your business readiness score is lower than ideal. Focus on building more capital or strengthening your skills before taking a loan.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
