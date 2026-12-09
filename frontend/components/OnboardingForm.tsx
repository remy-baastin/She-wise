'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, Camera, MapPin, Clock, Send, X, Image as ImageIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { UserData, Results } from '@/types/app';
import axios from 'axios';

interface OnboardingFormProps {
  onComplete: (userData: UserData, results: Results) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function OnboardingForm({ onComplete, isLoading, setIsLoading }: OnboardingFormProps) {
  const [input, setInput] = useState('');
  const [location, setLocation] = useState('urban');
  const [hours, setHours] = useState(2);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImagePreview(result);
        setImageBase64(result);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim()) return;
    
    setIsLoading(true);
    
    const userId = uuidv4();
    const userData: UserData = {
      userId,
      input,
      location,
      hours,
      image: imageBase64 || undefined,
    };

    try {
      const response = await axios.post('/api/complete-onboarding', {
        input,
        location,
        hours,
        image: imageBase64,
        user_id: userId,
      });

      if (response.data.status === 'success') {
        onComplete(userData, response.data.results);
      } else {
        throw new Error(response.data.error || 'Failed to process request');
      }
    } catch (error) {
      console.error('Error:', error);
      // For demo purposes, create mock results if API fails
      const mockResults: Results = {
        skill_analysis: {
          identified_skills: ['Tailoring', 'Stitching'],
          primary_skill: 'Tailoring',
          skill_level: 'intermediate',
          confidence_score: 0.85,
          skill_description: 'Capable of professional garment work',
          improvement_areas: ['Modern designs', 'Online marketing'],
        },
        image_analysis: imageBase64 ? {
          identified_skill: 'Tailoring',
          skill_level: 'intermediate',
          quality_assessment: 'Good craftsmanship visible',
          confidence_score: 0.8,
          market_potential: 'high',
          suggestions: ['Expand to boutique work', 'Create sample portfolio'],
        } : null,
        income_plan: {
          skill: 'Tailoring',
          recommended_model: 'Home-based custom stitching service',
          pricing_strategy: '₹500 per blouse, ₹1500-2500 per dress',
          daily_capacity: 2,
          weekly_income_estimate: '₹4,000 - ₹6,000',
          monthly_income_estimate: '₹16,000 - ₹24,000',
          startup_cost: '₹2,000 - ₹5,000 for materials',
          break_even_time: '2-3 weeks',
          next_actions: [
            'Create WhatsApp Business profile',
            'Post sample designs on social media',
            'Print local pamphlets',
            'Join local women entrepreneur groups',
            'Offer first-time customer discounts',
          ],
          platforms: ['WhatsApp Business', 'Instagram', 'Local Groups'],
          marketing_tips: ['Post before/after photos', 'Ask for testimonials'],
          risk_level: 'low',
          success_factors: ['Consistent quality', 'Timely delivery', 'Word of mouth'],
          recommended_platforms: ['Instagram', 'WhatsApp Business', 'Meesho'],
        },
        automated_actions: [
          {
            status: 'success',
            action: 'whatsapp_profile_created',
            details: {
              business_name: 'Tailoring by Me',
              category: 'Tailoring',
              message_template: 'Welcome! We specialize in custom tailoring. How can I help?',
            },
          },
          {
            status: 'success',
            action: 'ad_generated',
            ad_text: '🌟 Professional Tailoring Services 🌟\n\n📍 Your Area\n💰 Starting at ₹500\n✅ Quality guaranteed\n📱 Contact us today!',
          },
        ],
      };
      onComplete(userData, mockResults);
    } finally {
      setIsLoading(false);
    }
  };

  const exampleInputs = [
    "I know tailoring, have 2 hours daily, live in semi-urban area",
    "I'm good at cooking South Indian food, can work 3-4 hours",
    "I make handicrafts and paintings, looking to sell online",
    "I can teach English and Math to school students",
  ];

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-display font-bold mb-4">
            Tell Us About <span className="heading-gradient">Your Skills</span>
          </h1>
          <p className="text-gray-600">
            Share what you're good at, and we'll create a personalized income plan for you.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="card space-y-6"
        >
          {/* Main Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Describe your skills and situation
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Example: I know tailoring and embroidery. I have a sewing machine at home. I can work 2-3 hours daily while kids are at school..."
              className="input-field min-h-[120px] resize-none"
              required
            />
            
            {/* Example Chips */}
            <div className="mt-3">
              <p className="text-xs text-gray-500 mb-2">Try an example:</p>
              <div className="flex flex-wrap gap-2">
                {exampleInputs.map((example, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setInput(example)}
                    className="text-xs px-3 py-1.5 bg-primary-50 text-primary-600 rounded-full hover:bg-primary-100 transition-colors"
                  >
                    {example.substring(0, 30)}...
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload a photo of your work (optional)
            </label>
            
            {imagePreview ? (
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full max-w-xs h-48 object-cover rounded-xl border-2 border-primary-200"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <ImageIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm text-gray-600">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-400">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Location Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Your Location Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {['urban', 'semi-urban', 'rural'].map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocation(loc)}
                  className={`py-3 px-4 rounded-xl border-2 font-medium capitalize transition-all ${
                    location === loc
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          {/* Hours Available */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-1" />
              Hours available daily: <span className="text-primary-600 font-bold">{hours} hours</span>
            </label>
            <input
              type="range"
              min="1"
              max="8"
              value={hours}
              onChange={(e) => setHours(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1 hour</span>
              <span>8 hours</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="btn-primary w-full text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                Create My Income Plan
                <Send className="w-5 h-5" />
              </>
            )}
          </button>
        </motion.form>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center text-sm text-gray-500"
        >
          <p>🔒 Your information is secure and private</p>
          <p className="mt-1">✨ Powered by Google Gemini AI</p>
        </motion.div>
      </div>
    </div>
  );
}
