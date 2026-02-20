"""
SHE-AGENT API Routes
Comprehensive API endpoints for the AI-driven economic acceleration platform
Integrates all intelligence modules and services
"""

from flask import Blueprint, request, jsonify
from datetime import datetime
import traceback

# Import all module services
from modules.skill_intelligence.service import skill_intelligence_service
from modules.risk_analysis.service import risk_analysis_service
from modules.funding_engine.service import funding_engine_service
from modules.simulation_engine.service import simulation_engine_service
from modules.readiness_engine.service import readiness_engine_service
from modules.community_benchmark.service import community_benchmark_service
from modules.logistics.service import logistics_service

# Create blueprints for module routes
api = Blueprint('api_v2', __name__, url_prefix='/api/v2')

# ==================== UTILITY FUNCTIONS ====================

def error_response(message: str, code: int = 400):
    """Generate error response"""
    return jsonify({
        "success": False,
        "error": message,
        "timestamp": datetime.now().isoformat()
    }), code

def success_response(data: dict, status_code: int = 200):
    """Generate success response"""
    response = {
        "success": True,
        "data": data,
        "timestamp": datetime.now().isoformat()
    }
    return jsonify(response), status_code

# ==================== 1. SKILL INTELLIGENCE ENDPOINTS ====================

@api.route('/skill-intelligence/demand', methods=['POST'])
def analyze_skill_demand():
    """
    Analyze market demand for user's skill
    
    Request body:
    {
        "skill": "tailoring",
        "location": "metro"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'skill' not in data or 'location' not in data:
            return error_response("Missing required fields: skill, location")
        
        result = skill_intelligence_service.analyze_skill_demand(
            data['skill'],
            data['location']
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error analyzing skill demand: {str(e)}", 500)

@api.route('/skill-intelligence/regional-insights', methods=['POST'])
def get_regional_insights():
    """
    Get regional demand comparison for a skill
    
    Request body:
    {
        "skill": "teaching"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'skill' not in data:
            return error_response("Missing required field: skill")
        
        result = skill_intelligence_service.get_regional_insights(data['skill'])
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error getting regional insights: {str(e)}", 500)

@api.route('/skill-intelligence/compare', methods=['POST'])
def compare_skills():
    """
    Compare demandfor multiple skills
    
    Request body:
    {
        "skills": ["tailoring", "teaching", "digital_services"],
        "location": "tier2"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'skills' not in data or 'location' not in data:
            return error_response("Missing required fields: skills, location")
        
        result = skill_intelligence_service.get_skill_comparison(
            data['skills'],
            data['location']
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error comparing skills: {str(e)}", 500)

# ==================== 2. RISK ANALYSIS ENDPOINTS ====================

@api.route('/risk-analysis/predict', methods=['POST'])
def predict_risk():
    """
    Predict business failure risk and mitigation strategies
    
    Request body:
    {
        "initial_capital": 50000,
        "daily_hours": 4,
        "market_demand_score": 75,
        "competition_density": 60,
        "experience_level": 3,
        "location": "tier2"
    }
    """
    try:
        data = request.get_json()
        required_fields = ['initial_capital', 'daily_hours', 'market_demand_score', 
                          'competition_density', 'experience_level']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = risk_analysis_service.analyze_risk(
            initial_capital=float(data['initial_capital']),
            daily_hours=float(data['daily_hours']),
            market_demand_score=float(data['market_demand_score']),
            competition_density=float(data['competition_density']),
            experience_level=int(data['experience_level']),
            location=data.get('location', 'tier2')
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error analyzing risk: {str(e)}", 500)

# ==================== 3. FUNDING ENGINE ENDPOINTS ====================

@api.route('/funding-engine/eligible-schemes', methods=['POST'])
def find_eligible_schemes():
    """
    Find eligible government funding schemes
    
    Request body:
    {
        "age": 28,
        "location": "Mumbai",
        "income_level": 200000,
        "business_type": "manufacturing",
        "capital_requirement": 500000,
        "gender": "female"
    }
    """
    try:
        data = request.get_json()
        required_fields = ['age', 'location', 'income_level', 'business_type', 'capital_requirement']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = funding_engine_service.find_eligible_schemes(
            age=int(data['age']),
            location=data['location'],
            income_level=float(data['income_level']),
            business_type=data['business_type'],
            capital_requirement=float(data['capital_requirement']),
            gender=data.get('gender')
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error finding schemes: {str(e)}", 500)

@api.route('/funding-engine/scheme/<scheme_id>', methods=['GET'])
def get_scheme_details(scheme_id):
    """Get detailed information about a specific scheme"""
    try:
        result = funding_engine_service.get_scheme_details(scheme_id)
        
        if not result['success']:
            return error_response(result['error'], 404)
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error getting scheme details: {str(e)}", 500)

# ==================== 4. FINANCIAL SIMULATION ENDPOINTS ====================

@api.route('/simulation-engine/revenue-projection', methods=['POST'])
def simulate_revenue_projection():
    """
    Simulate 6-month revenue projection
    
    Request body:
    {
        "initial_capital": 50000,
        "skill_type": "teaching",
        "daily_hours": 4,
        "demand_score": 85,
        "working_days": 20
    }
    """
    try:
        data = request.get_json()
        required_fields = ['initial_capital', 'skill_type', 'daily_hours', 'demand_score']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = simulation_engine_service.simulate_revenue(
            initial_capital=float(data['initial_capital']),
            skill_type=data['skill_type'],
            daily_hours=float(data['daily_hours']),
            demand_score=float(data['demand_score']),
            working_days=int(data.get('working_days', 20))
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error simulating revenue: {str(e)}", 500)

@api.route('/simulation-engine/scenario-analysis', methods=['POST'])
def analyze_scenarios():
    """
    Analyze conservative, base, and optimistic scenarios
    
    Request body:
    {
        "initial_capital": 50000,
        "skill_type": "teaching",
        "daily_hours": 4,
        "demand_score": 75
    }
    """
    try:
        data = request.get_json()
        required_fields = ['initial_capital', 'skill_type', 'daily_hours', 'demand_score']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = simulation_engine_service.simulate_scenarios(
            initial_capital=float(data['initial_capital']),
            skill_type=data['skill_type'],
            base_daily_hours=float(data['daily_hours']),
            demand_score=float(data['demand_score'])
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error analyzing scenarios: {str(e)}", 500)

# ==================== 5. READINESS ENGINE ENDPOINTS ====================

@api.route('/readiness-engine/calculate', methods=['POST'])
def calculate_readiness():
    """
    Calculate business readiness score
    
    Request body:
    {
        "age": 28,
        "experience_years": 2.5,
        "tech_comfort": 6,
        "education_level": "graduate",
        "capital_access": 8,
        "available_hours": 4
    }
    """
    try:
        data = request.get_json()
        required_fields = ['age', 'experience_years', 'tech_comfort', 'education_level',
                          'capital_access', 'available_hours']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = readiness_engine_service.calculate_readiness(
            age=int(data['age']),
            experience_years=float(data['experience_years']),
            tech_comfort=int(data['tech_comfort']),
            education_level=data['education_level'],
            capital_access=int(data['capital_access']),
            available_hours=float(data['available_hours'])
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error calculating readiness: {str(e)}", 500)

@api.route('/readiness-engine/gamification', methods=['POST'])
def get_gamification_progress():
    """
    Get gamification progress and level information
    
    Request body:
    {
        "overall_score": 62.5
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'overall_score' not in data:
            return error_response("Missing required field: overall_score")
        
        # Create mock readiness data
        score = float(data['overall_score'])
        
        if score < 33:
            level = "Beginner"
        elif score < 66:
            level = "Active Seller"
        else:
            level = "Growth Mode"
        
        readiness_data = {
            "overallScore": score,
            "level": level,
            "digitalLiteracyScore": score * 0.8,
            "businessReadinessScore": score,
            "executionConfidenceScore": score * 0.9
        }
        
        result = readiness_engine_service.get_gamification_progress(readiness_data)
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error getting gamification progress: {str(e)}", 500)

# ==================== 6. COMMUNITY BENCHMARKING ENDPOINTS ====================

@api.route('/benchmarking/peer-comparison', methods=['POST'])
def get_peer_benchmark():
    """
    Get peer benchmarking and comparison data
    
    Request body:
    {
        "skill": "teaching",
        "region": "metro",
        "user_monthly_income": 30000
    }
    """
    try:
        data = request.get_json()
        required_fields = ['skill', 'region', 'user_monthly_income']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = community_benchmark_service.get_peer_benchmark(
            skill=data['skill'],
            region=data['region'],
            user_monthly_income=float(data['user_monthly_income'])
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error getting peer benchmark: {str(e)}", 500)

@api.route('/benchmarking/leaderboard/<skill>', methods=['GET'])
def get_skill_leaderboard(skill):
    """
    Get leaderboard for a specific skill
    
    Query parameters:
    - limit: Number of top earners to show (default: 10)
    """
    try:
        limit = request.args.get('limit', default=10, type=int)
        
        result = community_benchmark_service.get_skill_leaderboard(skill, limit)
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error getting leaderboard: {str(e)}", 500)

# ==================== 7. LOGISTICS ENDPOINTS ====================

@api.route('/logistics/feasibility', methods=['POST'])
def analyze_logistics_feasibility():
    """
    Analyze logistics feasibility for a business
    
    Request body:
    {
        "skill_type": "tailoring",
        "requires_delivery": true,
        "user_location": "tier2",
        "avg_delivery_distance": 15,
        "transport_mode": "public"
    }
    """
    try:
        data = request.get_json()
        required_fields = ['skill_type', 'requires_delivery', 'user_location']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields: {', '.join(required_fields)}")
        
        result = logistics_service.analyze_logistics_feasibility(
            skill_type=data['skill_type'],
            requires_delivery=bool(data['requires_delivery']),
            user_location=data['user_location'],
            avg_delivery_distance=float(data.get('avg_delivery_distance', 10)),
            transport_mode=data.get('transport_mode', 'public')
        )
        
        return success_response(result)
    except Exception as e:
        return error_response(f"Error analyzing logistics: {str(e)}", 500)

# ==================== COMPOSITE ENDPOINTS ====================

@api.route('/comprehensive-analysis', methods=['POST'])
def comprehensive_business_analysis():
    """
    Run comprehensive analysis across all modules
    
    Request body:
    {
        "skill": "teaching",
        "location": "metro",
        "age": 28,
        "experience_years": 2,
        "tech_comfort": 7,
        "education_level": "graduate",
        "capital_access": 8,
        "available_hours": 4,
        "initial_capital": 50000,
        "requires_delivery": false
    }
    """
    try:
        data = request.get_json()
        required_fields = ['skill', 'location', 'age', 'initial_capital', 'available_hours']
        
        if not data or not all(field in data for field in required_fields):
            return error_response(f"Missing required fields")
        
        # Run all analyses in parallel
        skill_demand = skill_intelligence_service.analyze_skill_demand(
            data['skill'], data['location']
        )
        
        readiness = readiness_engine_service.calculate_readiness(
            age=int(data['age']),
            experience_years=float(data.get('experience_years', 0)),
            tech_comfort=int(data.get('tech_comfort', 5)),
            education_level=data.get('education_level', 'graduate'),
            capital_access=int(data.get('capital_access', 5)),
            available_hours=float(data['available_hours'])
        )
        
        simulation = simulation_engine_service.simulate_revenue(
            initial_capital=float(data['initial_capital']),
            skill_type=data['skill'],
            daily_hours=float(data['available_hours']),
            demand_score=skill_demand['data']['demandScore'] if skill_demand['success'] else 50
        )
        
        comprehensive_result = {
            "skillIntelligence": skill_demand,
            "readinessScore": readiness,
            "financialProjection": simulation,
            "overallRecommendation": self._generate_comprehensive_recommendation(
                skill_demand, readiness, simulation
            )
        }
        
        return success_response(comprehensive_result)
    except Exception as e:
        return error_response(f"Error running comprehensive analysis: {str(e)}", 500)

def _generate_comprehensive_recommendation(skill_analysis, readiness, projection):
    """Generate overall recommendation"""
    recommendation = {
        "verdict": "Proceed with optimism",
        "keyStrengths": [],
        "areasToFocus": [],
        "nextSteps": []
    }
    
    if skill_analysis['success'] and skill_analysis['data']['profitProbability'] > 70:
        recommendation['keyStrengths'].append("High market demand for your skill")
    
    if readiness['success'] and readiness['data']['overallScore'] > 60:
        recommendation['keyStrengths'].append("Strong business readiness")
    
    if projection['success'] and projection['data']['roiPercentage'] > 50:
        recommendation['keyStrengths'].append("Positive financial projections")
    
    return recommendation

# ==================== HEALTH CHECK ====================

@api.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return success_response({
        "status": "operational",
        "modules": [
            "skill-intelligence",
            "risk-analysis",
            "funding-engine",
            "simulation-engine",
            "readiness-engine",
            "benchmarking",
            "logistics"
        ]
    })

# ==================== ERROR HANDLERS ====================

@api.errorhandler(404)
def not_found(error):
    return error_response("Endpoint not found", 404)

@api.errorhandler(500)
def server_error(error):
    return error_response("Internal server error", 500)
