'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  Zap,
  TrendingUp,
  Users,
  Settings,
  Shield,
  ChevronDown,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface SidebarProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

export default function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const { isDarkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    {
      id: 'analysis',
      label: 'Analysis',
      icon: Zap,
      submenu: [
        { id: 'risk', label: 'Risk Analysis' },
        { id: 'revenue', label: 'Revenue Projection' },
        { id: 'readiness', label: 'Readiness Score' },
      ],
    },
    { id: 'schemes', label: 'Scheme Recommendations', icon: TrendingUp },
    { id: 'community', label: 'Community Insights', icon: Users },
    { id: 'accessibility', label: 'Accessibility', icon: Settings },
    { id: 'admin', label: 'Admin Panel', icon: Shield },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-primary-600 text-white p-2 rounded-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: isOpen ? 0 : -280, display: isOpen ? 'block' : 'none' }}
        transition={{ duration: 0.3 }}
        className="fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-primary-900 to-primary-800 text-white shadow-xl md:static md:translate-x-0 z-40"
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-primary-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary-200 rounded-lg flex items-center justify-center">
              <span className="text-primary-900 font-bold">SA</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SHE-AGENT</h1>
              <p className="text-xs text-primary-200">Empowerment Hub</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-100px)]">
          {menuItems.map((item) => (
            <div key={item.id}>
              <motion.button
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (item.submenu) {
                    setExpandedMenu(expandedMenu === item.id ? null : item.id);
                  } else {
                    onNavigate(item.id);
                    setIsOpen(false);
                  }
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  activeSection === item.id
                    ? 'bg-secondary-200 text-primary-900 font-semibold shadow-md'
                    : 'text-primary-100 hover:bg-primary-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </div>
                {item.submenu && (
                  <ChevronDown
                    size={18}
                    className={`transition-transform ${
                      expandedMenu === item.id ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </motion.button>

              {/* Submenu */}
              {item.submenu && expandedMenu === item.id && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="pl-8 space-y-1 mt-1"
                >
                  {item.submenu.map((subitem) => (
                    <motion.button
                      key={subitem.id}
                      whileHover={{ x: 4 }}
                      onClick={() => {
                        onNavigate(subitem.id);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 rounded-lg text-sm transition-all ${
                        activeSection === subitem.id
                          ? 'bg-secondary-200 text-primary-900 font-semibold'
                          : 'text-primary-100 hover:bg-primary-700'
                      }`}
                    >
                      {subitem.label}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </div>
          ))}
        </nav>
      </motion.aside>

      {/* Mobile Overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}
    </>
  );
}
