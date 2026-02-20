'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, Type, Contrast, Zap, RotateCcw } from 'lucide-react';
import { useAccessibility } from './AccessibilityProvider';

interface AccessibilitySettingsPanelProps {
  isDarkMode?: boolean;
  onClose?: () => void;
}

export default function AccessibilitySettingsPanel({
  isDarkMode = false,
  onClose,
}: AccessibilitySettingsPanelProps) {
  const { settings, toggleSetting, resetSettings } = useAccessibility();
  const [showVoiceIndicator, setShowVoiceIndicator] = useState(false);

  const handleVoiceInput = () => {
    setShowVoiceIndicator(true);
    setTimeout(() => setShowVoiceIndicator(false), 2000);
  };

  const settingGroups = [
    {
      id: 'text',
      title: 'Text & Display',
      icon: Type,
      description: 'Adjust text size and readability',
      settings: [
        {
          key: 'largeText' as const,
          label: 'Large Text',
          description: 'Increase text size for better readability',
          icon: Type,
        },
        {
          key: 'highContrast' as const,
          label: 'High Contrast',
          description: 'Increase color contrast for better visibility',
          icon: Contrast,
        },
      ],
    },
    {
      id: 'interaction',
      title: 'Interaction',
      icon: Volume2,
      description: 'Customize how you interact with the platform',
      settings: [
        {
          key: 'voiceInput' as const,
          label: 'Voice Input',
          description: 'Enable voice commands to navigate',
          icon: Volume2,
        },
        {
          key: 'reducedMotion' as const,
          label: 'Reduce Motion',
          description: 'Minimize animations and transitions',
          icon: Zap,
        },
      ],
    },
    {
      id: 'language',
      title: 'Language & Content',
      icon: Type,
      description: 'Customize content presentation',
      settings: [
        {
          key: 'simpleLanguage' as const,
          label: 'Simple Language',
          description: 'Use simpler words and shorter sentences',
          icon: Type,
        },
      ],
    },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        isDarkMode ? 'bg-black/50' : 'bg-black/30'
      }`}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-xl ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}
      >
        {/* Header */}
        <div
          className={`sticky top-0 p-6 border-b flex items-center justify-between ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
          }`}
        >
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
            Accessibility Settings
          </h2>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode
                ? 'hover:bg-gray-700 text-gray-400'
                : 'hover:bg-gray-100 text-gray-600'
            }`}
            aria-label="Close accessibility settings"
          >
            <X size={24} />
          </motion.button>
        </div>

        {/* Content */}
        <div className={`p-6 space-y-8 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          {/* Settings Groups */}
          {settingGroups.map((group) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h3
                className={`text-lg font-semibold mb-4 flex items-center gap-2 ${
                  isDarkMode ? 'text-gray-100' : 'text-gray-900'
                }`}
              >
                <group.icon size={20} className="text-primary-600" />
                {group.title}
              </h3>

              <div className="space-y-3">
                {group.settings.map((setting) => (
                  <motion.div
                    key={setting.key}
                    whileHover={{ x: 4 }}
                    className={`p-4 rounded-xl border transition-all ${
                      isDarkMode
                        ? 'bg-gray-700 border-gray-600 hover:bg-gray-650'
                        : 'bg-gray-50 border-gray-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <label
                          className={`flex items-center gap-3 cursor-pointer`}
                        >
                          <h4
                            className={`font-semibold text-sm ${
                              isDarkMode ? 'text-gray-100' : 'text-gray-900'
                            }`}
                          >
                            {setting.label}
                          </h4>
                        </label>
                        <p
                          className={`text-xs mt-1 ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}
                        >
                          {setting.description}
                        </p>
                      </div>

                      {/* Toggle Switch */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleSetting(setting.key)}
                        className={`relative inline-flex h-6 w-12 ml-4 rounded-full transition-colors flex-shrink-0 ${
                          settings[setting.key]
                            ? 'bg-primary-600'
                            : isDarkMode
                            ? 'bg-gray-600'
                            : 'bg-gray-300'
                        }`}
                        role="switch"
                        aria-checked={settings[setting.key]}
                        aria-label={`Toggle ${setting.label}`}
                      >
                        <motion.div
                          initial={false}
                          animate={{
                            x: settings[setting.key] ? 24 : 2,
                          }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="inline-block h-5 w-5 transform rounded-full bg-white shadow-md"
                        />
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* Voice Input Demo */}
          <AnimatePresence>
            {settings.voiceInput && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`p-4 rounded-xl border-2 border-accent-500 ${
                  isDarkMode
                    ? 'bg-accent-900/20'
                    : 'bg-accent-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ scale: showVoiceIndicator ? 1.2 : 1 }}
                    className="flex-shrink-0"
                  >
                    <Volume2 size={20} className="text-accent-600" />
                  </motion.div>
                  <button
                    onClick={handleVoiceInput}
                    className={`font-semibold text-sm transition-colors ${
                      isDarkMode
                        ? 'text-accent-400 hover:text-accent-300'
                        : 'text-accent-700 hover:text-accent-800'
                    }`}
                  >
                    {showVoiceIndicator ? '🎤 Listening...' : 'Click to try voice input'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Info Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`p-4 rounded-xl border ${
              isDarkMode
                ? 'bg-blue-900/20 border-blue-700'
                : 'bg-blue-50 border-blue-200'
            }`}
          >
            <p className={`text-sm ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
              💡 Your accessibility preferences are saved automatically and sync across all your devices.
            </p>
          </motion.div>

          {/* Reset Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={resetSettings}
            className={`w-full px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors ${
              isDarkMode
                ? 'bg-gray-700 text-gray-100 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
            }`}
          >
            <RotateCcw size={16} />
            Reset to Defaults
          </motion.button>
        </div>

        {/* Footer */}
        <div
          className={`sticky bottom-0 p-6 border-t flex gap-3 ${
            isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
          }`}
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Done
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
