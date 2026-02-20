'use client';

/**
 * Skill Intelligence Component
 * Displays market demand analysis and skill viability
 */

import React, { useState } from 'react';

interface SkillAnalysisData {
  demandScore: number;
  competitionDensity: number;
  saturation: string;
  profitProbability: number;
  nicheSuggestions: string[];
}

export function SkillIntelligencePanel({ data }: { data: SkillAnalysisData }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6">📍 Skill Market Intelligence</h2>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 dark:bg-gray-700 p-4 rounded">
          <p className="text-gray-600 text-sm">Demand Score</p>
          <p className="text-3xl font-bold text-blue-600">{data.demandScore}</p>
          <div className="mt-2 bg-gray-200 h-2 rounded">
            <div
              className="bg-blue-600 h-2 rounded transition-all"
              style={{ width: `${data.demandScore}%` }}
            />
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-gray-700 p-4 rounded">
          <p className="text-gray-600 text-sm">Competition</p>
          <p className="text-3xl font-bold text-purple-600">{data.competitionDensity}</p>
          <div className="mt-2 bg-gray-200 h-2 rounded">
            <div
              className="bg-purple-600 h-2 rounded transition-all"
              style={{ width: `${data.competitionDensity}%` }}
            />
          </div>
        </div>

        <div className="bg-green-50 dark:bg-gray-700 p-4 rounded">
          <p className="text-gray-600 text-sm">Profit Probability</p>
          <p className="text-3xl font-bold text-green-600">{data.profitProbability}%</p>
          <div className="mt-2 bg-gray-200 h-2 rounded">
            <div
              className="bg-green-600 h-2 rounded transition-all"
              style={{ width: `${data.profitProbability}%` }}
            />
          </div>
        </div>

        <div className="bg-yellow-50 dark:bg-gray-700 p-4 rounded">
          <p className="text-gray-600 text-sm">Market Saturation</p>
          <p className="text-lg font-bold text-yellow-600">{data.saturation}</p>
        </div>
      </div>

      {/* Niche Suggestions */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 p-6 rounded-lg">
        <h3 className="font-semibold text-lg mb-4">🎯 Recommended Niches</h3>
        <div className="space-y-3">
          {data.nicheSuggestions.map((niche, idx) => (
            <div key={idx} className="flex items-center bg-white dark:bg-gray-800 p-3 rounded">
              <span className="text-2xl mr-3">✨</span>
              <span className="font-medium">{niche}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Risk Dashboard Component
 * Visualizes risk factors and mitigation strategies
 */

interface RiskData {
  failureRisk: number;
  riskLevel: string;
  riskFactors: Record<string, number>;
  saferAlternatives: string[];
}

export function RiskDashboard({ data }: { data: RiskData }) {
  const getRiskColor = (level: string) => {
    if (level === 'Low') return 'text-green-600 bg-green-50';
    if (level === 'Medium') return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6">⚠️ Risk Analysis</h2>

      {/* Risk Level Indicator */}
      <div className={`${getRiskColor(data.riskLevel)} p-6 rounded-lg mb-8 text-center`}>
        <p className="text-gray-600 mb-2">Failure Risk Level</p>
        <p className="text-5xl font-bold mb-2">{data.failureRisk}%</p>
        <p className="text-2xl font-semibold">{data.riskLevel} Risk</p>
      </div>

      {/* Risk Factors */}
      <div className="mb-8">
        <h3 className="font-semibold text-lg mb-4">Risk Factor Breakdown</h3>
        <div className="space-y-3">
          {Object.entries(data.riskFactors).map(([factor, value]) => (
            <div key={factor}>
              <div className="flex justify-between mb-1">
                <span className="font-medium capitalize">{factor.replace(/_/g, ' ')}</span>
                <span className="font-semibold">{value.toFixed(1)}%</span>
              </div>
              <div className="bg-gray-200 dark:bg-gray-700 h-2 rounded">
                <div
                  className="bg-red-500 h-2 rounded transition-all"
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Safer Alternatives */}
      <div className="bg-blue-50 dark:bg-gray-700 p-6 rounded-lg">
        <h3 className="font-semibold text-lg mb-4">💡 Safer Business Strategies</h3>
        <ul className="space-y-3">
          {data.saferAlternatives.map((alt, idx) => (
            <li key={idx} className="flex items-start">
              <span className="text-xl mr-3">→</span>
              <span>{alt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Funding Eligibility Component
 * Shows government schemes eligibility and loan details
 */

interface FundingScheme {
  schemeId: string;
  schemeName: string;
  eligibilityScore: number;
  details: {
    minCapital: number;
    maxCapital: number;
    interestRate: number;
    durationMonths: number;
    prioritySectors: string[];
  };
}

export function FundingEligibilityPanel({ schemes }: { schemes: FundingScheme[] }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6">🏦 Government Funding Schemes</h2>

      <div className="space-y-4">
        {schemes
          .sort((a, b) => b.eligibilityScore - a.eligibilityScore)
          .map((scheme) => (
            <div
              key={scheme.schemeId}
              className="border-l-4 border-green-500 bg-gray-50 dark:bg-gray-700 p-6 rounded"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold">{scheme.schemeName}</h3>
                  <p className="text-sm text-gray-600">ID: {scheme.schemeId}</p>
                </div>
                <div className="bg-green-500 text-white px-4 py-2 rounded text-center">
                  <p className="text-sm">Eligibility</p>
                  <p className="text-2xl font-bold">{scheme.eligibilityScore}%</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-gray-600 text-sm">Min Loan</p>
                  <p className="font-semibold">₹{scheme.details.minCapital.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Max Loan</p>
                  <p className="font-semibold">₹{scheme.details.maxCapital.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Interest Rate</p>
                  <p className="font-semibold">{scheme.details.interestRate}% p.a.</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Duration</p>
                  <p className="font-semibold">{scheme.details.durationMonths} months</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-2">Priority Sectors:</p>
                <div className="flex flex-wrap gap-2">
                  {scheme.details.prioritySectors.map((sector) => (
                    <span key={sector} className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded">
                      {sector}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
      </div>

      {schemes.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>💭 No schemes match your current eligibility criteria</p>
          <p className="text-sm mt-2">Build your business foundation to become eligible for more schemes</p>
        </div>
      )}
    </div>
  );
}

/**
 * Logistics Feasibility Component
 * Shows delivery and logistics analysis
 */

interface LogisticsData {
  requiresDelivery: boolean;
  feasibilityScore: number;
  model: string;
  recommendations: string[];
}

export function LogisticsFeasibilityPanel({ data }: { data: LogisticsData }) {
  if (!data.requiresDelivery) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-6">📦 Logistics Analysis</h2>
        <div className="bg-green-50 dark:bg-gray-700 border-2 border-green-500 p-6 rounded-lg text-center">
          <p className="text-3xl mb-3">✓</p>
          <h3 className="text-2xl font-bold mb-2">Service-Based Business</h3>
          <p className="text-lg text-gray-600">💚 No delivery requirements - unlimited scalability!</p>
          <div className="mt-6 space-y-2 text-left bg-white dark:bg-gray-800 p-4 rounded">
            <div className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              <span>Zero logistics overhead</span>
            </div>
            <div className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              <span>Unlimited geographic reach</span>
            </div>
            <div className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              <span>Higher profit margins</span>
            </div>
            <div className="flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              <span>Easy to scale nationally</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-6">📦 Logistics Feasibility</h2>

      <div className={`p-6 rounded-lg mb-6 text-center ${
        data.feasibilityScore > 75
          ? 'bg-green-50 dark:bg-gray-700'
          : 'bg-yellow-50 dark:bg-gray-700'
      }`}>
        <p className="text-3xl font-bold mb-2">{data.feasibilityScore}%</p>
        <p className="text-lg font-semibold">{data.model}</p>
      </div>

      {data.recommendations && (
        <div className="bg-blue-50 dark:bg-gray-700 p-6 rounded-lg">
          <h3 className="font-semibold text-lg mb-4">💡 Optimization Recommendations</h3>
          <ul className="space-y-3">
            {data.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start">
                <span className="text-blue-500 mr-3">→</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
