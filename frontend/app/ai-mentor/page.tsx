'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import { getSavedLanguage } from '@/lib/i18n';

interface Message {
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export default function AIMentorPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load saved language
    const savedLang = getSavedLanguage();
    i18n.changeLanguage(savedLang);
    
    // Load profile
    const savedProfile = localStorage.getItem('she_agent_profile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }

    // Add welcome message
    setMessages([{
      role: 'ai',
      content: `Hello! I'm your AI Business Mentor powered by Google Gemini. I'm here to help you with:\n\n✅ Business planning and strategy\n✅ Marketing and customer acquisition\n✅ Financial planning\n✅ Problem-solving and decision making\n\nWhat would you like to discuss today?`,
      timestamp: new Date()
    }]);
  }, [i18n]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Call backend API
      const response = await fetch('/api/mentor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          profile: profile,
          conversationHistory: messages.slice(-5) // Send last 5 messages for context
        })
      });

      const data = await response.json();

      const aiMessage: Message = {
        role: 'ai',
        content: data.response || "I'm here to help! Could you please rephrase your question?",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Error:', error);
      
      // Fallback response
      const fallbackMessage: Message = {
        role: 'ai',
        content: `I understand you're asking about "${input.trim()}". Let me provide some general guidance:\n\nFor ${profile?.businessStage === 'idea' ? 'starting a new business' : 'growing your business'}, I recommend:\n\n1. **Focus on your strengths** - Leverage your skills and experience\n2. **Start small** - Test your idea with minimal investment\n3. **Learn from customers** - Their feedback is invaluable\n4. **Stay consistent** - Success takes time and persistence\n\nWould you like more specific advice on any of these areas?`,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQuestions = [
    "How do I find my first customers?",
    "What's the best way to price my products?",
    "How can I market my business online?",
    "Should I take a business loan?",
    "How do I manage my time effectively?"
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 shrink-0">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AI Business Mentor</h1>
                <p className="text-sm text-gray-600">Powered by Google Gemini</p>
              </div>
            </div>
            <button
              onClick={() => router.push('/')}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back
            </button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'ai' && (
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              )}
              
              <div className={`max-w-[70%] rounded-2xl p-4 ${
                message.role === 'user' 
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                  : 'bg-white shadow-md text-gray-900'
              }`}>
                <p className="whitespace-pre-wrap">{message.content}</p>
                <p className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-purple-100' : 'text-gray-400'
                }`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {message.role === 'user' && (
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-gray-600" />
                </div>
              )}
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div className="bg-white shadow-md rounded-2xl p-4 flex items-center gap-2">
                <Loader2 className="w-5 h-5 text-purple-600 animate-spin" />
                <span className="text-gray-600">Thinking...</span>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Quick Questions (only show if no messages yet) */}
      {messages.length <= 1 && (
        <div className="px-4 py-3 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm text-gray-600 mb-3">Quick questions to get started:</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => setInput(question)}
                  className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-sm rounded-lg transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-4 py-4 shrink-0">
        <div className="max-w-4xl mx-auto flex gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={profile ? `Ask me anything, ${profile.name}!` : "Ask me anything about your business..."}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            rows={1}
            style={{ minHeight: '50px', maxHeight: '120px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="px-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-semibold"
          >
            <Send className="w-5 h-5" />
            Send
          </button>
        </div>
      </div>

      {!profile && (
        <div className="bg-yellow-50 border-t border-yellow-200 px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center gap-2 text-sm text-yellow-800">
            <Sparkles className="w-4 h-4" />
            <span>
              <strong>Tip:</strong> Create your profile to get more personalized advice!
            </span>
            <button
              onClick={() => router.push('/profile')}
              className="ml-auto text-yellow-900 font-semibold hover:underline"
            >
              Create Profile →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
