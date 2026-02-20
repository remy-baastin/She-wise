'use client';

import { motion } from 'framer-motion';
import { Sparkles, Heart, TrendingUp, Users, ArrowRight, UserCircle, LayoutDashboard, FileText, MessageCircle } from 'lucide-react';
import Link from 'next/link';

interface HeroProps {
  onStartJourney: () => void;
}

export default function Hero({ onStartJourney }: HeroProps) {
  const features = [
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'AI-Powered Analysis',
      description: 'Smart skill detection from text and images',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Income Plans',
      description: 'Personalized roadmap to earn from home',
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: 'Supportive Mentor',
      description: 'Encouraging guidance every step',
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Action Automation',
      description: 'We help you take the first steps',
    },
  ];

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Main Hero Section */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Powered by Google Gemini AI
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6"
          >
            Turn Your <span className="gradient-text-animated">Skills</span>
            <br />
            Into <span className="gradient-text-animated">Income</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-8"
          >
            An AI agent designed for women who want to earn from home. 
            Share your skills, get a personalized income plan, and start your journey today.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button
              onClick={onStartJourney}
              className="btn-primary text-lg flex items-center justify-center gap-2 group"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#how-it-works"
              className="btn-secondary text-lg"
            >
              Learn How It Works
            </a>
          </motion.div>
        </div>

        {/* Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative max-w-4xl mx-auto mb-20"
        >
          <div className="bg-gradient-to-br from-primary-100 via-white to-secondary-100 rounded-3xl p-8 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Input Card */}
              <div className="card text-center">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💬</span>
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">Tell Us Your Skills</h3>
                <p className="text-sm text-gray-500">
                  "I know tailoring, have 2 hours daily"
                </p>
              </div>

              {/* AI Processing */}
              <div className="card-gradient text-center border-2 border-primary-200">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">AI Analyzes</h3>
                <p className="text-sm text-gray-500">
                  Gemini creates your income plan
                </p>
              </div>

              {/* Output Card */}
              <div className="card text-center">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💰</span>
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">Start Earning</h3>
                <p className="text-sm text-gray-500">
                  ₹15,000-20,000/month potential
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div id="how-it-works" className="mb-20">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-display font-bold text-center mb-12"
          >
            How <span className="heading-gradient">SHE-AGENT</span> Helps You
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-xl flex items-center justify-center text-primary-600 mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Quick Action CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h2 className="text-3xl font-display font-bold text-center mb-4">
            What Would You Like to Do?
          </h2>
          <p className="text-center text-gray-600 mb-8 max-w-2xl mx-auto">
            Choose any option below to get started on your entrepreneurship journey
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link href="/profile">
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="card hover:shadow-2xl transition-all cursor-pointer bg-gradient-to-br from-purple-50 to-white border-2 border-purple-200 h-full"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center text-white mb-4 mx-auto">
                  <UserCircle className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 text-center">Create My Profile</h3>
                <p className="text-sm text-gray-600 text-center mb-4">
                  Tell us about yourself and get personalized recommendations
                </p>
                <div className="flex items-center justify-center text-purple-600 font-medium text-sm">
                  Get Started <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            </Link>

            <Link href="/dashboard">
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="card hover:shadow-2xl transition-all cursor-pointer bg-gradient-to-br from-pink-50 to-white border-2 border-pink-200 h-full"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center text-white mb-4 mx-auto">
                  <LayoutDashboard className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 text-center">Start Business Plan</h3>
                <p className="text-sm text-gray-600 text-center mb-4">
                  Get AI-powered business plan with income projections
                </p>
                <div className="flex items-center justify-center text-pink-600 font-medium text-sm">
                  View Dashboard <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            </Link>

            <Link href="/schemes">
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="card hover:shadow-2xl transition-all cursor-pointer bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200 h-full"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white mb-4 mx-auto">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 text-center">Explore Schemes</h3>
                <p className="text-sm text-gray-600 text-center mb-4">
                  Find government schemes matched to your profile
                </p>
                <div className="flex items-center justify-center text-blue-600 font-medium text-sm">
                  Browse Schemes <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            </Link>

            <Link href="/ai-mentor">
              <motion.div
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="card hover:shadow-2xl transition-all cursor-pointer bg-gradient-to-br from-green-50 to-white border-2 border-green-200 h-full"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center text-white mb-4 mx-auto">
                  <MessageCircle className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 mb-2 text-center">Talk to AI Mentor</h3>
                <p className="text-sm text-gray-600 text-center mb-4">
                  Get personalized guidance from our AI business mentor
                </p>
                <div className="flex items-center justify-center text-green-600 font-medium text-sm">
                  Start Chat <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {/* Skills Showcase */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-2xl font-display font-bold mb-8">
            Skills We Help Monetize
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {['Tailoring', 'Cooking', 'Handicrafts', 'Teaching', 'Beauty Services', 
              'Art & Painting', 'Baking', 'Mehendi', 'Embroidery', 'Photography'].map((skill) => (
              <span
                key={skill}
                className="px-4 py-2 bg-white rounded-full shadow-md text-gray-700 hover:shadow-lg hover:scale-105 transition-all cursor-default"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-3xl p-8 sm:p-12 text-center text-white"
        >
          <h2 className="text-3xl font-display font-bold mb-4">
            Ready to Start Earning?
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
            Join thousands of women who have transformed their skills into sustainable income streams.
          </p>
          <button
            onClick={onStartJourney}
            className="bg-white text-primary-600 font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 text-lg"
          >
            Get Your Free Income Plan
          </button>
        </motion.div>
      </div>
    </div>
  );
}
