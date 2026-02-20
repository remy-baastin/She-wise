'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useTheme } from './ThemeProvider';

interface PremiumDashboardLayoutProps {
  children: ReactNode;
  activeSection?: string;
  onNavigate?: (section: string) => void;
  onAccessibilityOpen?: () => void;
}

export default function PremiumDashboardLayout({
  children,
  activeSection = 'dashboard',
  onNavigate = () => {},
  onAccessibilityOpen = () => {},
}: PremiumDashboardLayoutProps) {
  const { isDarkMode } = useTheme();

  return (
    <div className={`flex h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'}`}>
      {/* Sidebar */}
      <motion.div
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.5 }}
        className="hidden md:block"
      >
        <Sidebar activeSection={activeSection} onNavigate={onNavigate} />
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <Topbar onAccessibilityOpen={onAccessibilityOpen} />

        {/* Content Area */}
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`flex-1 overflow-auto ${
            isDarkMode
              ? 'bg-gray-900'
              : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'
          }`}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
