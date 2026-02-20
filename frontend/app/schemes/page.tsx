'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import SchemeRecommendationList from '@/components/SchemeRecommendationList';
import MySavedSchemesPanel from '@/components/MySavedSchemesPanel';
import ApplicationTrackerPanel from '@/components/ApplicationTrackerPanel';
import { Sparkles, Bookmark, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { getSavedLanguage } from '@/lib/i18n';

export default function SchemesPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'recommendations' | 'saved' | 'tracking'>('recommendations');
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    // Load saved language
    const savedLang = getSavedLanguage();
    i18n.changeLanguage(savedLang);
    
    // Load profile from localStorage
    const savedProfile = localStorage.getItem('she_agent_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
  }, [i18n]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              WISE
            </h1>
            <button
              onClick={() => router.push('/')}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-3">
              Government Schemes for You
            </h2>
            {profile && profile.name && (
              <p className="text-lg text-gray-600">
                Hello <span className="font-semibold text-purple-600">{profile.name}</span>, 
                here are schemes matched to your profile
              </p>
            )}
            {!profile && (
              <p className="text-lg text-gray-600 mb-4">
                Personalized schemes based on your profile
              </p>
            )}
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-md p-2 mb-6 inline-flex gap-2">
          <button
            onClick={() => setActiveTab('recommendations')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'recommendations'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            Recommended Schemes
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'saved'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Bookmark className="w-5 h-5" />
            My Saved Schemes
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'tracking'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            Application Tracker
          </button>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'recommendations' && (
            <SchemeRecommendationList 
              userId={profile?.name || 'user'}
              userProfile={profile}
            />
          )}

          {activeTab === 'saved' && (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <MySavedSchemesPanel 
                userId={profile?.name || 'user'}
                userProfile={profile}
              />
            </div>
          )}

          {activeTab === 'tracking' && (
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <ApplicationTrackerPanel userId={profile?.name || 'user'} />
            </div>
          )}
        </motion.div>

        {/* Helpful Tips */}
        {!profile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-lg"
          >
            <h3 className="font-semibold text-blue-900 mb-2">💡 Tip: Create Your Profile First</h3>
            <p className="text-blue-700 mb-3">
              To see schemes perfectly matched to your needs, create your profile first.
            </p>
            <button
              onClick={() => router.push('/profile')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
            >
              Create Profile Now
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
