'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import OnboardingForm from '@/components/OnboardingForm';
import ResultsDashboard from '@/components/ResultsDashboard';
import MentorChat from '@/components/MentorChat';
import Footer from '@/components/Footer';

export type AppState = 'home' | 'onboarding' | 'results' | 'mentor';

export interface UserData {
  userId: string;
  input: string;
  location: string;
  hours: number;
  image?: string;
}

export interface Results {
  skill_analysis: any;
  image_analysis: any;
  income_plan: any;
  automated_actions: any[];
}

export default function Home() {
  const [appState, setAppState] = useState<AppState>('home');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [results, setResults] = useState<Results | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartJourney = () => {
    setAppState('onboarding');
  };

  const handleOnboardingComplete = (data: UserData, resultData: Results) => {
    setUserData(data);
    setResults(resultData);
    setAppState('results');
  };

  const handleOpenMentor = () => {
    setAppState('mentor');
  };

  const handleBackToResults = () => {
    setAppState('results');
  };

  const handleBackToHome = () => {
    setAppState('home');
    setUserData(null);
    setResults(null);
  };

  return (
    <main className="min-h-screen">
      <Header 
        appState={appState} 
        onBackToHome={handleBackToHome}
        onBackToResults={handleBackToResults}
      />
      
      <AnimatePresence mode="wait">
        {appState === 'home' && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Hero onStartJourney={handleStartJourney} />
          </motion.div>
        )}

        {appState === 'onboarding' && (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <OnboardingForm 
              onComplete={handleOnboardingComplete}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </motion.div>
        )}

        {appState === 'results' && results && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
          >
            <ResultsDashboard 
              results={results} 
              userData={userData!}
              onOpenMentor={handleOpenMentor}
            />
          </motion.div>
        )}

        {appState === 'mentor' && (
          <motion.div
            key="mentor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <MentorChat 
              userData={userData!}
              results={results!}
              onBack={handleBackToResults}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 flex flex-col items-center gap-4 max-w-sm mx-4">
            <div className="spinner"></div>
            <p className="text-lg font-medium text-gray-700">Analyzing your skills...</p>
            <p className="text-sm text-gray-500 text-center">
              Our AI is creating your personalized income plan
            </p>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
