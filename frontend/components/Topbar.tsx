'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Moon,
  Sun,
  Bell,
  Settings,
  LogOut,
  User,
  Volume2,
  Type,
  Eye,
  Menu,
} from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface TopbarProps {
  onAccessibilityOpen: () => void;
  userName?: string;
}

export default function Topbar({
  onAccessibilityOpen,
  userName = 'Entrepreneur',
}: TopbarProps) {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  return (
    <motion.header
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`sticky top-0 z-30 transition-colors ${
        isDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-white'
      } border-b shadow-soft`}
    >
      <div className="px-6 py-4 flex items-center justify-between max-w-full">
        {/* Left Section - Greeting */}
        <div className="hidden md:block">
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Welcome back, {userName}! 👋
          </h2>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Here's your entrepreneurial dashboard
          </p>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-4 ml-auto">
          {/* Accessibility Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAccessibilityOpen}
            title="Accessibility Settings"
            className={`p-2 rounded-xl transition-colors ${
              isDarkMode
                ? 'hover:bg-gray-800'
                : 'hover:bg-gray-100'
            }`}
          >
            <Eye size={20} className="text-primary-600" />
          </motion.button>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2 rounded-xl transition-colors relative ${
                isDarkMode
                  ? 'hover:bg-gray-800'
                  : 'hover:bg-gray-100'
              }`}
            >
              <Bell size={20} className="text-primary-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            </motion.button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`absolute right-0 mt-2 w-64 p-4 rounded-xl shadow-lg-soft border ${
                  isDarkMode
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-200'
                }`}
              >
                <h3 className={`font-semibold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Notifications
                </h3>
                <div className="space-y-2">
                  <p className={`text-sm p-2 rounded-lg ${isDarkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-700'}`}>
                    New scheme available for your profile
                  </p>
                  <p className={`text-sm p-2 rounded-lg ${isDarkMode ? 'bg-gray-700 text-gray-100' : 'bg-gray-100 text-gray-700'}`}>
                    Your readiness score improved by 5%
                  </p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Theme Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleDarkMode}
            title="Toggle dark mode"
            className={`p-2 rounded-xl transition-colors ${
              isDarkMode
                ? 'hover:bg-gray-800'
                : 'hover:bg-gray-100'
            }`}
          >
            {isDarkMode ? (
              <Sun size={20} className="text-yellow-500" />
            ) : (
              <Moon size={20} className="text-primary-600" />
            )}
          </motion.button>

          {/* Profile Menu */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowProfile(!showProfile)}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-600 to-secondary-500 text-white flex items-center justify-center font-bold shadow-md hover:shadow-lg"
            >
              {userName.charAt(0)}
            </motion.button>

            {/* Profile Dropdown */}
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`absolute right-0 mt-2 w-48 rounded-xl shadow-lg-soft border ${
                  isDarkMode
                    ? 'bg-gray-800 border-gray-700'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="p-4 space-y-2">
                  <button className={`w-full text-left flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                    isDarkMode
                      ? 'hover:bg-gray-700'
                      : 'hover:bg-gray-100'
                  }`}>
                    <User size={18} />
                    <span>View Profile</span>
                  </button>
                  <button className={`w-full text-left flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                    isDarkMode
                      ? 'hover:bg-gray-700'
                      : 'hover:bg-gray-100'
                  }`}>
                    <Settings size={18} />
                    <span>Settings</span>
                  </button>
                  <hr className={isDarkMode ? 'border-gray-700' : 'border-gray-200'} />
                  <button className="w-full text-left flex items-center gap-3 px-4 py-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
