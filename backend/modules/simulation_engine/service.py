"""
Financial Simulation Module
AI Financial Simulation Engine - 6-month revenue projections
"""

from utils.ml_models import FinancialSimulationModel
from typing import Dict

class SimulationEngineService:
    """
    Service for financial simulation and projection.
    Provides 6-month revenue forecasting and financial metrics.
    """
    
    def __init__(self):
        self.model = FinancialSimulationModel()
    
    def simulate_revenue(self,
                        initial_capital: float,
                        skill_type: str,
                        daily_hours: float,
                        demand_score: float,
                        working_days: int = 20) -> Dict:
        """
        Simulate 6-month revenue projection
        
        Args:
            initial_capital: Initial investment
            skill_type: Type of skill being offered
            daily_hours: Average working hours per day
            demand_score: Market demand score (0-100)
            working_days: Working days per month (default 20)
            
        Returns:
            Month-wise revenue projection with financial metrics
        """
        try:
            # Get simulation from ML model
            simulation_data = self.model.simulate_revenue(
                initial_capital=initial_capital,
                skill_type=skill_type,
                daily_hours=daily_hours,
                demand_score=demand_score,
                working_days=working_days
            )
            
            return {
                "success": True,
                "data": simulation_data,
                "insights": self._generate_insights(simulation_data, initial_capital),
                "actionItems": self._get_action_items(simulation_data),
                "timestamp": __import__('datetime').datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "data": None
            }
    
    def _generate_insights(self, simulation_data: Dict, initial_capital: float) -> Dict:
        """
        Generate insights from simulation
        
        Args:
            simulation_data: Simulation results
            initial_capital: Initial investment
            
        Returns:
            Key insights and metrics
        """
        projections = simulation_data["projections"]
        
        # Extract key metrics
        total_revenue = simulation_data["totalRevenue"]
        total_profit = simulation_data["totalNetProfit"]
        roi = simulation_data["roiPercentage"]
        break_even = simulation_data["breakEvenMonth"]
        
        # Calculate average monthly profit
        avg_monthly_profit = total_profit / 6
        
        # Calculate month-over-month growth
        month1_profit = projections["month1"]["netProfit"]
        month6_profit = projections["month6"]["netProfit"]
        growth_factor = month6_profit / month1_profit if month1_profit > 0 else 0
        
        return {
            "totalRevenue": round(total_revenue, 2),
            "totalNetProfit": round(total_profit, 2),
            "averageMonthlyProfit": round(avg_monthly_profit, 2),
            "roiPercentage": round(roi, 2),
            "breakEvenMonth": break_even,
            "profitGrowth": f"{round((growth_factor - 1) * 100, 1)}%",
            "monthlyGrowthRate": f"{simulation_data['monthlyGrowthRate']}%",
            "viability": self._assess_viability(roi, break_even),
            "recommendation": self._get_viability_recommendation(roi, break_even, total_profit)
        }
    
    def _assess_viability(self, roi: float, break_even_month: int) -> str:
        """Assess business viability based on projections"""
        
        if roi > 100 and (break_even_month is None or break_even_month <= 4):
            return "Highly Viable"
        elif roi > 50 and (break_even_month is None or break_even_month <= 5):
            return "Viable"
        elif roi > 0 and break_even_month is not None:
            return "Moderately Viable"
        else:
            return "Needs Optimization"
    
    def _get_viability_recommendation(self, roi: float, break_even_month: int, 
                                     total_profit: float) -> str:
        """Get recommendation based on viability"""
        
        if roi > 100 and break_even_month and break_even_month <= 3:
            return f"Excellent! Break even in {break_even_month} month(s) with {roi:.1f}% ROI. Proceed with confidence."
        elif roi > 50 and break_even_month and break_even_month <= 4:
            return f"Good potential. Break even in {break_even_month} month(s). Focus on early customer acquisition."
        elif break_even_month:
            return f"Be cautious. Break even in {break_even_month} month(s). Minimize costs and maximize marketing."
        else:
            return "Consider pivoting strategy or reducing capital requirements."
    
    def _get_action_items(self, simulation_data: Dict) -> list:
        """Generate action items based on simulation"""
        
        projections = simulation_data["projections"]
        total_profit = simulation_data["totalNetProfit"]
        
        action_items = []
        
        # Month 1 actions
        if total_profit < 0:
            action_items.append({
                "phase": "Month 1-2",
                "priority": "Critical",
                "actions": [
                    "Focus on customer acquisition",
                    "Minimize unnecessary expenses",
                    "Build portfolio/testimonials",
                    "Launch marketing campaign"
                ]
            })
        else:
            action_items.append({
                "phase": "Month 1-2",
                "priority": "High",
                "actions": [
                    "Establish customer base",
                    "Build brand presence",
                    "Track metrics closely",
                    "Optimize service offering"
                ]
            })
        
        # Mid-term actions
        action_items.append({
            "phase": "Month 3-4",
            "priority": "High",
            "actions": [
                "Analyze customer feedback",
                "Refine service quality",
                "Expand service offerings",
                "Build repeat customer base"
            ]
        })
        
        # Growth phase
        action_items.append({
            "phase": "Month 5-6",
            "priority": "Medium",
            "actions": [
                "Plan scaling strategy",
                "Consider team expansion",
                "Develop premium offerings",
                "Explore new markets/segments"
            ]
        })
        
        return action_items
    
    def simulate_scenarios(self, 
                          initial_capital: float,
                          skill_type: str,
                          base_daily_hours: float,
                          demand_score: float) -> Dict:
        """
        Simulate multiple scenarios with different parameters
        
        Args:
            initial_capital: Initial investment
            skill_type: Type of skill
            base_daily_hours: Base daily hours
            demand_score: Market demand
            
        Returns:
            Comparison of different scenarios
        """
        
        scenarios = {}
        
        # Scenario 1: Conservative (fewer hours, lower demand)
        conservative = self.simulate_revenue(
            initial_capital,
            skill_type,
            max(1, base_daily_hours - 2),
            max(30, demand_score - 20)
        )
        scenarios["conservative"] = {
            "hours": max(1, base_daily_hours - 2),
            "demand": max(30, demand_score - 20),
            "roi": conservative["data"]["roiPercentage"],
            "breakEven": conservative["data"]["breakEvenMonth"]
        }
        
        # Scenario 2: Base case (provided parameters)
        base = self.simulate_revenue(
            initial_capital,
            skill_type,
            base_daily_hours,
            demand_score
        )
        scenarios["base"] = {
            "hours": base_daily_hours,
            "demand": demand_score,
            "roi": base["data"]["roiPercentage"],
            "breakEven": base["data"]["breakEvenMonth"]
        }
        
        # Scenario 3: Optimistic (more hours, higher demand)
        optimistic = self.simulate_revenue(
            initial_capital,
            skill_type,
            min(8, base_daily_hours + 2),
            min(100, demand_score + 20)
        )
        scenarios["optimistic"] = {
            "hours": min(8, base_daily_hours + 2),
            "demand": min(100, demand_score + 20),
            "roi": optimistic["data"]["roiPercentage"],
            "breakEven": optimistic["data"]["breakEvenMonth"]
        }
        
        return {
            "scenarios": scenarios,
            "recommendation": self._recommend_scenario(scenarios),
            "sensitivityAnalysis": self._analyze_sensitivity(base["data"])
        }
    
    def _recommend_scenario(self, scenarios: Dict) -> str:
        """Recommend most likely scenario"""
        return "Base case is most probable. Plan for conservative case but aim for optimistic targets."
    
    def _analyze_sensitivity(self, base_simulation: Dict) -> Dict:
        """Analyze sensitivity to key variables"""
        
        return {
            "potentialImpact": {
                "hourIncrease": "Each additional hour can increase monthly profit by ~₹5,000-15,000",
                "demandIncrease": "10% demand increase can boost monthly profit by ~₹2,000-5,000",
                "costReduction": "10% cost reduction directly adds to profit"
            },
            "keyAssumptions": [
                "8% monthly growth rate",
                "Seasonal factors influence demand",
                "25% operating cost ratio",
                "20 working days per month"
            ]
        }


# Module initialization
simulation_engine_service = SimulationEngineService()
