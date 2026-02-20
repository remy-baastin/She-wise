"""
Skill Demand Intelligence Module
Market Intelligence Engine - Calculates demand, competition, saturation
"""

from utils.ml_models import SkillDemandModel
from typing import Dict, List
import json

class SkillIntelligenceService:
    """
    Service for skill demand intelligence analysis.
    Calculates market viability metrics for user's skills.
    """
    
    def __init__(self):
        self.model = SkillDemandModel()
    
    def analyze_skill_demand(self, skill: str, location: str) -> Dict:
        """
        Analyze market demand for a user's skill in their location
        
        Args:
            skill: User's skill/service
            location: Geographic location (metro, tier1, tier2, rural)
            
        Returns:
            Structured demand analysis with recommendations
        """
        try:
            # Get demand prediction from ML model
            demand_data = self.model.predict_demand(skill, location)
            
            return {
                "success": True,
                "data": demand_data,
                "advice": self._generate_advice(demand_data),
                "timestamp": __import__('datetime').datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "data": None
            }
    
    def _generate_advice(self, demand_data: Dict) -> str:
        """Generate actionable advice based on demand analysis"""
        demand_score = demand_data["demandScore"]
        profit_prob = demand_data["profitProbability"]
        competition = demand_data["competitionDensity"]
        
        if demand_score > 80 and profit_prob > 70:
            return "Excellent opportunity! High demand with good profit potential. You should focus on quality and building a strong reputation."
        elif demand_score > 60 and profit_prob > 50:
            return "Good potential. Demand is moderate. Consider specializing in a niche to stand out from competition."
        elif demand_score > 40:
            return "Feasible but competitive. Focus on unique value proposition and target underserved segments."
        else:
            return "Challenging market. Consider the niche suggestions or pivot to complementary services."
    
    def get_regional_insights(self, skill: str) -> Dict:
        """
        Analyze skill demand across different regions
        
        Args:
            skill: User's skill
            
        Returns:
            Regional comparison analysis
        """
        regions = ["metro", "tier1", "tier2", "rural"]
        regional_data = {}
        
        for region in regions:
            demand_data = self.model.predict_demand(skill, region)
            regional_data[region] = {
                "demandScore": demand_data["demandScore"],
                "profitProbability": demand_data["profitProbability"],
                "competitionDensity": demand_data["competitionDensity"]
            }
        
        # Find best and worst regions
        best_region = max(regional_data.items(), 
                         key=lambda x: x[1]["profitProbability"])[0]
        worst_region = min(regional_data.items(), 
                          key=lambda x: x[1]["profitProbability"])[0]
        
        return {
            "skill": skill,
            "regionalAnalysis": regional_data,
            "bestRegion": best_region,
            "worstRegion": worst_region,
            "recommendation": f"Consider relocating or targeting customers in {best_region} for better profitability"
        }
    
    def get_skill_comparison(self, skills: List[str], location: str) -> Dict:
        """
        Compare demand for multiple skills
        
        Args:
            skills: List of skills to compare
            location: Location for comparison
            
        Returns:
            Comparative analysis of multiple skills
        """
        comparison = {}
        best_skill = None
        best_score = -1
        
        for skill in skills:
            demand_data = self.model.predict_demand(skill, location)
            comparison[skill] = {
                "demandScore": demand_data["demandScore"],
                "profitProbability": demand_data["profitProbability"],
                "competitionDensity": demand_data["competitionDensity"]
            }
            
            if demand_data["profitProbability"] > best_score:
                best_score = demand_data["profitProbability"]
                best_skill = skill
        
        return {
            "location": location,
            "skillComparison": comparison,
            "recommendedSkill": best_skill,
            "recommendation": f"'{best_skill}' shows the highest profit potential in {location}"
        }


# Module initialization
skill_intelligence_service = SkillIntelligenceService()
