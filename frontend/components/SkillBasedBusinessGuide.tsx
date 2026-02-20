'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronDown, ChevronUp, AlertCircle, CheckCircle, 
  Lightbulb, Clock, Users, TrendingUp, Target, BookOpen,
  Briefcase, Utensils, Scissors, GraduationCap, Palette
} from 'lucide-react';

interface BusinessGuidanceProps {
  profile: any;
}

export default function SkillBasedBusinessGuide({ profile }: BusinessGuidanceProps) {
  const [guidance, setGuidance] = useState<any>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>('stage1');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBusinessGuidance();
  }, [profile]);

  const fetchBusinessGuidance = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/business-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile })
      });

      const data = await response.json();
      if (data.status === 'success') {
        setGuidance(data.guidance);
      }
    } catch (error) {
      console.error('Error fetching guidance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !guidance) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const getSkillIcon = () => {
    const skill = guidance.skill.toLowerCase();
    if (skill.includes('cook') || skill.includes('food')) return <Utensils className="w-6 h-6" />;
    if (skill.includes('tailor') || skill.includes('stitch')) return <Scissors className="w-6 h-6" />;
    if (skill.includes('teach')) return <GraduationCap className="w-6 h-6" />;
    if (skill.includes('craft') || skill.includes('art')) return <Palette className="w-6 h-6" />;
    return <Briefcase className="w-6 h-6" />;
  };

  const roadmapStages = [
    { key: 'stage1_preparation', title: guidance.roadmap?.stage1_preparation?.title },
    { key: 'stage2_setup', title: guidance.roadmap?.stage2_setup?.title },
    { key: 'stage3_launch', title: guidance.roadmap?.stage3_launch?.title },
    { key: 'stage4_growth', title: guidance.roadmap?.stage4_growth?.title }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-white/20 rounded-lg">
            {getSkillIcon()}
          </div>
          <div>
            <h2 className="text-3xl font-bold">Step-By-Step Business Guide</h2>
            <p className="text-blue-100">Your personalized roadmap to start earning from home</p>
          </div>
        </div>
      </motion.div>

      {/* Income & Expense Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-md p-4"
        >
          <div className="text-sm text-gray-600 mb-2">Daily Income</div>
          <div className="text-2xl font-bold text-green-600">
            {guidance.incomeEstimate?.daily || '₹300-500'}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-md p-4"
        >
          <div className="text-sm text-gray-600 mb-2">Monthly Income</div>
          <div className="text-2xl font-bold text-green-600">
            {guidance.incomeEstimate?.monthly || '₹9,000-15,000'}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-md p-4"
        >
          <div className="text-sm text-gray-600 mb-2">Monthly Expenses</div>
          <div className="text-2xl font-bold text-orange-600">
            {guidance.monthlyExpenses?.total || '₹4,200-6,900'}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-md p-4"
        >
          <div className="text-sm text-gray-600 mb-2">Expected Profit</div>
          <div className="text-2xl font-bold text-blue-600">
            {guidance.expectedProfit?.monthly || '₹4,800-10,800'}
          </div>
        </motion.div>
      </div>

      {/* Stage-by-Stage Roadmap */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
          <h3 className="text-2xl font-bold flex items-center gap-2">
            <Lightbulb className="w-6 h-6" />
            Your Roadmap to Success
          </h3>
          <p className="text-purple-100 mt-1">Follow these 4 stages to build your business</p>
        </div>

        <div className="p-6 space-y-4">
          {roadmapStages.map((stage, index) => {
            const stageData = guidance.roadmap[stage.key];
            const isExpanded = expandedSection === stage.key;

            return (
              <motion.div
                key={stage.key}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 * index }}
              >
                <button
                  onClick={() => setExpandedSection(isExpanded ? null : stage.key)}
                  className="w-full text-left bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200 rounded-xl p-4 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-full font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{stageData?.title}</h4>
                        <p className="text-sm text-gray-600">
                          {stageData?.tasks?.length || 0} key tasks to complete
                        </p>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-purple-600" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-3 ml-14 space-y-2 border-l-2 border-purple-300 pl-4"
                  >
                    {stageData?.tasks?.map((task: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-3 py-2">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-700">{task}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Daily Workflow */}
      {guidance.dailyWorkflow && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-600" />
            Your Daily Schedule
          </h3>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Morning */}
            <div className="p-4 bg-amber-50 rounded-xl">
              <h4 className="font-bold text-amber-900 mb-3 flex items-center gap-2">
                <span className="text-2xl">🌅</span> Morning
              </h4>
              <ul className="space-y-2 text-sm text-amber-800">
                {guidance.dailyWorkflow.morning?.map((task: string, idx: number) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-amber-600">▪</span> {task}
                  </li>
                ))}
              </ul>
            </div>

            {/* Afternoon */}
            <div className="p-4 bg-orange-50 rounded-xl">
              <h4 className="font-bold text-orange-900 mb-3 flex items-center gap-2">
                <span className="text-2xl">☀️</span> Afternoon
              </h4>
              <ul className="space-y-2 text-sm text-orange-800">
                {guidance.dailyWorkflow.afternoon?.map((task: string, idx: number) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-orange-600">▪</span> {task}
                  </li>
                ))}
              </ul>
            </div>

            {/* Evening */}
            <div className="p-4 bg-purple-50 rounded-xl">
              <h4 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                <span className="text-2xl">🌙</span> Evening
              </h4>
              <ul className="space-y-2 text-sm text-purple-800">
                {guidance.dailyWorkflow.evening?.map((task: string, idx: number) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-purple-600">▪</span> {task}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}

      {/* Common Problems & Solutions */}
      {guidance.commonProblems && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-red-600" />
            Common Problems & Solutions
          </h3>

          <div className="space-y-4">
            {guidance.commonProblems.map((item: any, idx: number) => (
              <div key={idx} className="p-4 border border-red-200 bg-red-50 rounded-xl">
                <h4 className="font-bold text-red-700 mb-2">❌ {item.problem}</h4>
                <p className="text-red-600 mb-2">✅ {item.solution}</p>
                <p className="text-xs text-red-500 italic">💡 Tip: {item.tip}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Skills to Improve */}
      {guidance.skillsToImprove && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-600" />
            Skills to Develop
          </h3>

          <div className="space-y-3">
            {guidance.skillsToImprove.map((skill: any, idx: number) => (
              <div key={idx} className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-600">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-blue-900">{skill.skill}</h4>
                    <p className="text-sm text-blue-700 mt-1">{skill.resources}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    skill.importance === 'HIGH' ? 'bg-red-200 text-red-800' :
                    skill.importance === 'MEDIUM' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-green-200 text-green-800'
                  }`}>
                    {skill.importance}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Target Customers */}
      {guidance.targetCustomers && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-6 h-6 text-green-600" />
            Who Are Your Customers?
          </h3>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Primary Customers:</h4>
              <p className="text-gray-700 bg-green-50 p-3 rounded-lg text-sm">
                {guidance.targetCustomers.primary}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Secondary Customers:</h4>
              <p className="text-gray-700 bg-blue-50 p-3 rounded-lg text-sm">
                {guidance.targetCustomers.secondary}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
