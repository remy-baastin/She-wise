'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Filter, MapPin, Users, TrendingUp, CheckCircle2, ExternalLink, 
  AlertCircle, Info, Bookmark, BookmarkCheck, Download, HelpCircle, 
  GitCompare, Loader2 
} from 'lucide-react';
import SchemeComparisonModal from './SchemeComparisonModal';
import { generateSchemePDF } from '@/utils/generateSchemePDF';

interface Scheme {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  eligibleGender: string[];
  maxAge?: number;
  minAge?: number;
  maxLoan: string;
  status: 'active' | 'ending-soon' | 'coming-soon';
  officialWebsite?: string;
  applicationLink?: string;
  schemeStatus?: string;
  eligibilityScore?: number;
  matchReason?: string;
  benefits?: string[];
}

const toComparable = (s?: Scheme) => (s ? { ...s, benefits: s.benefits ?? [] } : null);

interface SchemeRecommendationListProps {
  schemes?: Scheme[];
  isDarkMode?: boolean;
  userId?: string;
  userProfile?: {
    name: string;
    email?: string;
    age?: number;
    location?: string;
    capital?: number;
    experience?: number;
    skills?: string[];
  };
}

const defaultSchemes: Scheme[] = [
  {
    id: '1',
    name: 'Mudra Yojana',
    category: 'Micro-Finance',
    description: 'Non-collateral micro-financing for small business loans',
    location: 'Pan-India',
    eligibleGender: ['Female', 'Transgender', 'Male'],
    maxLoan: '₹10 Lakhs',
    status: 'active',
    officialWebsite: 'https://www.mudra.org.in',
    applicationLink: 'https://udyamimitra.in',
    schemeStatus: 'Active',
    eligibilityScore: 85,
    matchReason: 'High demand for micro-loans, no collateral required',
  },
  {
    id: '2',
    name: 'Dena Shree Yojana',
    category: 'Women Entrepreneurship',
    description: 'Special scheme for women entrepreneurs with 0% interest for 12 months',
    location: 'Pan-India',
    eligibleGender: ['Female', 'Transgender'],
    maxAge: 45,
    maxLoan: '₹20 Lakhs',
    status: 'active',
    officialWebsite: 'https://www.denabank.com',
    applicationLink: 'https://www.denabank.com/schemes/dena-shakti',
    schemeStatus: 'Active',
    eligibilityScore: 92,
    matchReason: 'Women-focused, zero interest first year, perfect for new entrepreneurs',
  },
  {
    id: '3',
    name: 'PMEGP',
    category: 'Self-Employment',
    description: 'Prime Minister Employment Generation Program with subsidy',
    location: 'Pan-India',
    eligibleGender: ['Female', 'Transgender', 'Male'],
    minAge: 18,
    maxLoan: '₹25 Lakhs',
    status: 'active',
    officialWebsite: 'https://www.kviconline.gov.in/pmegpeportal',
    applicationLink: 'https://www.kviconline.gov.in/pmegpeportal/jsp/pmegponline.jsp',
    schemeStatus: 'Active',
    eligibilityScore: 78,
    matchReason: 'Government subsidy up to 35%, training provided',
  },
  {
    id: '4',
    name: 'Startup India',
    category: 'Startups',
    description: 'Includes tax benefits, easy compliance, and funding support',
    location: 'Pan-India',
    eligibleGender: ['Female', 'Transgender', 'Male'],
    maxLoan: 'Flexible',
    status: 'active',
    officialWebsite: 'https://www.startupindia.gov.in',
    applicationLink: 'https://www.startupindia.gov.in/content/sih/en/registration.html',
    schemeStatus: 'Active',
    eligibilityScore: 88,
    matchReason: 'Tax exemptions, flexible funding, innovation-focused',
  },
  {
    id: '5',
    name: 'ODOP Scheme',
    category: 'Handicrafts',
    description: 'One District One Product scheme for traditional crafts',
    location: 'Select Districts',
    eligibleGender: ['Female', 'Transgender', 'Male'],
    maxLoan: '₹2 Lakhs',
    status: 'active',
    officialWebsite: 'https://www.odoputtarpradesh.in',
    applicationLink: 'https://www.odoputtarpradesh.in',
    schemeStatus: 'Active',
    eligibilityScore: 70,
    matchReason: 'Great for local artisans and traditional products',
  },
  {
    id: '6',
    name: 'NABARD Self-Help Groups',
    category: 'Community Groups',
    description: 'Support for women in self-help groups with group financing',
    location: 'Rural Areas',
    eligibleGender: ['Female', 'Transgender'],
    maxLoan: '₹5 Lakhs per group',
    status: 'ending-soon',
    officialWebsite: 'https://www.nabard.org',
    applicationLink: 'https://www.nabard.org/content1.aspx?id=523&catid=8&mid=489',
    schemeStatus: 'Active',
    eligibilityScore: 65,
    matchReason: 'Community-based lending, lower risk with group support',
  },
];

