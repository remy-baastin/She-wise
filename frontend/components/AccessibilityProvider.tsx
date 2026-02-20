'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AccessibilitySettings {
  largeText: boolean;
  highContrast: boolean;
  simpleLanguage: boolean;
  voiceInput: boolean;
  reducedMotion: boolean;
}

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  updateSetting: (key: keyof AccessibilitySettings, value: boolean) => void;
  toggleSetting: (key: keyof AccessibilitySettings) => void;
  resetSettings: () => void;
}

const defaultSettings: AccessibilitySettings = {
  largeText: false,
  highContrast: false,
  simpleLanguage: false,
  voiceInput: false,
  reducedMotion: false,
};

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);
  const [isMounted, setIsMounted] = useState(false);

  // Initialize from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('she-agent-accessibility');
    if (stored) {
      try {
        setSettings(JSON.parse(stored));
      } catch {
        setSettings(defaultSettings);
      }
    }

    // Check for prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setSettings(prev => ({ ...prev, reducedMotion: true }));
    }

    setIsMounted(true);
  }, []);

  // Persist to localStorage whenever settings change
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('she-agent-accessibility', JSON.stringify(settings));
      applyAccessibilitySettings(settings);
    }
  }, [settings, isMounted]);

  const updateSetting = (key: keyof AccessibilitySettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const toggleSetting = (key: keyof AccessibilitySettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  return (
    <AccessibilityContext.Provider value={{ settings, updateSetting, toggleSetting, resetSettings }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}

// Helper function to apply accessibility settings
function applyAccessibilitySettings(settings: AccessibilitySettings) {
  const root = document.documentElement;

  // Large text
  if (settings.largeText) {
    root.style.fontSize = '18px';
    root.classList.add('text-lg');
  } else {
    root.style.fontSize = '';
    root.classList.remove('text-lg');
  }

  // High contrast
  if (settings.highContrast) {
    root.classList.add('high-contrast');
    document.body.style.backgroundColor = '#000000';
    document.body.style.color = '#FFFFFF';
  } else {
    root.classList.remove('high-contrast');
    document.body.style.backgroundColor = '';
    document.body.style.color = '';
  }

  // Reduced motion
  if (settings.reducedMotion) {
    root.style.scrollBehavior = 'auto';
    document.body.classList.add('reduce-motion');
  } else {
    root.style.scrollBehavior = 'smooth';
    document.body.classList.remove('reduce-motion');
  }
}
