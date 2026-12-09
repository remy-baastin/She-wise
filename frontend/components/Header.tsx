'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, Home } from 'lucide-react';
import { AppState } from '@/types/app';

interface HeaderProps {
  appState: AppState;
  onBackToHome: () => void;
  onBackToResults: () => void;
}

export default function Header({ appState, onBackToHome, onBackToResults }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 h-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <motion.div
            className="flex items-center gap-2 cursor-pointer"
            onClick={onBackToHome}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold heading-gradient">SHE-AGENT</h1>
              <p className="text-xs text-gray-500 -mt-1">Skills to Income</p>
            </div>
          </motion.div>

          {/* Navigation */}
          <nav className="flex items-center gap-4">
            {appState === 'mentor' && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={onBackToResults}
                className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back to Plan</span>
              </motion.button>
            )}
            
            {(appState === 'results' || appState === 'onboarding') && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={onBackToHome}
                className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </motion.button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
