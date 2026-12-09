'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Hero from '@/components/Hero';
import Footer from '@/components/Footer';
import { Globe } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { changeLanguage, getSavedLanguage } from '@/lib/i18n';

export default function Home() {
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    // Load saved language on mount
    const savedLang = getSavedLanguage();
    setLanguage(savedLang);
    i18n.changeLanguage(savedLang);
  }, [i18n]);

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    changeLanguage(lang);
  };

  const handleStartJourney = () => {
    // Redirect to profile page
    window.location.href = '/profile';
  };

  return (
    <main className="min-h-screen">
      {/* Simple Header */}
      <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent cursor-pointer">
                WISE
              </h1>
            </Link>
            
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/profile" className="text-gray-600 hover:text-purple-600 font-medium transition-colors">
                {t('nav.profile')}
              </Link>
              <Link href="/dashboard" className="text-gray-600 hover:text-purple-600 font-medium transition-colors">
                {t('nav.dashboard')}
              </Link>
              <Link href="/schemes" className="text-gray-600 hover:text-purple-600 font-medium transition-colors">
                {t('nav.schemes')}
              </Link>
              <Link href="/ai-mentor" className="text-gray-600 hover:text-purple-600 font-medium transition-colors">
                {t('nav.aiMentor')}
              </Link>
              <Link href="/market" className="text-purple-700 hover:text-pink-600 font-semibold transition-colors">
                Marketplace
              </Link>
              
              {/* Language Selector */}
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="appearance-none bg-gray-100 border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="en">🇬🇧 English</option>
                  <option value="hi">🇮🇳 हिंदी</option>
                  <option value="ta">🇮🇳 தமிழ்</option>
                  <option value="te">🇮🇳 తెలుగు</option>
                  <option value="pa">🇮🇳 ਪੰਜਾਬੀ</option>
                </select>
                <Globe className="w-4 h-4 text-gray-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </nav>

            {/* Mobile Menu Button */}
            <button className="md:hidden text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      
      <Hero onStartJourney={handleStartJourney} />
      <Footer />
    </main>
  );
}


