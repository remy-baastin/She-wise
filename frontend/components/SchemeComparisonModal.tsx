'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

interface SchemeData {
  _id?: string;
  name: string;
  category: string;
  description: string;
  benefits: string[];
  maxLoan?: string;
  interestRate?: string;
  processingTime?: string;
  eligibilityScore?: number;
  location?: string;
  eligibleGender?: string[];
}

interface SchemeComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme1: SchemeData | null;
  scheme2: SchemeData | null;
}

export default function SchemeComparisonModal({
  isOpen,
  onClose,
  scheme1,
  scheme2
}: SchemeComparisonModalProps) {
  if (!scheme1 || !scheme2) return null;

  // Helper function to determine which value is better
  const getBetterValue = (key: string, val1: any, val2: any): 'left' | 'right' | 'equal' => {
    if (key === 'eligibilityScore') {
      const score1 = Number(val1) || 0;
      const score2 = Number(val2) || 0;
      if (score1 > score2) return 'left';
      if (score2 > score1) return 'right';
      return 'equal';
    }
    
    if (key === 'maxLoan') {
      // Extract numbers from loan strings (e.g., "₹10 lakh" -> 1000000)
      const extractAmount = (str: string): number => {
        if (!str) return 0;
        const lowerStr = str.toLowerCase();
        const num = parseFloat(lowerStr.replace(/[^0-9.]/g, '')) || 0;
        if (lowerStr.includes('crore')) return num * 10000000;
        if (lowerStr.includes('lakh')) return num * 100000;
        return num;
      };
      
      const amount1 = extractAmount(val1);
      const amount2 = extractAmount(val2);
      if (amount1 > amount2) return 'left';
      if (amount2 > amount1) return 'right';
      return 'equal';
    }
    
    if (key === 'interestRate') {
      const rate1 = parseFloat(val1) || 999;
      const rate2 = parseFloat(val2) || 999;
      // Lower interest rate is better
      if (rate1 < rate2) return 'left';
      if (rate2 < rate1) return 'right';
      return 'equal';
    }
    
    if (key === 'processingTime') {
      // Extract days from processing time
      const extractDays = (str: string): number => {
        if (!str) return 999;
        const match = str.match(/(\d+)/);
        return match ? parseInt(match[1]) : 999;
      };
      
      const days1 = extractDays(val1);
      const days2 = extractDays(val2);
      // Fewer days is better
      if (days1 < days2) return 'left';
      if (days2 < days1) return 'right';
      return 'equal';
    }
    
    return 'equal';
  };

  const comparisonRows = [
    {
      label: 'Scheme Name',
      key: 'name',
      value1: scheme1.name,
      value2: scheme2.name,
      comparable: false
    },
    {
      label: 'Category',
      key: 'category',
      value1: scheme1.category,
      value2: scheme2.category,
      comparable: false
    },
    {
      label: 'Your Eligibility Score',
      key: 'eligibilityScore',
      value1: `${scheme1.eligibilityScore || 0}%`,
      value2: `${scheme2.eligibilityScore || 0}%`,
      comparable: true
    },
    {
      label: 'Maximum Loan Amount',
      key: 'maxLoan',
      value1: scheme1.maxLoan || 'Not specified',
      value2: scheme2.maxLoan || 'Not specified',
      comparable: true
    },
    {
      label: 'Interest Rate',
      key: 'interestRate',
      value1: scheme1.interestRate || 'Not specified',
      value2: scheme2.interestRate || 'Not specified',
      comparable: true
    },
    {
      label: 'Processing Time',
      key: 'processingTime',
      value1: scheme1.processingTime || 'Not specified',
      value2: scheme2.processingTime || 'Not specified',
      comparable: true
    },
    {
      label: 'Location',
      key: 'location',
      value1: scheme1.location || 'All India',
      value2: scheme2.location || 'All India',
      comparable: false
    },
    {
      label: 'Eligible Gender',
      key: 'eligibleGender',
      value1: scheme1.eligibleGender?.join(', ') || 'All',
      value2: scheme2.eligibleGender?.join(', ') || 'All',
      comparable: false
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 
                       md:w-full md:max-w-5xl md:max-h-[90vh] bg-white rounded-2xl shadow-2xl z-50 
                       overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Scheme Comparison</h2>
                  <p className="text-purple-100 mt-1">
                    Compare features side-by-side to make the best decision
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="p-4 text-left font-semibold text-gray-700 w-1/3">
                        Feature
                      </th>
                      <th className="p-4 text-center font-semibold text-purple-600 w-1/3">
                        {scheme1.name}
                      </th>
                      <th className="p-4 text-center font-semibold text-pink-600 w-1/3">
                        {scheme2.name}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row, index) => {
                      const betterValue = row.comparable 
                        ? getBetterValue(row.key, row.value1, row.value2)
                        : 'equal';

                      return (
                        <tr
                          key={row.key}
                          className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                          }`}
                        >
                          <td className="p-4 font-medium text-gray-700">
                            {row.label}
                          </td>
                          <td
                            className={`p-4 text-center ${
                              betterValue === 'left'
                                ? 'bg-green-50 font-semibold text-green-700'
                                : ''
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2">
                              {betterValue === 'left' && (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              )}
                              <span>{row.value1}</span>
                            </div>
                          </td>
                          <td
                            className={`p-4 text-center ${
                              betterValue === 'right'
                                ? 'bg-green-50 font-semibold text-green-700'
                                : ''
                            }`}
                          >
                            <div className="flex items-center justify-center gap-2">
                              {betterValue === 'right' && (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              )}
                              <span>{row.value2}</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {/* Benefits Comparison */}
                    <tr className="border-b border-gray-100">
                      <td className="p-4 font-medium text-gray-700 align-top">
                        Key Benefits
                      </td>
                      <td className="p-4 align-top">
                        <ul className="space-y-2 text-sm text-left">
                          {scheme1.benefits?.slice(0, 5).map((benefit, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600">{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="p-4 align-top">
                        <ul className="space-y-2 text-sm text-left">
                          {scheme2.benefits?.slice(0, 5).map((benefit, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle className="w-4 h-4 text-pink-500 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-600">{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Recommendation */}
              <div className="mt-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-blue-900">Our Recommendation</h3>
                    <p className="text-blue-700 mt-1 text-sm">
                      {(scheme1.eligibilityScore || 0) > (scheme2.eligibilityScore || 0)
                        ? `${scheme1.name} appears to be a better match based on your eligibility score. However, review all features carefully before applying.`
                        : (scheme2.eligibilityScore || 0) > (scheme1.eligibilityScore || 0)
                        ? `${scheme2.name} appears to be a better match based on your eligibility score. However, review all features carefully before applying.`
                        : 'Both schemes have similar eligibility scores. Consider factors like loan amount, processing time, and benefits to make your decision.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-6 bg-gray-50">
              <div className="flex flex-col sm:flex-row gap-3 justify-end">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg 
                           hover:bg-gray-100 transition-colors font-medium"
                >
                  Close Comparison
                </button>
                <button
                  onClick={() => {
                    // You can add logic to navigate to scheme details
                    onClose();
                  }}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white 
                           rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all 
                           font-medium flex items-center gap-2"
                >
                  View Full Details
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
