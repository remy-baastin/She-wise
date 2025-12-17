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

def get_gemini_model(vision=False):
    """Get appropriate Gemini model - try multiple models for quota availability"""
    # Try different models in order of preference
    models_to_try = ["gemini-2.5-flash", "gemini-1.5-flash", "gemini-2.0-flash", "gemini-pro"]
    
    for model_name in models_to_try:
        try:
            model = genai.GenerativeModel(model_name)
            return model
        except Exception as e:
            print(f"Model {model_name} not available: {e}")
            continue
    
    # Fallback to default
    return genai.GenerativeModel("gemini-2.0-flash")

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
        "gemini_configured": bool(GEMINI_API_KEY)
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

if __name__ == '__main__':
    app.run(debug=True, port=5000)
