"""
SHE-AGENT Backend
AI Agent that Turns Skills into Income for Women from Home
Powered by Google Gemini API
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
import json
import base64
from datetime import datetime
from functools import wraps
import hashlib
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure Gemini API
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
print(f"Gemini API Key configured: {'Yes' if GEMINI_API_KEY else 'No'}")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# In-memory storage (replace with MongoDB/Firebase in production)
user_personas = {}
user_plans = {}
cached_responses = {}

# ==================== HELPER FUNCTIONS ====================

def get_cache_key(data):
    """Generate cache key for response caching"""
    return hashlib.md5(json.dumps(data, sort_keys=True).encode()).hexdigest()

# Preferred models, newest first. Google retires model names for new keys, so
# the first one this key can actually call is picked once and cached.
GEMINI_PREFERENCE = ["gemini-3.5-flash", "gemini-3-flash", "gemini-3.5-flash-lite",
                     "gemini-3-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash"]
_gemini_model_name = None


def resolve_gemini_model_name():
    """GEMINI_MODEL if set (and not 'auto'), else the best model the key can use."""
    global _gemini_model_name
    if _gemini_model_name:
        return _gemini_model_name
    wanted = (os.environ.get("GEMINI_MODEL") or "auto").strip()
    candidates = ([wanted] if wanted != "auto" else []) + GEMINI_PREFERENCE
    try:
        listed = [m.name.split("/")[-1] for m in genai.list_models()
                  if "generateContent" in getattr(m, "supported_generation_methods", [])]
        ordered = [c for c in candidates if c in listed]
        ordered += sorted((n for n in listed if "flash" in n and n not in ordered), reverse=True)
    except Exception as e:
        print(f"[gemini] could not list models: {e}")
        ordered = candidates
    for name in ordered:
        try:
            genai.GenerativeModel(name).generate_content(
                "Reply with OK", generation_config={"max_output_tokens": 8})
            _gemini_model_name = name
            print(f"[gemini] using {name}")
            return name
        except Exception as e:
            print(f"[gemini] {name} unavailable: {str(e)[:120]}")
    return None


def get_gemini_model(vision=False):
    """Gemini model for all AI features, or None if no key / no usable model."""
    if not GEMINI_API_KEY:
        return None
    name = resolve_gemini_model_name()
    return genai.GenerativeModel(name) if name else None

# ==================== MOCKED AUTOMATION FUNCTIONS ====================

def create_whatsapp_profile(user_id, business_name, skill):
    """Mock function: Create WhatsApp Business profile"""
    return {
        "status": "success",
        "action": "whatsapp_profile_created",
        "details": {
            "business_name": business_name,
            "category": skill,
            "message_template": f"Welcome to {business_name}! We specialize in {skill}. How can I help you today?"
        }
    }

def generate_ad_text(skill, pricing, location):
    """Mock function: Generate advertisement text"""
    return {
        "status": "success",
        "action": "ad_generated",
        "ad_text": f"🌟 Professional {skill} Services 🌟\n\n"
                   f"📍 Location: {location}\n"
                   f"💰 Starting at {pricing}\n"
                   f"✅ Quality guaranteed\n"
                   f"📱 Contact us today!\n\n"
                   f"#HomeBasedBusiness #{skill.replace(' ', '')} #WomenEntrepreneur"
    }

def generate_pamphlet_content(skill, services, contact):
    """Mock function: Generate pamphlet content"""
    return {
        "status": "success",
        "action": "pamphlet_generated",
        "content": {
            "headline": f"Professional {skill} Services",
            "services": services,
            "contact": contact,
            "tagline": "Quality work from the comfort of home!"
        }
    }

def save_user_plan(user_id, plan):
    """Save user's income plan"""
    user_plans[user_id] = {
        "plan": plan,
        "created_at": datetime.now().isoformat(),
        "status": "active"
    }
    return {"status": "success", "action": "plan_saved"}

def get_platform_recommendations(skill):
    """Get platform recommendations based on skill"""
    platforms = {
        "Tailoring": ["Etsy", "Instagram", "Local WhatsApp Groups", "Meesho"],
        "Cooking": ["Swiggy Homechef", "Zomato", "Instagram", "Local Catering Groups"],
        "Handicraft": ["Etsy", "Amazon Handmade", "Instagram", "Craft Bazaars"],
        "Teaching": ["Udemy", "YouTube", "WhatsApp Tutoring Groups", "Vedantu"],
        "Beauty": ["UrbanClap", "Instagram", "Local Beauty Groups", "Home Visits"],
        "Art": ["Etsy", "Instagram", "Commission Work", "Art Fairs"],
        "default": ["Instagram", "WhatsApp Business", "Facebook Marketplace", "Local Groups"]
    }
    return platforms.get(skill, platforms["default"])

# ==================== GEMINI PROMPTS ====================

