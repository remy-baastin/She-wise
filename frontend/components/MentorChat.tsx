'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, ArrowLeft, Sparkles, User } from 'lucide-react';
import { Results, UserData } from '@/types/app';
import axios from 'axios';

interface MentorChatProps {
  userData: UserData;
  results: Results;
  onBack: () => void;
}

interface Message {
  role: 'user' | 'mentor';
  content: string;
  actionItems?: string[];
  encouragement?: string;
  additionalTips?: string[];
}

export default function MentorChat({ userData, results, onBack }: MentorChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'mentor',
      content: `Hello! 👋 I'm your AI business mentor. I see you're skilled in ${results.income_plan?.skill || 'your craft'}. I'm here to answer any questions about your income plan, pricing, or next steps. How can I help you today?`,
      encouragement: 'Remember, every successful entrepreneur started exactly where you are now!',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const quickQuestions = [
    "Is my pricing okay?",
    "How do I find customers?",
    "What if I fail?",
    "How to manage time?",
    "Tips for first order?",
  ];

  const handleSend = async (text?: string) => {
    const question = text || input;
    if (!question.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: question };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('/api/mentor-feedback', {
        question,
        user_id: userData.userId,
        context: JSON.stringify({
          skill: results.income_plan?.skill,
          plan: results.income_plan,
          userInput: userData.input,
        }),
      });

      const data = response.data;
      const mentorMessage: Message = {
        role: 'mentor',
        content: data.feedback || data.message || "I understand your concern. Let me help you with that.",
        actionItems: data.action_items,
        encouragement: data.encouragement,
        additionalTips: data.additional_tips,
      };

      setMessages((prev) => [...prev, mentorMessage]);
    } catch (error) {
      // Mock response for demo
      const mockResponses: { [key: string]: Message } = {
        'pricing': {
          role: 'mentor',
          content: `Based on your ${results.income_plan?.skill} skills and ${userData.location} location, your pricing of ${results.income_plan?.pricing_strategy} is competitive. You could even charge 10-15% more as you build reputation!`,
          actionItems: ['Start with competitive pricing', 'Increase by 10% after 10 orders', 'Offer premium options'],
          encouragement: "Your skills are valuable - don't undersell yourself!",
        },
        'customers': {
          role: 'mentor',
          content: "Finding customers is easier than you think! Start with people you know - friends, family, neighbors. Ask them to spread the word. Social media is also powerful for showcasing your work.",
          actionItems: ['Tell 10 friends today', 'Post on WhatsApp status', 'Join local Facebook groups', 'Ask for referrals after each order'],
          encouragement: "Your first customer is just a conversation away! 💪",
        },
        'fail': {
          role: 'mentor',
          content: "Failure is just a stepping stone to success! Many successful businesswomen faced setbacks before succeeding. Start small, learn from each experience, and keep going.",
          actionItems: ['Start with small orders', 'Learn from feedback', 'Keep expenses low initially'],
          encouragement: "Every expert was once a beginner. You've got this! 🌟",
        },
        'default': {
          role: 'mentor',
          content: "That's a great question! Focus on taking one small step at a time. Remember, consistency beats perfection.",
          actionItems: ['Take action today', 'Track your progress', 'Celebrate small wins'],
          encouragement: "You're already on the right path by asking questions! Keep going! 💪",
        },
      };

      let responseKey = 'default';
      const lowerQuestion = question.toLowerCase();
      if (lowerQuestion.includes('pric')) responseKey = 'pricing';
      else if (lowerQuestion.includes('customer') || lowerQuestion.includes('find')) responseKey = 'customers';
      else if (lowerQuestion.includes('fail')) responseKey = 'fail';

      setMessages((prev) => [...prev, mockResponses[responseKey]]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-20 pb-4 px-4 sm:px-6 lg:px-8 min-h-screen flex flex-col">
      <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-4 py-4"
        >
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">AI Business Mentor</h2>
              <p className="text-sm text-gray-500">Here to guide your journey</p>
            </div>
          </div>
        </motion.div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  message.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-none'
                    : 'bg-white shadow-md rounded-bl-none'
                }`}
              >
                {message.role === 'mentor' && (
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-primary-500" />
                    <span className="text-sm font-medium text-primary-600">AI Mentor</span>
                  </div>
                )}
                
                <p className={message.role === 'user' ? 'text-white' : 'text-gray-700'}>
                  {message.content}
                </p>

                {message.actionItems && message.actionItems.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-sm font-medium text-gray-700 mb-2">Action Items:</p>
                    <ul className="space-y-1">
                      {message.actionItems.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                          <span className="text-primary-500">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {message.encouragement && (
                  <div className="mt-3 p-2 bg-accent-50 rounded-lg">
                    <p className="text-sm text-accent-700 font-medium">
                      💪 {message.encouragement}
                    </p>
                  </div>
                )}

                {message.additionalTips && message.additionalTips.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500">
                      💡 Tips: {message.additionalTips.join(' | ')}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white shadow-md rounded-2xl rounded-bl-none p-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Quick Questions */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Quick questions:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(q)}
                disabled={isLoading}
                className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:border-primary-400 hover:text-primary-600 transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask your mentor anything..."
            className="input-field flex-1"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="btn-primary px-4 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
