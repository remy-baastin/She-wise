"""
Risk & Failure Prediction Module
Risk Analysis Engine - Predicts business failure probability
"""

from utils.ml_models import RiskPredictionModel
from typing import Dict

class RiskAnalysisService:
    """
    Service for risk analysis and failure prediction.
    Predicts business viability and provides mitigation strategies.
    """
    
    def __init__(self):
        self.model = RiskPredictionModel()
    
    def analyze_risk(self,
                    initial_capital: float,
                    daily_hours: float,
                    market_demand_score: float,
                    competition_density: float,
                    experience_level: int,
                    location: str = "tier2") -> Dict:
        """
        Analyze business risk factors
        
        Args:
            initial_capital: Initial investment amount
            daily_hours: Hours available per day
            market_demand_score: Market demand (0-100)
            competition_density: Competition level (0-100)
            experience_level: Previous experience (1-10)
            location: Geographic location
            
        Returns:
            Risk assessment with mitigation strategies
        """
        try:
            # Get risk prediction
            risk_data = self.model.predict_risk(
                initial_capital=initial_capital,
                daily_hours=daily_hours,
                market_demand_score=market_demand_score,
                competition_density=competition_density,
                experience_level=experience_level,
                location=location
            )
            
            return {
                "success": True,
                "data": risk_data,
                "mitigation": self._get_mitigation_strategies(risk_data),
                "burnoutWarning": self._check_burnout_risk(daily_hours, experience_level),
                "timestamp": __import__('datetime').datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "data": None
            }
    
    def _get_mitigation_strategies(self, risk_data: Dict) -> Dict:
        """
        Generate mitigation strategies based on risk level
        
        Args:
            risk_data: Risk analysis data
            
        Returns:
            Mitigation strategies for each risk factor
        """
        risk_level = risk_data["riskLevel"]
        risk_factors = risk_data["riskFactors"]
        
        strategies = {}
        
        # Analyze each risk factor
        if risk_factors["capital"] > 50:
            strategies["capital"] = [
                "Start with lower overhead model",
                "Seek government grants/subsidies",
                "Bootstrap gradually",
                "Partner with someone who has capital"
            ]
        
        if risk_factors["demand"] > 50:
            strategies["demand"] = [
                "Build pre-demand with marketing",
                "Target niche markets",
                "Validate market before full launch",
                "Create proof of concept"
            ]
        
        if risk_factors["hours"] > 50:
            strategies["hours"] = [
                "Start part-time while keeping job",
                "Systemize processes for efficiency",
                "Hire freelance support later",
                "Use automation tools"
            ]
        
        if risk_factors["competition"] > 50:
            strategies["competition"] = [
                "Focus on unique value proposition",
                "Target underserved segments",
                "Build strong brand/reputation",
                "Create switching costs (loyalty)"
            ]
        
        if risk_factors["experience"] > 50:
            strategies["experience"] = [
                "Partner with experienced mentor",
                "Take business courses",
                "Study competitors deeply",
                "Join entrepreneur groups"
            ]
        
        return {
            "riskLevel": risk_level,
            "strategies": strategies,
            "priority": list(strategies.keys())[:3]  # Top 3 areas to focus
        }
    
    def _check_burnout_risk(self, daily_hours: float, experience_level: int) -> Dict:
        """Check if user risks burnout"""
        burnout_risk = "High" if daily_hours > 6 and experience_level < 3 else "Medium" if daily_hours > 5 else "Low"
        
        warning = {
            "High": "⚠️ High burnout risk. Ensure work-life balance and take regular breaks.",
            "Medium": "Sustainable workload. Monitor energy levels and adjust as needed.",
            "Low": "Healthy work schedule. Maintain this for long-term sustainability."
        }
        
        return {
            "burnoutRisk": burnout_risk,
            "warning": warning[burnout_risk],
            "recommendedHours": min(6, max(2, 8 - experience_level))
        }
    
    def get_pivot_recommendations(self, current_risk_score: float, 
                                 current_skill: str, 
                                 alternative_skills: list) -> Dict:
        """
        Recommend pivoting to lower-risk skill
        
        Args:
            current_risk_score: Current failure risk percentage
            current_skill: Current skill
            alternative_skills: Alternative skills to consider
            
        Returns:
            Pivot recommendations with risk comparison
        """
        if current_risk_score < 50:
            return {
                "recommendation": "Your current skill is viable. No need to pivot.",
                "pivotNeeded": False
            }
        
        return {
            "recommendation": f"Consider pivoting from '{current_skill}' to reduce risk",
            "pivotNeeded": True,
            "alternativeSkills": alternative_skills,
            "advice": "Compare the alternatives to find lower-risk options"
        }


# Module initialization
risk_analysis_service = RiskAnalysisService()