SKILL_ANALYSIS_PROMPT = """You are an empowering AI assistant helping women identify and monetize their skills.

Analyze the following input and provide a detailed skill assessment:

User Input: {user_input}
Location Type: {location_type}
Available Hours: {available_hours}

Respond in JSON format:
{{
    "identified_skills": ["skill1", "skill2"],
    "primary_skill": "main skill",
    "skill_level": "beginner/intermediate/advanced",
    "confidence_score": 0.0-1.0,
    "skill_description": "brief description of capability",
    "improvement_areas": ["area1", "area2"]
}}
"""

IMAGE_ANALYSIS_PROMPT = """You are an expert at analyzing images to identify skills and craftsmanship.

Analyze this image and determine:
1. What skill does this demonstrate?
2. What is the quality/skill level (beginner/intermediate/advanced)?
3. What is the market potential?

Respond in JSON format:
{{
    "identified_skill": "skill name",
    "skill_level": "beginner/intermediate/advanced",
    "quality_assessment": "description of quality",
    "confidence_score": 0.0-1.0,
    "market_potential": "low/medium/high",
    "suggestions": ["improvement suggestion 1", "suggestion 2"]
}}
"""

INCOME_PLAN_PROMPT = """You are a business advisor helping women create income from home-based skills.

Create a personalized income plan based on:
- Skill: {skill}
- Skill Level: {skill_level}
- Location: {location}
- Available Hours Daily: {hours}
- User Context: {context}

Consider local market conditions and practical constraints.

Respond in JSON format:
{{
    "skill": "skill name",
    "recommended_model": "business model suggestion",
    "pricing_strategy": "specific pricing in INR",
    "daily_capacity": number,
    "weekly_income_estimate": "amount in INR",
    "monthly_income_estimate": "amount in INR",
    "startup_cost": "estimated initial investment",
    "break_even_time": "time to recover investment",
    "next_actions": [
        "action 1",
        "action 2",
        "action 3",
        "action 4",
        "action 5"
    ],
    "platforms": ["platform1", "platform2"],
    "marketing_tips": ["tip1", "tip2"],
    "risk_level": "low/medium/high",
    "success_factors": ["factor1", "factor2"]
}}
"""

MENTOR_FEEDBACK_PROMPT = """You are a supportive business mentor for women entrepreneurs.

User Persona: {persona}
User Question: {question}
Context: {context}

Provide helpful, encouraging, and actionable feedback. Keep response concise but complete.
Use simple language and avoid jargon. Be warm and supportive.

If the user asks about pricing, provide specific market-based suggestions.
If asking about next steps, give clear actionable items.
Always end with encouragement.

Respond in JSON format:
{{
    "feedback": "your main feedback",
    "action_items": ["action1", "action2"],
    "encouragement": "motivational message",
    "additional_tips": ["tip1", "tip2"]
}}
"""

# ==================== API ENDPOINTS ====================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "SHE-AGENT",
        "gemini_configured": bool(GEMINI_API_KEY),
        "gemini_model": _gemini_model_name
    })