export default function SchemeRecommendationList({
  schemes = defaultSchemes,
  isDarkMode = false,
  userId = 'demo_user',
  userProfile,
}: SchemeRecommendationListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [appliedSchemes, setAppliedSchemes] = useState<string[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
  
  // New state for advanced features
  const [savedSchemes, setSavedSchemes] = useState<string[]>([]);
  const [comparingSchemes, setComparingSchemes] = useState<string[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [eligibilityExplanations, setEligibilityExplanations] = useState<Record<string, any>>({});
  const [showExplanation, setShowExplanation] = useState<string | null>(null);

  // Load saved schemes on mount
  useEffect(() => {
    fetchSavedSchemes();
  }, [userId]);

  const fetchSavedSchemes = async () => {
    try {
      const response = await fetch(`/api/schemes/saved/${userId}`);
      const data = await response.json();
      if (data.status === 'success') {
        setSavedSchemes(data.schemes.map((s: any) => s.schemeId));
      }
    } catch (error) {
      console.error('Error fetching saved schemes:', error);
    }
  };

  const categories = ['all', ...Array.from(new Set(schemes.map(s => s.category)))];

  const filteredSchemes = schemes.filter(scheme => {
    const matchesSearch = scheme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         scheme.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Safety check for URL
  const isValidUrl = (url?: string): boolean => {
    if (!url) return false;
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.protocol === 'https:';
    } catch {
      return false;
    }
  };

  // Track click analytics
  const trackSchemeClick = async (schemeId: string, schemeName: string) => {
    try {
      await fetch('/api/schemes/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          schemeId,
          schemeName,
        }),
      });
    } catch (error) {
      console.error('Failed to track click:', error);
    }
  };

  // Handle Apply Now click
  const handleApply = (scheme: Scheme) => {
    // Check if scheme is active
    if (scheme.schemeStatus !== 'Active' && scheme.status !== 'active') {
      alert('This scheme is currently inactive and not accepting applications.');
      return;
    }

    // Check if application link exists
    if (!scheme.applicationLink && !scheme.officialWebsite) {
      alert('Application link not available. Please visit the official website manually.');
      return;
    }

    // Show confirmation dialog
    setSelectedScheme(scheme);
    setShowConfirmDialog(true);
  };

  // Confirm and redirect
  const confirmRedirect = () => {
    if (!selectedScheme) return;

    const targetUrl = selectedScheme.applicationLink || selectedScheme.officialWebsite;

    // Final safety check
    if (!isValidUrl(targetUrl)) {
      alert('Invalid application URL. Please contact support.');
      setShowConfirmDialog(false);
      return;
    }

    // Track analytics
    trackSchemeClick(selectedScheme.id, selectedScheme.name);

    // Mark as applied
    setAppliedSchemes(prev => [...prev, selectedScheme.id]);

    // Open in new tab with security
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    
    setShowConfirmDialog(false);
    setSelectedScheme(null);
  };

  const cancelRedirect = () => {
    setShowConfirmDialog(false);
    setSelectedScheme(null);
  };

  // Save/Unsave scheme
  const handleSaveScheme = async (scheme: Scheme) => {
    const isSaved = savedSchemes.includes(scheme.id);
    
    setLoadingStates(prev => ({ ...prev, [`save-${scheme.id}`]: true }));
    
    try {
      if (isSaved) {
        // Unsave
        const response = await fetch(`/api/schemes/saved/${userId}/${scheme.id}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          setSavedSchemes(prev => prev.filter(id => id !== scheme.id));
        }
      } else {
        // Save
        const response = await fetch('/api/schemes/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            schemeId: scheme.id,
            schemeData: {
              schemeName: scheme.name,
              category: scheme.category,
              description: scheme.description,
              benefits: [], // You can expand this from scheme data
              maxLoan: scheme.maxLoan,
              location: scheme.location,
              eligibleGender: scheme.eligibleGender,
              eligibilityScore: scheme.eligibilityScore,
              officialWebsite: scheme.officialWebsite
            }
          })
        });
        
        if (response.ok) {
          setSavedSchemes(prev => [...prev, scheme.id]);
        }
      }
    } catch (error) {
      console.error('Error saving scheme:', error);
    } finally {
      setLoadingStates(prev => ({ ...prev, [`save-${scheme.id}`]: false }));
    }
  };

  // Toggle comparison selection
  const handleCompareToggle = (schemeId: string) => {
    setComparingSchemes(prev => {
      if (prev.includes(schemeId)) {
        return prev.filter(id => id !== schemeId);
      } else if (prev.length < 2) {
        return [...prev, schemeId];
      }
      return prev;
    });
  };

  // Show comparison modal
  const handleShowComparison = () => {
    if (comparingSchemes.length === 2) {
      setShowComparisonModal(true);
    }
  };

  // Download PDF
  const handleDownloadPDF = (scheme: Scheme) => {
    setLoadingStates(prev => ({ ...prev, [`pdf-${scheme.id}`]: true }));
    
    try {
      generateSchemePDF(
        {
          name: scheme.name,
          category: scheme.category,
          description: scheme.description,
          benefits: [], // You can expand this from scheme data
          maxLoan: scheme.maxLoan,
          location: scheme.location,
          eligibleGender: scheme.eligibleGender,
          eligibilityScore: scheme.eligibilityScore,
          officialWebsite: scheme.officialWebsite
        },
        userProfile || { name: 'User' },
        scheme.eligibilityScore || 0
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setTimeout(() => {
        setLoadingStates(prev => ({ ...prev, [`pdf-${scheme.id}`]: false }));
      }, 1000);
    }
  };

  // Explain eligibility with AI
  const handleExplainEligibility = async (scheme: Scheme) => {
    // Check if already loaded
    if (eligibilityExplanations[scheme.id]) {
      setShowExplanation(scheme.id);
      return;
    }

    setLoadingStates(prev => ({ ...prev, [`explain-${scheme.id}`]: true }));
    
    try {
      const response = await fetch('/api/schemes/explain-eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: userProfile || {},
          schemeDetails: scheme,
          eligibilityScore: scheme.eligibilityScore || 0
        })
      });
      
      const data = await response.json();
      
      if (data.status === 'success') {
        setEligibilityExplanations(prev => ({
          ...prev,
          [scheme.id]: data.explanation
        }));
        setShowExplanation(scheme.id);
      }
    } catch (error) {
      console.error('Error explaining eligibility:', error);
    } finally {
      setLoadingStates(prev => ({ ...prev, [`explain-${scheme.id}`]: false }));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return { bg: isDarkMode ? 'bg-green-900/20' : 'bg-green-50', text: 'text-green-700', badge: 'bg-green-100 text-green-700' };
      case 'ending-soon':
        return { bg: isDarkMode ? 'bg-orange-900/20' : 'bg-orange-50', text: 'text-orange-700', badge: 'bg-orange-100 text-orange-700' };
      case 'coming-soon':
        return { bg: isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700' };
      default:
        return { bg: '', text: '', badge: '' };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-8 rounded-2xl shadow-md-soft border ${
        isDarkMode
          ? 'bg-gray-800 border-gray-700'
          : 'bg-white border-gray-100'
      }`}
    >
      <h3 className={`text-2xl font-bold mb-8 flex items-center gap-3 ${
        isDarkMode ? 'text-gray-100' : 'text-gray-900'
      }`}>
        <TrendingUp size={28} className="text-primary-600" />
        Recommended Schemes ({filteredSchemes.length})
      </h3>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {showConfirmDialog && selectedScheme && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={cancelRedirect}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`max-w-md w-full rounded-2xl p-6 shadow-2xl ${
                isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 rounded-full bg-blue-100">
                  <ExternalLink className="text-blue-600" size={24} />
                </div>
                <div className="flex-1">
                  <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                    Redirecting to Official Website
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    You're being redirected to the official government portal for <strong>{selectedScheme.name}</strong>.
                  </p>
                </div>
              </div>

              <div className={`p-4 rounded-lg mb-4 ${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
                <p className={`text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                  Application Link:
                </p>
                <p className={`text-xs break-all ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {selectedScheme.applicationLink || selectedScheme.officialWebsite}
                </p>
              </div>

              <div className={`flex items-start gap-2 p-3 rounded-lg mb-4 ${isDarkMode ? 'bg-yellow-900/20' : 'bg-yellow-50'}`}>
                <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={16} />
                <p className={`text-xs ${isDarkMode ? 'text-yellow-200' : 'text-yellow-800'}`}>
                  You will be redirected to an external website. Please ensure you're on the official government portal before entering any personal information.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={confirmRedirect}
                  className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink size={18} />
                  Proceed
                </button>
                <button
                  onClick={cancelRedirect}
                  className={`flex-1 font-semibold py-3 px-4 rounded-lg transition-colors ${
                    isDarkMode
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search & Filter */}
      <div className="space-y-4 mb-8">
        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
            isDarkMode
              ? 'bg-gray-700 border-gray-600'
              : 'bg-gray-50 border-gray-200'
          }`}
        >
          <Search size={20} className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} />
          <input
            type="text"
            placeholder="Search schemes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`flex-1 bg-transparent outline-none text-sm font-medium ${
              isDarkMode ? 'text-gray-100 placeholder-gray-500' : 'text-gray-900 placeholder-gray-500'
            }`}
          />
        </motion.div>

        {/* Category Filter & Compare Button */}
        <div className="flex gap-2 flex-wrap items-center">
          <Filter size={20} className={`mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
          {categories.map((category) => (
            <motion.button
              key={category}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all capitalize ${
                selectedCategory === category
                  ? 'bg-primary-600 text-white'
                  : isDarkMode
                  ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-900 hover:bg-gray-300'
              }`}
            >
              {category}
            </motion.button>
          ))}
          
          {/* Compare Selected Button */}
          {comparingSchemes.length === 2 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleShowComparison}
              className="ml-auto px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold text-sm flex items-center gap-2"
            >
              <GitCompare size={16} />
              Compare Selected (2)
            </motion.button>
          )}
        </div>
      </div>

      {/* Comparison Modal */}
      <SchemeComparisonModal
        isOpen={showComparisonModal}
        onClose={() => setShowComparisonModal(false)}
        scheme1={toComparable(schemes.find(s => s.id === comparingSchemes[0]))}
        scheme2={toComparable(schemes.find(s => s.id === comparingSchemes[1]))}
      />

      {/* Schemes List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredSchemes.map((scheme, idx) => {
            const colors = getStatusColor(scheme.status);
            const isApplied = appliedSchemes.includes(scheme.id);
            const isActive = scheme.schemeStatus === 'Active' || scheme.status === 'active';
            const hasApplicationLink = !!(scheme.applicationLink || scheme.officialWebsite);
            const isSaved = savedSchemes.includes(scheme.id);
            const isComparing = comparingSchemes.includes(scheme.id);
            const canSelectForComparison = comparingSchemes.length < 2 || isComparing;

            return (
              <motion.div
                key={scheme.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ x: 4 }}
                className={`p-6 rounded-xl border transition-all relative ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 hover:bg-gray-650'
                    : 'bg-white border-gray-200 hover:shadow-lg'
                } ${colors.bg} ${isComparing ? 'ring-2 ring-purple-500' : ''}`}
              >
                {/* Comparison Checkbox */}
                <div className="absolute top-4 left-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isComparing}
                      onChange={() => handleCompareToggle(scheme.id)}
                      disabled={!canSelectForComparison}
                      className="w-5 h-5 rounded border-2 border-purple-500 text-purple-600 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      Compare
                    </span>
                  </label>
                </div>

                <div className="flex items-start justify-between mb-4 pl-24">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className={`font-bold text-lg ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                        {scheme.name}
                      </h4>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${colors.badge}`}>
                        {scheme.status === 'active' ? '✓ Active' :
                         scheme.status === 'ending-soon' ? '⏰ Ending Soon' :
                         '🔜 Coming Soon'}
                      </span>
                    </div>
                    <p className={`text-sm mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {scheme.description}
                    </p>

                    {/* Eligibility Score & Match Reason */}
                    {scheme.eligibilityScore !== undefined && (
                      <div className={`mb-3 p-3 rounded-lg ${isDarkMode ? 'bg-gray-600' : 'bg-blue-50'}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <Info size={16} className="text-primary-600" />
                          <span className={`text-sm font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
                            Eligibility Match: <span className="text-primary-600">{scheme.eligibilityScore}%</span>
                          </span>
                        </div>
                        {scheme.matchReason && (
                          <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                            💡 {scheme.matchReason}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} />
                        <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
                          {scheme.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={16} className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} />
                        <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
                          {scheme.eligibleGender.join(', ')}
                        </span>
                      </div>
                      <div className={`font-semibold ${isDarkMode ? 'text-primary-300' : 'text-primary-600'}`}>
                        Max: {scheme.maxLoan}
                      </div>
                      {scheme.maxAge && (
                        <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Age limit: {scheme.maxAge} yrs
                        </div>
                      )}
                    </div>

                    {/* Official Website Preview */}
                    {scheme.officialWebsite && (
                      <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} flex items-center gap-1 mb-2`}>
                        <ExternalLink size={12} />
                        <span className="truncate">
                          Official: {scheme.officialWebsite}
                        </span>
                      </div>
                    )}

                    {/* AI Eligibility Explanation */}
                    {showExplanation === scheme.id && eligibilityExplanations[scheme.id] && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`mt-3 p-4 rounded-lg border-l-4 border-purple-500 ${
                          isDarkMode ? 'bg-gray-600' : 'bg-purple-50'
                        }`}
                      >
                        <h5 className={`font-semibold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                          <HelpCircle size={16} className="text-purple-600" />
                          Why You're Eligible
                        </h5>
                        <p className={`text-sm mb-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                          {eligibilityExplanations[scheme.id].eligibilityExplanation}
                        </p>
                        
                        {eligibilityExplanations[scheme.id].criteriaMatched && eligibilityExplanations[scheme.id].criteriaMatched.length > 0 && (
                          <div className="mt-2">
                            <p className={`text-xs font-semibold ${isDarkMode ? 'text-green-300' : 'text-green-700'} mb-1`}>
                              ✓ Criteria You Meet:
                            </p>
                            <ul className={`text-xs space-y-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                              {eligibilityExplanations[scheme.id].criteriaMatched.map((criteria: string, idx: number) => (
                                <li key={idx} className="flex items-start gap-1">
                                  <span>•</span>
                                  <span>{criteria}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {eligibilityExplanations[scheme.id].improvementSuggestions && eligibilityExplanations[scheme.id].improvementSuggestions.length > 0 && (
                          <div className="mt-2">
                            <p className={`text-xs font-semibold ${isDarkMode ? 'text-yellow-300' : 'text-yellow-700'} mb-1`}>
                              💡 Improvement Tips:
                            </p>
                            <ul className={`text-xs space-y-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                              {eligibilityExplanations[scheme.id].improvementSuggestions.map((tip: string, idx: number) => (
                                <li key={idx} className="flex items-start gap-1">
                                  <span>•</span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <button
                          onClick={() => setShowExplanation(null)}
                          className={`mt-3 text-xs font-medium ${isDarkMode ? 'text-purple-300' : 'text-purple-600'} hover:underline`}
                        >
                          Hide Explanation
                        </button>
                      </motion.div>
                    )}

                    {/* Action Buttons Row */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      {/* Save/Unsave Button */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSaveScheme(scheme)}
                        disabled={loadingStates[`save-${scheme.id}`]}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          isSaved
                            ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                            : isDarkMode
                            ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {loadingStates[`save-${scheme.id}`] ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : isSaved ? (
                          <BookmarkCheck size={16} />
                        ) : (
                          <Bookmark size={16} />
                        )}
                        <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
                      </motion.button>

                      {/* Download PDF Button */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDownloadPDF(scheme)}
                        disabled={loadingStates[`pdf-${scheme.id}`]}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          isDarkMode
                            ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {loadingStates[`pdf-${scheme.id}`] ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Download size={16} />
                        )}
                        <span className="hidden sm:inline">PDF</span>
                      </motion.button>

                      {/* Why Eligible Button */}
                      {scheme.eligibilityScore !== undefined && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleExplainEligibility(scheme)}
                          disabled={loadingStates[`explain-${scheme.id}`]}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            isDarkMode
                              ? 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          }`}
                        >
                          {loadingStates[`explain-${scheme.id}`] ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <HelpCircle size={16} />
                          )}
                          <span className="hidden sm:inline">Why Eligible?</span>
                        </motion.button>
                      )}
                    </div>

                    {/* Fallback Warning */}
                    {!hasApplicationLink && (
                      <div className={`flex items-center gap-2 p-2 rounded mt-3 ${isDarkMode ? 'bg-yellow-900/20' : 'bg-yellow-50'}`}>
                        <AlertCircle size={14} className="text-yellow-600" />
                        <span className={`text-xs ${isDarkMode ? 'text-yellow-200' : 'text-yellow-800'}`}>
                          Application link not available. Visit official website manually.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Apply Button */}
                  <motion.button
                    whileHover={isActive && hasApplicationLink ? { scale: 1.05 } : {}}
                    whileTap={isActive && hasApplicationLink ? { scale: 0.95 } : {}}
                    onClick={() => handleApply(scheme)}
                    disabled={!isActive || isApplied}
                    className={`ml-4 px-4 py-2 rounded-lg font-semibold text-sm transition-all flex-shrink-0 flex items-center gap-2 ${
                      isApplied
                        ? 'bg-green-600 text-white cursor-not-allowed'
                        : !isActive
                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <CheckCircle2 size={16} />
                        Applied
                      </>
                    ) : !isActive ? (
                      'Inactive'
                    ) : (
                      <>
                        <ExternalLink size={16} />
                        Apply Now
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredSchemes.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`text-center py-12 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
          >
            <p className={`font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-900'}`}>
              No schemes found matching your criteria
            </p>
            <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Try adjusting your search or category filters
            </p>
          </motion.div>
        )}
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`mt-8 p-4 rounded-xl border ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-blue-50 border-blue-200'}`}
      >
        <p className={`text-sm font-semibold ${isDarkMode ? 'text-gray-200' : 'text-blue-900'}`}>
          You have applied to <span className="text-lg text-primary-600">{appliedSchemes.length}</span> scheme{appliedSchemes.length !== 1 ? 's' : ''}. 
          <span className={`ml-2 ${isDarkMode ? 'text-gray-400' : 'text-blue-700'}`}>
            Applying to multiple schemes increases your approval chances.
          </span>
        </p>
      </motion.div>
    </motion.div>
  );
}
