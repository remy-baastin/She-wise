'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark, Trash2, RefreshCw, ExternalLink, Download, TrendingUp } from 'lucide-react';
import { generateSchemePDF } from '@/utils/generateSchemePDF';

interface SavedScheme {
  schemeId: string;
  schemeName: string;
  category: string;
  description: string;
  benefits: string[];
  maxLoan?: string;
  interestRate?: string;
  processingTime?: string;
  eligibilityScore: number;
  location?: string;
  eligibleGender?: string[];
  officialWebsite?: string;
  savedAt: string;
  lastRecalculated?: string;
}

interface MySavedSchemesPanelProps {
  userId: string;
  userProfile?: any;
}

export default function MySavedSchemesPanel({ userId, userProfile }: MySavedSchemesPanelProps) {
  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculatingId, setRecalculatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchSavedSchemes();
  }, [userId]);

  const fetchSavedSchemes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/schemes/saved/${userId}`);
      const data = await response.json();
      
      if (data.status === 'success') {
        setSavedSchemes(data.schemes || []);
      }
    } catch (error) {
      console.error('Error fetching saved schemes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveScheme = async (schemeId: string) => {
    try {
      const response = await fetch(`/api/schemes/saved/${userId}/${schemeId}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        setSavedSchemes(prev => prev.filter(s => s.schemeId !== schemeId));
      }
    } catch (error) {
      console.error('Error removing scheme:', error);
    }
  };

  const handleRecalculateEligibility = async (scheme: SavedScheme) => {
    setRecalculatingId(scheme.schemeId);
    
    try {
      // In a real implementation, this would call your eligibility calculation logic
      // For now, we'll simulate a recalculation
      const newScore = Math.min(100, (scheme.eligibilityScore || 0) + Math.floor(Math.random() * 10));
      
      const response = await fetch('/api/schemes/recalculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          schemeId: scheme.schemeId,
          eligibilityScore: newScore
        })
      });
      
      if (response.ok) {
        // Update local state
        setSavedSchemes(prev =>
          prev.map(s =>
            s.schemeId === scheme.schemeId
              ? { ...s, eligibilityScore: newScore, lastRecalculated: new Date().toISOString() }
              : s
          )
        );
      }
    } catch (error) {
      console.error('Error recalculating eligibility:', error);
    } finally {
      setRecalculatingId(null);
    }
  };

  const handleDownloadPDF = (scheme: SavedScheme) => {
    generateSchemePDF(
      {
        name: scheme.schemeName,
        category: scheme.category,
        description: scheme.description,
        benefits: scheme.benefits,
        maxLoan: scheme.maxLoan,
        interestRate: scheme.interestRate,
        processingTime: scheme.processingTime,
        eligibilityScore: scheme.eligibilityScore,
        location: scheme.location ?? '',
        eligibleGender: scheme.eligibleGender ?? [],
        officialWebsite: scheme.officialWebsite
      },
      userProfile || { name: 'User' },
      scheme.eligibilityScore
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600 bg-green-50';
    if (score >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 75) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (savedSchemes.length === 0) {
    return (
      <div className="text-center py-12">
        <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Saved Schemes Yet</h3>
        <p className="text-gray-500">
          Start saving schemes that interest you to easily track them here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-purple-600" />
          My Saved Schemes
          <span className="text-sm font-normal text-gray-500">({savedSchemes.length})</span>
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {savedSchemes.map((scheme, index) => (
            <motion.div
              key={scheme.schemeId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-200 overflow-hidden"
            >
              {/* Card Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 text-white">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-lg line-clamp-2">{scheme.schemeName}</h3>
                  <button
                    onClick={() => handleRemoveScheme(scheme.schemeId)}
                    className="p-1.5 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-purple-100 text-sm mt-1">{scheme.category}</p>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-4">
                {/* Eligibility Score */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Your Eligibility</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(scheme.eligibilityScore)}`}>
                      {scheme.eligibilityScore}%
                    </span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${scheme.eligibilityScore}%` }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                      className={`h-full ${getScoreBadgeColor(scheme.eligibilityScore)}`}
                    />
                  </div>
                  
                  {scheme.lastRecalculated && (
                    <p className="text-xs text-gray-400 mt-1">
                      Updated: {new Date(scheme.lastRecalculated).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {/* Quick Info */}
                <div className="space-y-2 text-sm">
                  {scheme.maxLoan && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Max Loan:</span>
                      <span className="font-semibold text-gray-800">{scheme.maxLoan}</span>
                    </div>
                  )}
                  {scheme.interestRate && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Interest:</span>
                      <span className="font-semibold text-gray-800">{scheme.interestRate}</span>
                    </div>
                  )}
                  {scheme.processingTime && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Processing:</span>
                      <span className="font-semibold text-gray-800">{scheme.processingTime}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleRecalculateEligibility(scheme)}
                    disabled={recalculatingId === scheme.schemeId}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium 
                             text-purple-600 hover:bg-purple-50 rounded-lg transition-colors
                             disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 ${recalculatingId === scheme.schemeId ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Recalculate</span>
                  </button>
                  
                  <button
                    onClick={() => handleDownloadPDF(scheme)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium 
                             text-pink-600 hover:bg-pink-50 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                </div>

                {scheme.officialWebsite && (
                  <a
                    href={scheme.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 
                             bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg 
                             hover:from-purple-700 hover:to-pink-700 transition-all text-sm font-medium"
                  >
                    Visit Official Website
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