@app.route('/api/analyze-skill', methods=['POST'])
def analyze_skill():
    """Analyze user's skill from text input"""
    try:
        data = request.json
        user_input = data.get('input', '')
        location_type = data.get('location', 'urban')
        available_hours = data.get('hours', 2)
        user_id = data.get('user_id', 'anonymous')
        
        # Check cache
        cache_key = get_cache_key({"type": "skill", "input": user_input})
        if cache_key in cached_responses:
            return jsonify(cached_responses[cache_key])
        
        model = get_gemini_model()
        if not model:
            return jsonify({"error": "AI is not configured: set GEMINI_API_KEY in backend/.env"}), 503
        prompt = SKILL_ANALYSIS_PROMPT.format(
            user_input=user_input,
            location_type=location_type,
            available_hours=available_hours
        )
        
        response = model.generate_content(prompt)
        
        # Parse JSON from response
        response_text = response.text
        # Clean up response if needed
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
            
        result = json.loads(response_text.strip())
        
        # Cache the response
        cached_responses[cache_key] = result
        
        return jsonify(result)
        
    except json.JSONDecodeError as e:
        return jsonify({"error": "Failed to parse AI response", "details": str(e)}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/analyze-image', methods=['POST'])
def analyze_image():
    """Analyze uploaded image to verify skill"""
    try:
        data = request.json
        image_data = data.get('image', '')  # Base64 encoded image
        user_id = data.get('user_id', 'anonymous')
        
        if not image_data:
            return jsonify({"error": "No image provided"}), 400
        
        model = get_gemini_model(vision=True)
        if not model:
            return jsonify({"error": "AI is not configured: set GEMINI_API_KEY in backend/.env"}), 503
        
        # Prepare image for Gemini
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        image_bytes = base64.b64decode(image_data)
        
        response = model.generate_content([
            IMAGE_ANALYSIS_PROMPT,
            {"mime_type": "image/jpeg", "data": image_bytes}
        ])
        
        response_text = response.text
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
            
        result = json.loads(response_text.strip())
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/generate-income-plan', methods=['POST'])
def generate_income_plan():
    """Generate personalized income plan"""
    try:
        data = request.json
        skill = data.get('skill', '')
        skill_level = data.get('skill_level', 'intermediate')
        location = data.get('location', 'urban')
        hours = data.get('hours', 2)
        context = data.get('context', '')
        user_id = data.get('user_id', 'anonymous')
        
        # Check cache
        cache_key = get_cache_key({"type": "plan", "skill": skill, "location": location})
        if cache_key in cached_responses:
            cached = cached_responses[cache_key]
            # Still save the plan even if cached
            save_user_plan(user_id, cached)
            return jsonify(cached)
        
        model = get_gemini_model()
        if not model:
            return jsonify({"error": "AI is not configured: set GEMINI_API_KEY in backend/.env"}), 503
        prompt = INCOME_PLAN_PROMPT.format(
            skill=skill,
            skill_level=skill_level,
            location=location,
            hours=hours,
            context=context
        )
        
        response = model.generate_content(prompt)
        
        response_text = response.text
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
            
        result = json.loads(response_text.strip())
        
        # Add platform recommendations
        result["recommended_platforms"] = get_platform_recommendations(skill)
        
        # Save the plan
        save_user_plan(user_id, result)
        
        # Cache the response
        cached_responses[cache_key] = result
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/execute-actions', methods=['POST'])
def execute_actions():
    """Execute automated actions based on the plan"""
    try:
        data = request.json
        user_id = data.get('user_id', 'anonymous')
        actions = data.get('actions', [])
        plan = data.get('plan', {})
        
        results = []
        
        skill = plan.get('skill', 'Service')
        pricing = plan.get('pricing_strategy', '₹500')
        location = data.get('location', 'Your Area')
        
        for action in actions:
            action_lower = action.lower()
            
            if 'whatsapp' in action_lower:
                result = create_whatsapp_profile(user_id, f"{skill} by Me", skill)
                results.append(result)
                
            elif 'ad' in action_lower or 'post' in action_lower:
                result = generate_ad_text(skill, pricing, location)
                results.append(result)
                
            elif 'pamphlet' in action_lower or 'print' in action_lower:
                result = generate_pamphlet_content(
                    skill,
                    [f"Professional {skill}", "Home delivery", "Custom orders"],
                    "Contact via WhatsApp"
                )
                results.append(result)
            else:
                results.append({
                    "status": "pending",
                    "action": action,
                    "message": "This action requires manual execution"
                })
        
        return jsonify({
            "status": "success",
            "executed_actions": results
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/mentor-feedback', methods=['POST'])
def mentor_feedback():
    """Get single-turn mentor feedback"""
    try:
        data = request.json
        question = data.get('question', '')
        user_id = data.get('user_id', 'anonymous')
        context = data.get('context', '')
        
        # Get user persona if exists
        persona = user_personas.get(user_id, {
            "language": "English",
            "tech_comfort": "beginner",
            "risk_tolerance": "low",
            "tone": "encouraging"
        })
        
        model = get_gemini_model()
        if not model:
            return jsonify({"error": "AI is not configured: set GEMINI_API_KEY in backend/.env"}), 503
        prompt = MENTOR_FEEDBACK_PROMPT.format(
            persona=json.dumps(persona),
            question=question,
            context=context
        )
        
        response = model.generate_content(prompt)
        
        response_text = response.text
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0]
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0]
            
        result = json.loads(response_text.strip())
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/mentor/chat', methods=['POST'])
def mentor_chat():
    """Handle conversational chat with AI mentor"""
    try:
        data = request.json
        message = data.get('message', '')
        profile = data.get('profile', {})
        conversation_history = data.get('conversationHistory', [])
        
        # Check if Gemini API key is configured
        if not GEMINI_API_KEY:
            return jsonify({
                "status": "error",
                "response": "⚠️ AI Mentor is not configured yet. To enable this feature, please add your Google Gemini API key to the backend/.env file.\n\n**How to get an API key:**\n1. Visit https://makersuite.google.com/app/apikey\n2. Create a free API key\n3. Add it to backend/.env as: GEMINI_API_KEY=your_key_here\n4. Restart the backend server\n\nFor now, you can use the Business Guide, Health Score, and other features!"
            }), 200
        
        model = get_gemini_model()
        if not model:
            return jsonify({"error": "AI is not configured: set GEMINI_API_KEY in backend/.env"}), 503
        
        # Build context from profile
        context = ""
        if profile:
            context = f"""
User Profile:
- Name: {profile.get('name', 'User')}
- Business Stage: {profile.get('businessStage', 'Not specified')}
- Available Capital: ₹{profile.get('capital', 0)}
- Work Hours/Day: {profile.get('workHours', 0)}
- Location: {profile.get('locationType', 'Not specified')}
- Risk Tolerance: {profile.get('riskTolerance', 'Medium')}
"""
        
        # Build conversation history
        history_context = ""
        if conversation_history:
            history_context = "\n\nRecent conversation:\n"
            for msg in conversation_history[-5:]:  # Last 5 messages
                role = "User" if msg.get('role') == 'user' else "You (AI Mentor)"
                history_context += f"{role}: {msg.get('content', '')}\n"
        
        prompt = f"""You are a supportive, encouraging AI Business Mentor for women entrepreneurs in India.

{context}

{history_context}

User's current question: {message}

Provide helpful, practical advice in a warm and encouraging tone. Include:
1. A direct answer to their question
2. 2-3 actionable next steps
3. Encouragement and positive reinforcement

Keep your response conversational, clear, and under 200 words. Use simple language that's easy to understand.
"""
        
        response = model.generate_content(prompt)
        
        return jsonify({
            "status": "success",
            "response": response.text
        })
        
    except Exception as e:
        print(f"Error in mentor chat: {str(e)}")
        return jsonify({
            "status": "error",
            "response": "I'm having trouble connecting right now. Could you please try again in a moment?"
        }), 500


@app.route('/api/business-guidance', methods=['POST'])
def get_business_guidance():
    """Generate personalized business guidance based on user profile and skills"""
    try:
        from business_guidance import generate_personalized_guidance
        
        data = request.json
        profile = data.get('profile', {})
        
        # Generate personalized guidance based on skill
        guidance = generate_personalized_guidance(profile)
        
        # Calculate additional metrics
        capital = profile.get('capital', 10000)
        location = profile.get('locationType', 'semi-urban')
        risk_tolerance = profile.get('riskTolerance', 'medium')
        
        # Health score calculation
        health_score = calculate_business_health_score({
            'capital': capital,
            'location': location,
            'skill': guidance.get('skill', 'General'),
            'risk_tolerance': risk_tolerance
        })
        
        guidance['healthScore'] = health_score
        
        return jsonify({
            "status": "success",
            "guidance": guidance,
            "generated_at": datetime.now().isoformat()
        })
        
    except Exception as e:
        print(f"Error generating business guidance: {str(e)}")
        return jsonify({
            "status": "error",
            "message": "Could not generate guidance"
        }), 500


def calculate_business_health_score(profile):
    """Calculate business health score based on profile"""
    score = 60  # Base score
    
    # Capital availability adds to score
    capital = profile.get('capital', 0)
    if capital > 50000:
        score += 15
    elif capital > 20000:
        score += 10
    elif capital > 10000:
        score += 5
    
    # Location factor
    location = profile.get('location', 'rural')
    if location == 'urban':
        score += 10
    elif location == 'semi-urban':
        score += 5
    
    # Risk tolerance
    risk = profile.get('risk_tolerance', 'medium')
    if risk == 'medium':
        score += 5
    elif risk == 'high':
        score += 8
    
    return min(100, max(0, score))


@app.route('/api/save-persona', methods=['POST'])
def save_persona():
    """Save user persona for personalized experience"""
    try:
        data = request.json
        user_id = data.get('user_id', 'anonymous')
        
        persona = {
            "name": data.get('name', ''),
            "language": data.get('language', 'English'),
            "tech_comfort": data.get('tech_comfort', 'beginner'),
            "risk_tolerance": data.get('risk_tolerance', 'low'),
            "location_type": data.get('location_type', 'urban'),
            "family_situation": data.get('family_situation', ''),
            "goals": data.get('goals', []),
            "constraints": data.get('constraints', []),
            "created_at": datetime.now().isoformat()
        }
        
        user_personas[user_id] = persona
        
        return jsonify({
            "status": "success",
            "message": "Persona saved successfully",
            "persona": persona
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/get-persona/<user_id>', methods=['GET'])
def get_persona(user_id):
    """Get user persona"""
    if user_id in user_personas:
        return jsonify(user_personas[user_id])
    return jsonify({"error": "Persona not found"}), 404

@app.route('/api/get-plan/<user_id>', methods=['GET'])
def get_plan(user_id):
    """Get user's saved income plan"""
    if user_id in user_plans:
        return jsonify(user_plans[user_id])
    return jsonify({"error": "Plan not found"}), 404

@app.route('/api/complete-onboarding', methods=['POST'])
def complete_onboarding():
    """Complete one-shot onboarding flow with demo mode fallback"""
    try:
        data = request.json
        print(f"Received onboarding request: {data.get('input', '')[:50]}...")
        
        # Extract all info from single input
        user_input = data.get('input', '')
        image_data = data.get('image', None)
        location = data.get('location', 'urban')
        hours = data.get('hours', 2)
        user_id = data.get('user_id', 'anonymous')
        
        # Skill detection from keywords
        skill_keywords = {
            "tailoring": "Tailoring", "sewing": "Tailoring", "stitch": "Tailoring",
            "cook": "Cooking", "food": "Cooking", "baking": "Baking",
            "handicraft": "Handicrafts", "craft": "Handicrafts",
            "art": "Art & Painting", "paint": "Art & Painting",
            "teach": "Teaching", "tutor": "Teaching",
            "mehendi": "Mehendi", "henna": "Mehendi",
            "beauty": "Beauty Services", "makeup": "Beauty Services",
            "embroidery": "Embroidery", "knit": "Knitting"
        }
        
        detected_skill = "General Skills"
        input_lower = user_input.lower()
        for keyword, skill in skill_keywords.items():
            if keyword in input_lower:
                detected_skill = skill
                break
        
        # Pricing and income maps
        pricing_map = {
            "Tailoring": "₹500 per blouse, ₹1500-2500 per dress",
            "Cooking": "₹200-500 per meal, ₹5000-15000 for events",
            "Baking": "₹300-800 per cake, ₹50-100 per dozen cookies",
            "Handicrafts": "₹200-2000 per item depending on complexity",
            "Art & Painting": "₹500-5000 per artwork",
            "Teaching": "₹300-500 per hour",
            "Mehendi": "₹500-2000 per design",
            "Beauty Services": "₹300-1500 per session",
            "Embroidery": "₹300-1000 per piece",
            "Knitting": "₹500-2000 per item",
            "General Skills": "₹300-1000 per service"
        }
        
        monthly_income_map = {
            "Tailoring": "₹15,000 - ₹25,000",
            "Cooking": "₹20,000 - ₹40,000",
            "Baking": "₹12,000 - ₹30,000",
            "Handicrafts": "₹10,000 - ₹25,000",
            "Art & Painting": "₹15,000 - ₹35,000",
            "Teaching": "₹15,000 - ₹30,000",
            "Mehendi": "₹20,000 - ₹50,000",
            "Beauty Services": "₹18,000 - ₹40,000",
            "Embroidery": "₹12,000 - ₹22,000",
            "Knitting": "₹10,000 - ₹20,000",
            "General Skills": "₹10,000 - ₹20,000"
        }
        
        results = {
            "skill_analysis": None,
            "image_analysis": None,
            "income_plan": None,
            "automated_actions": None
        }
        
        use_demo_mode = False
        skill_result = None
        
        # Try Gemini API first
        if GEMINI_API_KEY:
            try:
                model = get_gemini_model()
                if not model:
                    return jsonify({"error": "AI is not configured: set GEMINI_API_KEY in backend/.env"}), 503
                print(f"Using Gemini model: {model.model_name}")
                
                skill_prompt = SKILL_ANALYSIS_PROMPT.format(
                    user_input=user_input,
                    location_type=location,
                    available_hours=hours
                )
                
                skill_response = model.generate_content(skill_prompt)
                skill_text = skill_response.text
                if "```json" in skill_text:
                    skill_text = skill_text.split("```json")[1].split("```")[0]
                elif "```" in skill_text:
                    skill_text = skill_text.split("```")[1].split("```")[0]
                
                skill_result = json.loads(skill_text.strip())
                results["skill_analysis"] = skill_result
                detected_skill = skill_result.get('primary_skill', detected_skill)
                
            except Exception as api_error:
                print(f"Gemini API error: {api_error}")
                use_demo_mode = True
        else:
            use_demo_mode = True
        
        # Demo mode fallback
        if use_demo_mode or results["skill_analysis"] is None:
            print("Using demo mode with mock data")
            results["skill_analysis"] = {
                "identified_skills": [detected_skill],
                "primary_skill": detected_skill,
                "skill_level": "intermediate",
                "confidence_score": 0.85,
                "skill_description": f"Capable of professional {detected_skill.lower()} work",
                "improvement_areas": ["Online marketing", "Portfolio building", "Customer service"]
            }
        
        # Generate income plan (demo or from API result)
        if use_demo_mode or results.get("income_plan") is None:
            results["income_plan"] = {
                "skill": detected_skill,
                "recommended_model": f"Home-based {detected_skill.lower()} service",
                "pricing_strategy": pricing_map.get(detected_skill, "₹500 per service"),
                "daily_capacity": hours,
                "weekly_income_estimate": f"₹{hours * 500 * 5:,} - ₹{hours * 800 * 5:,}",
                "monthly_income_estimate": monthly_income_map.get(detected_skill, "₹15,000 - ₹25,000"),
                "startup_cost": "₹2,000 - ₹5,000",
                "break_even_time": "2-4 weeks",
                "next_actions": [
                    "Create a WhatsApp Business profile",
                    "Take photos of your best work for a portfolio",
                    "Post on Instagram and local Facebook groups",
                    "Tell friends and family about your services",
                    "Offer a first-customer discount"
                ],
                "platforms": ["WhatsApp Business", "Instagram", "Facebook"],
                "marketing_tips": ["Post before/after photos", "Ask satisfied customers for testimonials", "Join local women entrepreneur groups"],
                "risk_level": "low",
                "success_factors": ["Consistent quality", "Timely delivery", "Good customer service", "Word of mouth referrals"],
                "recommended_platforms": get_platform_recommendations(detected_skill)
            }
        
        plan_result = results["income_plan"]
        
        # Execute automated actions
        actions = plan_result.get('next_actions', [])[:3]
        action_results = []
        
        for action in actions:
            action_lower = action.lower()
            if 'whatsapp' in action_lower:
                action_results.append(create_whatsapp_profile(user_id, f"{detected_skill} Services", detected_skill))
            elif 'ad' in action_lower or 'post' in action_lower or 'photo' in action_lower:
                action_results.append(generate_ad_text(detected_skill, plan_result.get('pricing_strategy', '₹500'), location))
            elif 'pamphlet' in action_lower:
                action_results.append(generate_pamphlet_content(detected_skill, ["Professional Service"], "WhatsApp"))
        
        results["automated_actions"] = action_results
        
        # Save the plan
        save_user_plan(user_id, plan_result)
        
        print(f"Successfully processed onboarding for user {user_id} (demo_mode={use_demo_mode})")
        return jsonify({
            "status": "success",
            "results": results
        })
        
    except Exception as e:
        import traceback
        print(f"Error in complete_onboarding: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e), "traceback": traceback.format_exc()}), 500


# ==================== AI BUSINESS STRATEGIST ENDPOINTS ====================

@app.route('/api/strategist/analyze', methods=['POST'])
def analyze_user_profile():
    """
    Analyze user profile and return AI-powered business recommendations
    """
    try:
        from strategist import BusinessStrategist
        from database import db_service
        
        data = request.get_json()
        user_id = data.get('user_id', 'anonymous')
        user_profile = data.get('profile', {})
        
        # Get Gemini model
        model = get_gemini_model()
        if not model:
            return jsonify({"error": "AI model not available"}), 503
        
        # Initialize strategist
        strategist = BusinessStrategist(model)
        
        # Generate recommendations
        recommendations = strategist.analyze_user_profile(user_profile)
        
        # Add financial projections
        projections = strategist.calculate_financial_projections(user_profile)
        recommendations['financialProjections'] = projections
        
        # Get applicable schemes
        schemes = strategist.get_scheme_recommendations(user_profile)
        recommendations['applicableSchemes'] = schemes
        
        # Save recommendations to database
        if db_service.is_connected():
            db_service.save_recommendations(user_id, recommendations)
        
        return jsonify({
            "status": "success",
            "recommendations": recommendations,
            "message": "Analysis complete - review recommendations below"
        })
        
    except Exception as e:
        import traceback
        print(f"Error in analyze_user_profile: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 500


@app.route('/api/strategist/recommendations/<user_id>', methods=['GET'])
def get_recommendations(user_id):
    """
    Get stored recommendations for a user
    """
    try:
        from database import db_service
        
        recommendations = db_service.get_latest_recommendations(user_id)
        
        if not recommendations:
            return jsonify({"error": "No recommendations found"}), 404
        
        return jsonify({
            "status": "success",
            "recommendations": recommendations
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== SCHEME APPLICATION ENDPOINTS ====================

@app.route('/api/schemes/apply', methods=['POST'])
def apply_scheme():
    """
    Create official government scheme application
    """
    try:
        from scheme_applications import SchemeApplicationManager
        from database import db_service
        
        data = request.get_json()
        user_id = data.get('user_id')
        scheme_code = data.get('scheme_code')
        user_data = data.get('user_data', {})
        
        if not user_id or not scheme_code:
            return jsonify({"error": "user_id and scheme_code required"}), 400
        
        # Initialize application manager
        app_manager = SchemeApplicationManager(db_service)
        
        # Create application
        result = app_manager.create_application(user_id, scheme_code, user_data)
        
        return jsonify(result)
        
    except Exception as e:
        import traceback
        print(f"Error in apply_scheme: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/applications/<application_id>', methods=['GET'])
def get_application_status(application_id):
    """
    Get status of a scheme application
    """
    try:
        from database import db_service
        
        application = db_service.get_application(application_id)
        
        if not application:
            return jsonify({"error": "Application not found"}), 404
        
        return jsonify({
            "status": "success",
            "application": application
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/applications/user/<user_id>', methods=['GET'])
def get_user_applications(user_id):
    """
    Get all applications for a user
    """
    try:
        from database import db_service
        
        applications = db_service.get_user_applications(user_id)
        
        return jsonify({
            "status": "success",
            "applications": applications,
            "count": len(applications)
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/applications/<application_id>/submit', methods=['POST'])
def submit_application(application_id):
    """
    Submit application with documents
    """
    try:
        from scheme_applications import SchemeApplicationManager
        from database import db_service
        
        data = request.get_json()
        documents = data.get('documents', [])
        
        app_manager = SchemeApplicationManager(db_service)
        result = app_manager.submit_application(application_id, documents)
        
        # Update status in database
        db_service.update_application_status(
            application_id,
            "submitted",
            f"Application submitted with {len(documents)} documents"
        )
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/schemes/list', methods=['GET'])
def get_all_schemes():
    """
    Get list of all available government schemes
    """
    try:
        from strategist import BusinessStrategist
        
        # Get Gemini model (just to use existing infrastructure)
        model = get_gemini_model()
        
        strategist = BusinessStrategist(model)
        schemes = strategist.get_scheme_recommendations({})
        
        return jsonify({
            "status": "success",
            "schemes": schemes,
            "count": len(schemes)
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/schemes/track-click', methods=['POST'])
def track_scheme_click():
    """
    Track when user clicks Apply Now for analytics
    """
    try:
        from database import db_service
        
        data = request.get_json()
        user_id = data.get('userId')
        scheme_id = data.get('schemeId')
        scheme_name = data.get('schemeName')
        
        if not user_id or not scheme_id:
            return jsonify({"error": "userId and schemeId required"}), 400
        
        # Track click event
        click_event = {
            "userId": user_id,
            "schemeId": scheme_id,
            "schemeName": scheme_name,
            "timestamp": datetime.now().isoformat(),
            "eventType": "scheme_application_click",
            "source": "website"
        }
        
        # Save to database if connected
        if db_service.is_connected():
            try:
                db = db_service.db
                db.scheme_clicks.insert_one(click_event)
            except Exception as e:
                print(f"Warning: Could not save click event: {e}")
        
        return jsonify({
            "status": "success",
            "message": "Click tracked successfully"
        })
        
    except Exception as e:
        print(f"Error tracking click: {str(e)}")
        return jsonify({"error": str(e)}), 500


# ==================== SAVED SCHEMES ENDPOINTS ====================

@app.route('/api/schemes/save', methods=['POST'])
def save_scheme():
    """
    Save scheme to user's profile
    """
    try:
        from database import db_service
        
        data = request.get_json()
        user_id = data.get('userId')
        scheme_id = data.get('schemeId')
        scheme_data = data.get('schemeData', {})
        
        if not user_id or not scheme_id:
            return jsonify({"error": "userId and schemeId required"}), 400
        
        success = db_service.save_scheme_to_profile(user_id, scheme_id, scheme_data)
        
        if not success:
            return jsonify({
                "status": "error",
                "message": "Scheme already saved or database error"
            }), 400
        
        return jsonify({
            "status": "success",
            "message": "Scheme saved successfully"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/schemes/saved/<user_id>', methods=['GET'])
def get_saved_schemes(user_id):
    """
    Get all saved schemes for a user
    """
    try:
        from database import db_service
        
        saved_schemes = db_service.get_saved_schemes(user_id)
        
        return jsonify({
            "status": "success",
            "schemes": saved_schemes,
            "count": len(saved_schemes)
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/schemes/saved/<user_id>/<scheme_id>', methods=['DELETE'])
def remove_saved_scheme(user_id, scheme_id):
    """
    Remove saved scheme from user's profile
    """
    try:
        from database import db_service
        
        success = db_service.remove_saved_scheme(user_id, scheme_id)
        
        if not success:
            return jsonify({
                "status": "error",
                "message": "Scheme not found or database error"
            }), 400
        
        return jsonify({
            "status": "success",
            "message": "Scheme removed successfully"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/schemes/recalculate', methods=['POST'])
def recalculate_eligibility():
    """
    Recalculate eligibility score for saved scheme
    """
    try:
        from database import db_service
        
        data = request.get_json()
        user_id = data.get('userId')
        scheme_id = data.get('schemeId')
        new_score = data.get('eligibilityScore', 0)
        
        if not user_id or not scheme_id:
            return jsonify({"error": "userId and schemeId required"}), 400
        
        success = db_service.update_scheme_eligibility(user_id, scheme_id, new_score)
        
        return jsonify({
            "status": "success" if success else "error",
            "message": "Eligibility updated" if success else "Update failed"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== APPLICATION TRACKING ENDPOINTS ====================

@app.route('/api/applications/track', methods=['POST'])
def track_application():
    """
    Track application status
    """
    try:
        from database import db_service
        
        data = request.get_json()
        user_id = data.get('userId')
        scheme_id = data.get('schemeId')
        status = data.get('status')
        scheme_data = data.get('schemeData')
        
        if not user_id or not scheme_id or not status:
            return jsonify({"error": "userId, schemeId, and status required"}), 400
        
        valid_statuses = ['Not Applied', 'Applied', 'Under Review', 'Approved', 'Rejected']
        if status not in valid_statuses:
            return jsonify({"error": f"Invalid status. Must be one of: {valid_statuses}"}), 400
        
        success = db_service.track_application_status(user_id, scheme_id, status, scheme_data)
        
        return jsonify({
            "status": "success" if success else "error",
            "message": "Application status tracked successfully" if success else "Tracking failed"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/applications/tracking/<user_id>', methods=['GET'])
def get_tracked_applications(user_id):
    """
    Get all tracked applications for a user
    """
    try:
        from database import db_service
        
        tracked = db_service.get_application_tracking(user_id)
        
        return jsonify({
            "status": "success",
            "applications": tracked,
            "count": len(tracked)
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== ELIGIBILITY EXPLANATION AI ENDPOINT ====================

@app.route('/api/schemes/explain-eligibility', methods=['POST'])
def explain_eligibility():
    """
    Use Gemini AI to explain scheme eligibility
    """
    try:
        data = request.get_json()
        user_profile = data.get('userProfile', {})
        scheme_details = data.get('schemeDetails', {})
        eligibility_score = data.get('eligibilityScore', 0)
        
        model = get_gemini_model()
        if not model:
            return jsonify({"error": "AI model not available"}), 503
        
        # Create personalized prompt for Gemini
        prompt = f"""You are an AI Scheme Eligibility Advisor.

Analyze this user's eligibility for the government scheme.

USER PROFILE:
- Age: {user_profile.get('age', 'N/A')}
- Gender: {user_profile.get('gender', 'N/A')}
- Location: {user_profile.get('location', 'N/A')}
- Capital Available: ₹{user_profile.get('capital', 'N/A')}
- Business Experience: {user_profile.get('experience', 'N/A')} years
- Skills: {', '.join(user_profile.get('skills', []))}

SCHEME DETAILS:
- Name: {scheme_details.get('name', 'N/A')}
- Loan Range: {scheme_details.get('maxLoan', 'N/A')}
- Eligible Gender: {', '.join(scheme_details.get('eligibleGender', []))}
- Location: {scheme_details.get('location', 'N/A')}
- Category: {scheme_details.get('category', 'N/A')}

CURRENT ELIGIBILITY SCORE: {eligibility_score}%

Provide a personalized analysis in JSON format:

{{
  "eligibilityExplanation": "Clear explanation of why user qualifies or not (2-3 sentences)",
  "criteriaMatched": ["Criteria 1 that user meets", "Criteria 2 that user meets"],
  "criteriaMissing": ["Criteria 1 user doesn't meet", "Criteria 2 user doesn't meet"],
  "improvementSuggestions": ["Specific actionable step 1", "Specific actionable step 2"],
  "estimatedApprovalChance": "High/Medium/Low with percentage",
  "riskFactors": ["Risk 1 to be aware of", "Risk 2 to be aware of"]
}}

BE SPECIFIC AND PERSONALIZED. Avoid generic responses. Use the actual user data provided."""

        response = model.generate_content(prompt)
        
        # Parse JSON from response
        import json
        import re
        
        response_text = response.text
        # Extract JSON from response
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        
        if json_match:
            explanation_data = json.loads(json_match.group())
        else:
            # Fallback if JSON parsing fails
            explanation_data = {
                "eligibilityExplanation": response_text[:500],
                "criteriaMatched": [],
                "criteriaMissing": [],
                "improvementSuggestions": ["Complete your profile", "Improve business plan"],
                "estimatedApprovalChance": "Medium (60-70%)",
                "riskFactors": ["Market competition", "Capital constraints"]
            }
        
        return jsonify({
            "status": "success",
            "explanation": explanation_data
        })
        
    except Exception as e:
        import traceback
        print(f"Error in explain_eligibility: {str(e)}")
        print(traceback.format_exc())
        return jsonify({"error": str(e)}), 500


# ==================== REGISTER NEW API V2 ROUTES ====================
# Import and register the new comprehensive API routes
try:
    from routes_v2 import api as api_v2_blueprint
    app.register_blueprint(api_v2_blueprint)
    print("[OK] API V2 routes registered successfully")
except ImportError as e:
    print(f"[WARNING] Could not register API V2 routes: {e}")
    print("[WARNING] Continuing with legacy routes only")

# ==================== MARKETPLACE ROUTES ====================
from marketplace import market as market_blueprint
app.register_blueprint(market_blueprint)

if __name__ == '__main__':
    print("[INFO] Starting SHE-AGENT Backend Server on http://localhost:5000")
    print("[INFO] Strategist endpoints: /api/strategist/analyze, /api/strategist/recommendations/<user_id>")
    print("[INFO] Scheme endpoints: /api/schemes/apply, /api/applications/, /api/schemes/list")
    app.run(debug=True, port=5000)
