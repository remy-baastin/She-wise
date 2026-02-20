'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileCheck, 
  Clock, 
  CheckCircle, 
  XCircle, 
  FileText,
  ChevronDown,
  TrendingUp,
  Calendar
} from 'lucide-react';

interface TrackedApplication {
  schemeId: string;
  schemeName: string;
  category: string;
  status: 'Not Applied' | 'Applied' | 'Under Review' | 'Approved' | 'Rejected';
  maxLoan?: string;
  lastUpdated: string;
  appliedDate?: string;
}

interface ApplicationTrackerPanelProps {
  userId: string;
}

const statusConfig = {
  'Not Applied': {
    icon: FileText,
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    borderColor: 'border-gray-300',
    step: 0
  },
  'Applied': {
    icon: FileCheck,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    borderColor: 'border-blue-300',
    step: 1
  },
  'Under Review': {
    icon: Clock,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-300',
    step: 2
  },
  'Approved': {
    icon: CheckCircle,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-300',
    step: 3
  },
  'Rejected': {
    icon: XCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300',
    step: 3
  }
};

// Helper function to calculate progress percentage
function getProgressPercentage(status: TrackedApplication['status']) {
  const config = statusConfig[status];
  if (status === 'Rejected') return 100;
  return (config.step / 3) * 100;
}

export default function ApplicationTrackerPanel({ userId }: ApplicationTrackerPanelProps) {
  const [trackedApplications, setTrackedApplications] = useState<TrackedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchTrackedApplications();
  }, [userId]);

  const fetchTrackedApplications = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/applications/tracking/${userId}`);
      const data = await response.json();
      
      if (data.status === 'success') {
        setTrackedApplications(data.applications || []);
      }
    } catch (error) {
      console.error('Error fetching tracked applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (schemeId: string, newStatus: TrackedApplication['status']) => {
    setUpdatingId(schemeId);
    
    try {
      const response = await fetch('/api/applications/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          schemeId,
          status: newStatus
        })
      });
      
      if (response.ok) {
        setTrackedApplications(prev =>
          prev.map(app =>
            app.schemeId === schemeId
              ? { ...app, status: newStatus, lastUpdated: new Date().toISOString() }
              : app
          )
        );
      }
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (trackedApplications.length === 0) {
    return (
      <div className="text-center py-12">
        <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Applications Tracked</h3>
        <p className="text-gray-500">
          Start tracking your scheme applications to monitor their progress
        </p>
      </div>
    );
  }

  const groupedApplications = {
    active: trackedApplications.filter(
      app => !['Approved', 'Rejected'].includes(app.status)
    ),
    completed: trackedApplications.filter(
      app => ['Approved', 'Rejected'].includes(app.status)
    )
  };

  return (
    <div className="space-y-8">
      {/* Active Applications */}
      {groupedApplications.active.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-6 h-6 text-purple-600" />
            Active Applications
            <span className="text-sm font-normal text-gray-500">
              ({groupedApplications.active.length})
            </span>
          </h2>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {groupedApplications.active.map((app, index) => (
                <ApplicationCard
                  key={app.schemeId}
                  application={app}
                  index={index}
                  isUpdating={updatingId === app.schemeId}
                  onStatusUpdate={handleStatusUpdate}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Completed Applications */}
      {groupedApplications.completed.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-green-600" />
            Completed Applications
            <span className="text-sm font-normal text-gray-500">
              ({groupedApplications.completed.length})
            </span>
          </h2>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {groupedApplications.completed.map((app, index) => (
                <ApplicationCard
                  key={app.schemeId}
                  application={app}
                  index={index}
                  isUpdating={updatingId === app.schemeId}
                  onStatusUpdate={handleStatusUpdate}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

// Separate component for application card
function ApplicationCard({
  application,
  index,
  isUpdating,
  onStatusUpdate
}: {
  application: TrackedApplication;
  index: number;
  isUpdating: boolean;
  onStatusUpdate: (schemeId: string, status: TrackedApplication['status']) => void;
}) {
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  
  const config = statusConfig[application.status];
  const StatusIcon = config.icon;
  const progressPercentage = getProgressPercentage(application.status);

  const statuses: TrackedApplication['status'][] = [
    'Not Applied',
    'Applied',
    'Under Review',
    'Approved',
    'Rejected'
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
    >
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800 mb-1">
              {application.schemeName}
            </h3>
            <p className="text-sm text-gray-500">{application.category}</p>
            {application.maxLoan && (
              <p className="text-sm text-purple-600 font-semibold mt-1">
                Max Loan: {application.maxLoan}
              </p>
            )}
          </div>

          {/* Status Badge */}
          <div className="relative">
            <button
              onClick={() => setShowStatusDropdown(!showStatusDropdown)}
              disabled={isUpdating}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 
                        ${config.borderColor} ${config.bgColor} ${config.color} 
                        font-semibold text-sm transition-all hover:scale-105
                        disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <StatusIcon className="w-4 h-4" />
              {application.status}
              <ChevronDown className={`w-4 h-4 transition-transform ${showStatusDropdown ? 'rotate-180' : ''}`} />
            </button>

            {/* Status Dropdown */}
            <AnimatePresence>
              {showStatusDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-10 overflow-hidden"
                >
                  {statuses.map((status) => {
                    const statusConf = statusConfig[status];
                    const StatusIconDropdown = statusConf.icon;
                    
                    return (
                      <button
                        key={status}
                        onClick={() => {
                          onStatusUpdate(application.schemeId, status);
                          setShowStatusDropdown(false);
                        }}
                        className={`w-full flex items-center gap-2 px-4 py-3 text-left 
                                  hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0
                                  ${status === application.status ? 'bg-purple-50' : ''}`}
                      >
                        <StatusIconDropdown className={`w-4 h-4 ${statusConf.color}`} />
                        <span className="text-sm font-medium text-gray-700">{status}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
            <span>Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className={`h-full ${application.status === 'Rejected' ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-pink-500'}`}
            />
          </div>
        </div>

        {/* Timeline Steps */}
        <div className="flex items-center justify-between relative">
          {/* Connection Line */}
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
          
          {['Not Applied', 'Applied', 'Under Review', application.status === 'Rejected' ? 'Rejected' : 'Approved'].map((step, idx) => {
            const stepConfig = statusConfig[step as keyof typeof statusConfig];
            const StepIcon = stepConfig.icon;
            const isComplete = statusConfig[application.status].step >= idx;
            
            return (
              <div key={step} className="flex flex-col items-center gap-1 flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all
                            ${isComplete ? stepConfig.bgColor : 'bg-gray-100'}
                            ${isComplete ? 'scale-110' : 'scale-100'}`}
                >
                  <StepIcon className={`w-4 h-4 ${isComplete ? stepConfig.color : 'text-gray-400'}`} />
                </div>
                <span className={`text-xs font-medium ${isComplete ? 'text-gray-700' : 'text-gray-400'} hidden sm:block text-center`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>

        {/* Last Updated */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5" />
          Last updated: {new Date(application.lastUpdated).toLocaleString()}
        </div>
      </div>
    </motion.div>
  );
}
