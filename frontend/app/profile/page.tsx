'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { 
  User, MapPin, GraduationCap, Briefcase, Smartphone, IndianRupee, 
  Clock, Users, TrendingUp, DollarSign, Home, Wifi, Target, 
  ChevronDown, ChevronUp, Save, ArrowRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { getSavedLanguage } from '@/lib/i18n';

interface ProfileData {
  // Basic Info
  name: string;
  age: number;
  gender: string;
  locationType: string;
  education: string;
  experience: number;
  digitalLiteracy: number;
  capital: number;
  workHours: number;
  
  // Skills & Work Info
  skills: string;
  currentWork: string;
  
  // Advanced Info
  familySupport: string;
  riskTolerance: string;
  monthlyIncome: number;
  existingLoan: string;
  shopSpaceAvailable: boolean;
  internetQuality: string;
  targetCustomers: string;
  businessStage: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    age: 25,
    gender: 'female',
    locationType: 'urban',
    education: 'high-school',
    experience: 0,
    digitalLiteracy: 50,
    capital: 0,
    workHours: 4,
    skills: '',
    currentWork: '',
    familySupport: 'supportive',
    riskTolerance: 'medium',
    monthlyIncome: 0,
    existingLoan: 'no',
    shopSpaceAvailable: false,
    internetQuality: 'good',
    targetCustomers: 'local',
    businessStage: 'idea'
  });

  // Load profile from localStorage on mount and set language
  useEffect(() => {
    const savedProfile = localStorage.getItem('she_agent_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    
    // Load saved language
    const savedLang = getSavedLanguage();
    i18n.changeLanguage(savedLang);
  }, [i18n]);

  const handleChange = (field: keyof ProfileData, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Save to localStorage
    localStorage.setItem('she_agent_profile', JSON.stringify(profile));
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSaving(false);
    alert('Profile saved successfully!');
  };

  const handleContinueToDashboard = () => {
    handleSave();
    setTimeout(() => router.push('/dashboard'), 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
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
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl p-8"
        >
          {/* Page Header */}
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Create Your Profile
            </h2>
            <p className="text-gray-600">
              Tell us about yourself to get personalized business recommendations
            </p>
          </div>

          {/* Basic Information Section */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age *
                </label>
                <input
                  type="number"
                  value={profile.age}
                  onChange={(e) => handleChange('age', parseInt(e.target.value))}
                  min="18"
                  max="70"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender *
                </label>
                <select
                  value={profile.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="transgender">Transgender</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>

              {/* Location Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Location Type *
                </label>
                <select
                  value={profile.locationType}
                  onChange={(e) => handleChange('locationType', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="urban">Urban (City)</option>
                  <option value="semi-urban">Semi-Urban (Town)</option>
                  <option value="rural">Rural (Village)</option>
                </select>
              </div>

              {/* Education */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  Education Level
                </label>
                <select
                  value={profile.education}
                  onChange={(e) => handleChange('education', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="below-10th">Below 10th</option>
                  <option value="10th-pass">10th Pass</option>
                  <option value="12th-pass">12th Pass</option>
                  <option value="graduate">Graduate</option>
                  <option value="post-graduate">Post Graduate</option>
                </select>
              </div>

              {/* Experience */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  Work Experience (years)
                </label>
                <input
                  type="number"
                  value={profile.experience}
                  onChange={(e) => handleChange('experience', parseInt(e.target.value))}
                  min="0"
                  max="50"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Capital */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <IndianRupee className="w-4 h-4" />
                  Available Capital (₹)
                </label>
                <input
                  type="number"
                  value={profile.capital}
                  onChange={(e) => handleChange('capital', parseInt(e.target.value))}
                  min="0"
                  step="1000"
                  placeholder="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Work Hours */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Available Work Hours/Day
                </label>
                <input
                  type="number"
                  value={profile.workHours}
                  onChange={(e) => handleChange('workHours', parseInt(e.target.value))}
                  min="1"
                  max="16"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Digital Literacy Slider */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Smartphone className="w-4 h-4" />
                Digital Literacy Level: {profile.digitalLiteracy}%
              </label>
              <input
                type="range"
                value={profile.digitalLiteracy}
                onChange={(e) => handleChange('digitalLiteracy', parseInt(e.target.value))}
                min="0"
                max="100"
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Beginner</span>
                <span>Intermediate</span>
                <span>Advanced</span>
              </div>
            </div>
          </div>

          {/* Skills & Work Information Section */}
          <div className="mb-8 p-6 bg-purple-50 rounded-xl">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              {t('profile.skillsWorkInfo')}
            </h3>
            
            <div className="space-y-6">
              {/* Skills */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('profile.skills')} *
                </label>
                <textarea
                  value={profile.skills}
                  onChange={(e) => handleChange('skills', e.target.value)}
                  placeholder={t('profile.skillsPlaceholder')}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('profile.skillsHint')}
                </p>
              </div>

              {/* Current Work */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('profile.currentWork')} *
                </label>
                <textarea
                  value={profile.currentWork}
                  onChange={(e) => handleChange('currentWork', e.target.value)}
                  placeholder={t('profile.currentWorkPlaceholder')}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {t('profile.currentWorkHint')}
                </p>
              </div>
            </div>
          </div>

          {/* Advanced Section Toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-700 flex items-center justify-center gap-2 transition-colors mb-6"
          >
            {showAdvanced ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            {showAdvanced ? t('profile.hideAdvanced') : t('profile.showAdvanced')}
          </button>

          {/* Advanced Information Section */}
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                Advanced Details
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Family Support */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    Family Support Level
                  </label>
                  <select
                    value={profile.familySupport}
                    onChange={(e) => handleChange('familySupport', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="very-supportive">Very Supportive</option>
                    <option value="supportive">Supportive</option>
                    <option value="neutral">Neutral</option>
                    <option value="not-supportive">Not Supportive</option>
                  </select>
                </div>

                {/* Risk Tolerance */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    Risk Tolerance
                  </label>
                  <select
                    value={profile.riskTolerance}
                    onChange={(e) => handleChange('riskTolerance', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="low">Low - Prefer safe options</option>
                    <option value="medium">Medium - Balanced approach</option>
                    <option value="high">High - Ready for challenges</option>
                  </select>
                </div>

                {/* Monthly Income */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    Current Monthly Income (₹)
                  </label>
                  <input
                    type="number"
                    value={profile.monthlyIncome}
                    onChange={(e) => handleChange('monthlyIncome', parseInt(e.target.value))}
                    min="0"
                    step="1000"
                    placeholder="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                {/* Existing Loan */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Existing Loan Status
                  </label>
                  <select
                    value={profile.existingLoan}
                    onChange={(e) => handleChange('existingLoan', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="no">No Existing Loan</option>
                    <option value="yes-small">Yes - Small Amount</option>
                    <option value="yes-medium">Yes - Medium Amount</option>
                    <option value="yes-large">Yes - Large Amount</option>
                  </select>
                </div>

                {/* Internet Quality */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <Wifi className="w-4 h-4" />
                    Internet Connection Quality
                  </label>
                  <select
                    value={profile.internetQuality}
                    onChange={(e) => handleChange('internetQuality', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="excellent">Excellent - High Speed</option>
                    <option value="good">Good - Stable</option>
                    <option value="average">Average - Sometimes Slow</option>
                    <option value="poor">Poor - Unreliable</option>
                  </select>
                </div>

                {/* Target Customers */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <Target className="w-4 h-4" />
                    Target Customers
                  </label>
                  <select
                    value={profile.targetCustomers}
                    onChange={(e) => handleChange('targetCustomers', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="local">Local Community</option>
                    <option value="city">City-wide</option>
                    <option value="online">Online Customers</option>
                    <option value="both">Both Local & Online</option>
                  </select>
                </div>

                {/* Business Stage */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Stage
                  </label>
                  <select
                    value={profile.businessStage}
                    onChange={(e) => handleChange('businessStage', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="idea">Just an Idea</option>
                    <option value="planning">Planning Stage</option>
                    <option value="starting">Just Started</option>
                    <option value="running">Already Running</option>
                    <option value="scaling">Looking to Scale</option>
                  </select>
                </div>

                {/* Shop Space Available */}
                <div className="md:col-span-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profile.shopSpaceAvailable}
                      onChange={(e) => handleChange('shopSpaceAvailable', e.target.checked)}
                      className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                    />
                    <span className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Home className="w-4 h-4" />
                      I have shop/workspace available
                    </span>
                  </label>
                </div>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleSave}
              disabled={isSaving || !profile.name}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-4 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
            
            <button
              onClick={handleContinueToDashboard}
              disabled={!profile.name}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue to Dashboard
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {!profile.name && (
            <p className="text-center text-sm text-red-500 mt-4">
              * Please enter your name to continue
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
