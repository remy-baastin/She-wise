'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { AlertCircle, DollarSign, MessageCircle, Store, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { getSavedLanguage } from '@/lib/i18n';
import SkillBasedBusinessGuide from '@/components/SkillBasedBusinessGuide';
import BusinessHealthScore from '@/components/BusinessHealthScore';

export default function DashboardPage() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [activeSection, setActiveSection] = useState<'overview' | 'business-guide' | 'health-score'>('overview');

  useEffect(() => {
    const savedLang = getSavedLanguage();
    i18n.changeLanguage(savedLang);
    
    const savedProfile = localStorage.getItem('she_agent_profile');
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (error) {
        console.error('Error loading profile:', error);
        router.push('/profile');
      }
    }
  }, [i18n, router]);

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center"
        >
          <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Profile Not Found</h2>
          <p className="text-gray-600 mb-6">Please create your profile first to access the dashboard.</p>
          <button
            onClick={() => router.push('/profile')}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
          >
            Create Profile
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            WISE
          </h1>
          <button onClick={() => router.push('/')} className="text-gray-600 hover:text-gray-900 font-medium">
            ← Back
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white mb-8"
        >
          <h2 className="text-3xl font-bold mb-2">Hello {profile.name}! 👋</h2>
          <p className="text-lg opacity-90">Your personalized business journey starts here</p>
        </motion.div>

        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveSection('overview')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeSection === 'overview'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveSection('business-guide')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeSection === 'business-guide'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            🚀 Business Guide
          </button>
          <button
            onClick={() => setActiveSection('health-score')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeSection === 'health-score'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            ❤️ Health Score
          </button>
        </div>

        {activeSection === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Business Readiness</h3>
                <p className="text-3xl font-bold text-green-600 mb-2">78%</p>
                <p className="text-xs text-gray-600">Well-prepared to start</p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Available Capital</h3>
                <p className="text-3xl font-bold text-blue-600 mb-2">₹{profile.capital?.toLocaleString() || '0'}</p>
                <p className="text-xs text-gray-600">Ready to invest</p>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Risk Assessment</h3>
                <p className="text-3xl font-bold text-orange-600 mb-2">Low</p>
                <p className="text-xs text-gray-600">Safe to proceed</p>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => router.push('/schemes')}
                className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-xl transition-all"
              >
                <DollarSign className="w-10 h-10 text-green-600 mb-3" />
                <h4 className="font-bold text-gray-900 mb-2">Explore Schemes</h4>
                <p className="text-sm text-gray-600">Find government funding</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => router.push('/ai-mentor')}
                className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-xl transition-all"
              >
                <MessageCircle className="w-10 h-10 text-purple-600 mb-3" />
                <h4 className="font-bold text-gray-900 mb-2">AI Mentor</h4>
                <p className="text-sm text-gray-600">Get personalized advice</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => router.push('/market')}
                className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-xl transition-all"
              >
                <Store className="w-10 h-10 text-pink-600 mb-3" />
                <h4 className="font-bold text-gray-900 mb-2">Marketplace</h4>
                <p className="text-sm text-gray-600">Sell, find bulk buyers and investors</p>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => router.push('/profile')}
                className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-xl transition-all"
              >
                <Users className="w-10 h-10 text-blue-600 mb-3" />
                <h4 className="font-bold text-gray-900 mb-2">Update Profile</h4>
                <p className="text-sm text-gray-600">Keep info current</p>
              </motion.button>
            </div>
          </motion.div>
        )}

        {activeSection === 'business-guide' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {profile && <SkillBasedBusinessGuide profile={profile} />}
          </motion.div>
        )}

        {activeSection === 'health-score' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {profile && <BusinessHealthScore profile={profile} healthScore={65} />}
          </motion.div>
        )}
      </div>
    </div>
  );
}
