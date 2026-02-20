"""
Business Readiness Scoring Module
Calculates startup readiness score and provides guidance
"""

from utils.ml_models import ReadinessScoreModel
from typing import Dict

class ReadinessEngineService:
    """
    Service for business readiness assessment.
    Evaluates preparation level and provides development recommendations.
    """
    
    def __init__(self):
        self.model = ReadinessScoreModel()
    
    def calculate_readiness(self,
                          age: int,
                          experience_years: float,
                          tech_comfort: int,
                          education_level: str,
                          capital_access: int,
                          available_hours: float) -> Dict:
        """
        Calculate comprehensive startup readiness score
        
        Args:
            age: User age
            experience_years: Years of professional/business experience
            tech_comfort: Tech comfort level (1-10 scale)
            education_level: Highest education (high_school, diploma, graduate, postgraduate)
            capital_access: Access to capital (1-10 scale)
            available_hours: Available hours per day
            
        Returns:
            Readiness assessment with recommendations
        """
        try:
            # Calculate readiness from model
            readiness_data = self.model.calculate_readiness(
                age=age,
                experience_years=experience_years,
                tech_comfort=tech_comfort,
                education_level=education_level,
                capital_access=capital_access,
                available_hours=available_hours
            )
            
            return {
                "success": True,
                "data": readiness_data,
                "developmentPlan": self._create_development_plan(readiness_data),
                "strengths": self._identify_strengths(readiness_data),
                "areasForImprovement": self._identify_gaps(readiness_data),
                "timestamp": __import__('datetime').datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "data": None
            }
    
    def _create_development_plan(self, readiness_data: Dict) -> Dict:
        """Create personalized development plan"""
        
        level = readiness_data["level"]
        score = readiness_data["overallScore"]
        
        plans = {
            "Beginner": {
                "duration": "3-6 months",
                "focus": "Foundation building",
                "steps": [
                    "Take digital literacy courses (3-4 weeks)",
                    "Create simple business plan (1-2 weeks)",
                    "Set up social media business profiles (1 week)",
                    "Join women entrepreneur communities",
                    "Complete 5-10 micro projects for experience",
                    "Build initial customer base"
                ],
                "resources": [
                    "Google Digital Garage (free courses)",
                    "Khan Academy Business Basics",
                    "Local women entrepreneur NGOs",
                    "YouTube tutorials for social media"
                ],
                "successMetrics": [
                    "₹5,000/month revenue",
                    "5+ positive reviews",
                    "20+ social media followers",
                    "Basic accounting system in place"
                ]
            },
            "Active Seller": {
                "duration": "6-12 months",
                "focus": "Growth and scaling",
                "steps": [
                    "Systematize operations and processes",
                    "Improve marketing and brand visibility",
                    "Develop service packages and premium offerings",
                    "Build strategic partnerships",
                    "Invest in better tools and equipment",
                    "Consider hiring freelance support"
                ],
                "resources": [
                    "Marketing courses (Google Ads, Facebook Ads)",
                    "Business scaling workshops",
                    "Industry-specific communities",
                    "Premium business tools (CRM, accounting)"
                ],
                "successMetrics": [
                    "₹25,000/month revenue",
                    "25+ regular customers",
                    "90%+ satisfaction rating",
                    "Documented processes"
                ]
            },
            "Growth Mode": {
                "duration": "12+ months",
                "focus": "Enterprise scalability",
                "steps": [
                    "Build team of 2-3 people",
                    "Create standardized processes and SOP",
                    "Expand to B2B and corporate clients",
                    "Develop brand and presence",
                    "Explore market expansion",
                    "Build business systems and automation"
                ],
                "resources": [
                    "Executive coaching",
                    "Leadership development programs",
                    "Business management software",
                    "Industry associations and networks"
                ],
                "successMetrics": [
                    "₹100,000+/month revenue",
                    "3-5 team members",
                    "Multiple revenue streams",
                    "Scalable systems in place"
                ]
            }
        }
        
        return plans.get(level, {})
    
    def _identify_strengths(self, readiness_data: Dict) -> Dict:
        """Identify user's strengths"""
        
        strengths = []
        
        if readiness_data["digitalLiteracyScore"] > 60:
            strengths.append({
                "area": "Digital Literacy",
                "score": readiness_data["digitalLiteracyScore"],
                "description": "Strong digital skills - can leverage online platforms effectively"
            })
        
        if readiness_data["businessReadinessScore"] > 60:
            strengths.append({
                "area": "Business Readiness",
                "score": readiness_data["businessReadinessScore"],
                "description": "Good business acumen - understands market dynamics"
            })
        
        if readiness_data["executionConfidenceScore"] > 60:
            strengths.append({
                "area": "Execution",
                "score": readiness_data["executionConfidenceScore"],
                "description": "High execution confidence - can follow through on plans"
            })
        
        return {
            "count": len(strengths),
            "strengths": strengths,
            "leverage": "Focus marketing and operations on these strong areas"
        }
    
    def _identify_gaps(self, readiness_data: Dict) -> Dict:
        """Identify areas needing improvement"""
        
        gaps = []
        
        if readiness_data["digitalLiteracyScore"] < 50:
            gaps.append({
                "area": "Digital Literacy",
                "score": readiness_data["digitalLiteracyScore"],
                "action": "Take online courses on digital marketing and social media (3-4 weeks)",
                "priority": "High"
            })
        
        if readiness_data["businessReadinessScore"] < 50:
            gaps.append({
                "area": "Business Knowledge",
                "score": readiness_data["businessReadinessScore"],
                "action": "Attend business basics workshops and read business books",
                "priority": "High"
            })
        
        if readiness_data["executionConfidenceScore"] < 50:
            gaps.append({
                "area": "Execution",
                "score": readiness_data["executionConfidenceScore"],
                "action": "Start with small projects to build confidence gradually",
                "priority": "Medium"
            })
        
        return {
            "count": len(gaps),
            "gaps": gaps,
            "developmentTime": "3-6 months to close major gaps"
        }
    
    def get_gamification_progress(self, readiness_data: Dict) -> Dict:
        """Get gamification/progress data"""
        
        level = readiness_data["level"]
        score = readiness_data["overallScore"]
        
        level_map = {
            "Beginner": {
                "level": 1,
                "title": "🌱 Beginner",
                "icon": "sprout",
                "description": "Starting your entrepreneurial journey",
                "nextLevel": "Active Seller",
                "progressToNext": min(100, (score - 0) / 33 * 100)
            },
            "Active Seller": {
                "level": 2,
                "title": "📈 Active Seller",
                "icon": "chart-up",
                "description": "Growing your business",
                "nextLevel": "Growth Mode",
                "progressToNext": min(100, (score - 33) / 33 * 100)
            },
            "Growth Mode": {
                "level": 3,
                "title": "🚀 Growth Mode",
                "icon": "rocket",
                "description": "Scaling to new heights",
                "nextLevel": "Enterprise",
                "progressToNext": min(100, (score - 66) / 34 * 100)
            }
        }
        
        current = level_map.get(level, {})
        
        return {
            "currentLevel": current.get("level", 1),
            "currentTitle": current.get("title", ""),
            "levelDescription": current.get("description", ""),
            "progressPercentage": current.get("progressToNext", 0),
            "nextLevelTarget": current.get("nextLevel", ""),
            "scoreNeeded": {
                "Beginner": 33,
                "Active Seller": 66,
                "Growth Mode": 100
            }.get(level, 100),
            "badge": {
                "name": current.get("title", ""),
                "icon": current.get("icon", ""),
                "unlocked": True
            }
        }


# Module initialization
readiness_engine_service = ReadinessEngineService()
