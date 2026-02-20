"""
ML Models Module
Contains mock ML models for predictions and scoring
Uses scikit-learn compatible interfaces for easy integration with real ML libraries
"""

import random
import numpy as np
from typing import Dict, List, Tuple
import json

# ==================== SKILL DEMAND PREDICTION ====================

class SkillDemandModel:
    """
    Predicts market demand for skills based on region and skill type
    Uses mock data and linear regression-like behavior
    """
    
    def __init__(self):
        # Mock regional demand multipliers
        self.regional_factors = {
            "metro": 0.95,
            "tier1": 0.85,
            "tier2": 0.70,
            "rural": 0.50
        }
        
        # Mock skill demand baseline (0-100)
        self.skill_demand_baseline = {
            "tailoring": 75,
            "cooking": 80,
            "teaching": 90,
            "handmade_crafts": 65,
            "digital_services": 95,
            "beauty": 85,
            "home_organization": 70,
            "writing": 75,
            "freelance_coding": 98,
            "virtual_assistant": 92,
            "tutoring": 88,
            "graphic_design": 90
        }
        
        # Competition factor by skill
        self.competition_density = {
            "tailoring": 70,
            "cooking": 75,
            "teaching": 85,
            "handmade_crafts": 60,
            "digital_services": 90,
            "beauty": 80,
            "home_organization": 50,
            "writing": 65,
            "freelance_coding": 95,
            "virtual_assistant": 80,
            "tutoring": 85,
            "graphic_design": 88
        }
    
    def predict_demand(self, skill: str, location: str) -> Dict:
        """
        Predict market demand for a skill in a location
        
        Args:
            skill: Type of skill
            location: Geographic region
            
        Returns:
            Dictionary with demand metrics
        """
        # Get baseline demand
        baseline = self.skill_demand_baseline.get(skill.lower(), 70)
        
        # Apply regional factor
        regional_factor = self.regional_factors.get(location.lower(), 0.70)
        demand_score = min(100, baseline * regional_factor)
        
        # Calculate competition
        competition = self.competition_density.get(skill.lower(), 75)
        competition_level = "High" if competition > 75 else "Medium" if competition > 50 else "Low"
        
        # Calculate saturation
        saturation_level = (competition + (100 - demand_score)) / 2
        
        # Calculate profit probability (inverse of saturation, adjusted by demand)
        profit_probability = max(0, min(100, (demand_score - saturation_level / 2)))
        
        # Niche suggestions based on low competition skills
        niche_suggestions = self._generate_niche_suggestions(skill, location, competition)
        
        return {
            "demandScore": round(demand_score, 2),
            "competitionLevel": competition_level,
            "competitionDensity": round(competition, 2),
            "saturation": "High" if saturation_level > 60 else "Medium" if saturation_level > 30 else "Low",
            "saturationLevel": round(saturation_level, 2),
            "profitProbability": round(profit_probability, 2),
            "nicheSuggestions": niche_suggestions,
            "skillCategory": skill.lower()
        }
    
    def _generate_niche_suggestions(self, skill: str, location: str, competition: float) -> List[str]:
        """Generate niche suggestion based on skill and competitiveness"""
        suggestions = {
            "tailoring": [
                "Custom bridal designs",
                "Sustainable/eco-friendly fashion",
                "Plus-size specialty tailoring",
                "School uniform customization"
            ],
            "cooking": [
                "Meal prep for corporate offices",
                "Specialized diet (keto, vegan) catering",
                "Ethnic cuisine specialization",
                "Home-based baking business"
            ],
            "teaching": [
                "Specialized test prep (IIT, UPSC)",
                "Language training (English, coding)",
                "Life skills coaching",
                "One-on-one mentoring"
            ],
            "digital_services": [
                "Niche-specific content writing",
                "Personal branding consultant",
                "Social media management for SMEs",
                "Virtual event coordination"
            ]
        }
        
        default_suggestions = [
            "Specialize in premium/luxury segment",
            "Target corporate/B2B clients",
            "Create subscription/recurring revenue model",
            "Build unique value proposition"
        ]
        
        return suggestions.get(skill.lower(), default_suggestions)[:3]


# ==================== RISK PREDICTION MODEL ====================

class RiskPredictionModel:
    """
    Predicts business failure risk using mock Random Forest logic
    Considers multiple factors for realistic risk assessment
    """
    
    def __init__(self):
        self.feature_importance = {
            "capital_availability": 0.20,
            "market_demand": 0.25,
            "experience_level": 0.15,
            "daily_hours": 0.15,
            "competition": 0.15,
            "location_feasibility": 0.10
        }
    
    def predict_risk(self, 
                    initial_capital: float,
                    daily_hours: float,
                    market_demand_score: float,
                    competition_density: float,
                    experience_level: int,  # 1-10 scale
                    location: str = "tier2") -> Dict:
        """
        Predict business failure risk
        
        Args:
            initial_capital: Initial investment amount
            daily_hours: Hours available per day
            market_demand_score: Market demand score (0-100)
            competition_density: Competition level (0-100)
            experience_level: Previous business experience (1-10)
            location: Geographic location
            
        Returns:
            Risk prediction dictionary
        """
        
        # Normalize features to 0-1 scale
        capital_score = min(1.0, initial_capital / 100000)  # Normalize against 100k reference
        hours_score = min(daily_hours / 8)  # Max 8 hours
        demand_score = market_demand_score / 100
        competition_score = 1 - (competition_density / 100)  # Inverse (lower competition = lower risk)
        experience_score = experience_level / 10
        location_score = self._get_location_score(location)
        
        # Calculate weighted risk factors (inverted, so lower is better)
        capital_risk = (1 - capital_score) * self.feature_importance["capital_availability"]
        demand_risk = (1 - demand_score) * self.feature_importance["market_demand"]
        hours_risk = (1 - hours_score) * self.feature_importance["daily_hours"]
        competition_risk = (1 - competition_score) * self.feature_importance["competition"]
        experience_risk = (1 - experience_score) * self.feature_importance["experience_level"]
        location_risk = (1 - location_score) * self.feature_importance["location_feasibility"]
        
        # Total failure risk (0-100)
        failure_risk = (capital_risk + demand_risk + hours_risk + 
                       competition_risk + experience_risk + location_risk) * 100
        
        failure_risk = round(min(100, max(0, failure_risk)), 2)
        
        # Determine risk level
        if failure_risk < 30:
            risk_level = "Low"
        elif failure_risk < 60:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        # Estimate burn rate (monthly cost)
        burn_rate = self._estimate_burn_rate(initial_capital)
        
        # Generate safer alternatives
        safer_alternatives = self._generate_safer_alternatives(risk_level, experience_level)
        
        return {
            "failureRisk": failure_risk,
            "riskLevel": risk_level,
            "burnRateEstimate": round(burn_rate, 2),
            "saferAlternativeSuggestions": safer_alternatives,
            "riskFactors": {
                "capital": round(capital_risk * 100, 2),
                "demand": round(demand_risk * 100, 2),
                "hours": round(hours_risk * 100, 2),
                "competition": round(competition_risk * 100, 2),
                "experience": round(experience_risk * 100, 2),
                "location": round(location_risk * 100, 2)
            }
        }
    
    def _get_location_score(self, location: str) -> float:
        """Get feasibility score for location"""
        scores = {
            "metro": 0.95,
            "tier1": 0.85,
            "tier2": 0.70,
            "rural": 0.50
        }
        return scores.get(location.lower(), 0.70)
    
    def _estimate_burn_rate(self, initial_capital: float) -> float:
        """Estimate monthly burn rate (20-30% of initial capital)"""
        burn_rate = initial_capital * random.uniform(0.20, 0.30)
        return burn_rate
    
    def _generate_safer_alternatives(self, risk_level: str, experience: int) -> List[str]:
        """Generate safer business model alternatives"""
        safe_options = {
            "High": [
                "Start as freelancer/consultant (lower overhead)",
                "Partner with someone experienced",
                "Begin part-time while keeping current job",
                "Offer services only (no inventory)"
            ],
            "Medium": [
                "Gradual service expansion after 3 months",
                "Build 3-month emergency fund first",
                "Start with subscription model",
                "Focus on recurring revenue"
            ],
            "Low": [
                "Proceed with moderate scaling",
                "Implement 6-month growth plan",
                "Monitor key metrics monthly",
                "Reinvest 70% of profits"
            ]
        }
        return safe_options.get(risk_level, [])


# ==================== FINANCIAL SIMULATION MODEL ====================

class FinancialSimulationModel:
    """
    Simulates business financial projections for 6 months
    Uses mock growth patterns and seasonal variations
    """
    
    def __init__(self):
        self.simulation_months = 6
        # Average daily rate by skill type
        self.skill_rates = {
            "tailoring": {"min": 500, "max": 1500},
            "cooking": {"min": 400, "max": 1200},
            "teaching": {"min": 300, "max": 1000},
            "digital_services": {"min": 1000, "max": 5000},
            "beauty": {"min": 400, "max": 1500},
            "handmade_crafts": {"min": 200, "max": 800},
            "writing": {"min": 500, "max": 2000},
            "freelance_coding": {"min": 2000, "max": 8000}
        }
        self.growth_rate = 0.08  # 8% monthly growth
        self.operating_cost_ratio = 0.25  # 25% of revenue
    
    def simulate_revenue(self,
                        initial_capital: float,
                        skill_type: str,
                        daily_hours: float,
                        demand_score: float,
                        working_days: int = 20) -> Dict:
        """
        Simulate 6-month revenue projection
        
        Args:
            initial_capital: Starting investment
            skill_type: Type of skill
            daily_hours: Available hours per day
            demand_score: Market demand (0-100)
            working_days: Working days per month
            
        Returns:
            Month-wise revenue dictionary
        """
        
        # Get base daily rate for skill
        rate_range = self.skill_rates.get(skill_type.lower(), {"min": 300, "max": 1500})
        base_daily_rate = (rate_range["min"] + rate_range["max"]) / 2
        
        # Adjust based on demand score
        adjusted_daily_rate = base_daily_rate * (demand_score / 100)
        
        # Calculate monthly revenue based on hours
        hours_factor = min(1.0, daily_hours / 8)  # Max capacity at 8 hours
        base_monthly_revenue = adjusted_daily_rate * hours_factor * working_days
        
        # Simulate month-wise growth
        projections = {}
        cumulative_revenue = 0
        break_even_month = None
        
        for month in range(1, self.simulation_months + 1):
            # Apply growth rate
            monthly_revenue = base_monthly_revenue * ((1 + self.growth_rate) ** (month - 1))
            
            # Add seasonal variation
            seasonal_factor = self._get_seasonal_factor(month)
            monthly_revenue *= seasonal_factor
            
            # Calculate net profit (after operating costs)
            operating_cost = monthly_revenue * self.operating_cost_ratio
            net_profit = monthly_revenue - operating_cost
            
            cumulative_revenue += net_profit
            
            # Track break-even
            if break_even_month is None and cumulative_revenue > initial_capital:
                break_even_month = month
            
            projections[f"month{month}"] = {
                "revenue": round(monthly_revenue, 2),
                "operatingCost": round(operating_cost, 2),
                "netProfit": round(net_profit, 2),
                "cumulativeProfit": round(cumulative_revenue, 2)
            }
        
        # Calculate ROI
        total_profit = cumulative_revenue
        roi = ((total_profit - initial_capital) / initial_capital * 100) if initial_capital > 0 else 0
        
        return {
            "projections": projections,
            "totalRevenue": round(sum(p["revenue"] for p in projections.values()), 2),
            "totalNetProfit": round(total_profit, 2),
            "roiPercentage": round(roi, 2),
            "breakEvenMonth": break_even_month,
            "monthlyGrowthRate": self.growth_rate * 100
        }
    
    def _get_seasonal_factor(self, month: int) -> float:
        """Apply seasonal variation to business"""
        seasonal_factors = {
            1: 0.85,   # Jan - post holiday slump
            2: 0.90,   # Feb - recovery
            3: 0.95,   # Mar - pre-summer
            4: 1.10,   # Apr - summer season
            5: 1.15,   # May - peak season
            6: 1.05    # June - stable
        }
        return seasonal_factors.get(month, 1.0)


# ==================== READINESS SCORING MODEL ====================

class ReadinessScoreModel:
    """
    Calculates startup readiness score based on multiple factors
    Includes digital literacy, business knowledge, and execution confidence
    """
    
    def __init__(self):
        self.assessment_weights = {
            "digital_literacy": 0.30,
            "business_readiness": 0.40,
            "execution_confidence": 0.30
        }
    
    def calculate_readiness(self,
                          age: int,
                          experience_years: float,
                          tech_comfort: int,  # 1-10
                          education_level: str,
                          capital_access: int,  # 1-10
                          available_hours: float) -> Dict:
        """
        Calculate overall startup readiness score
        
        Args:
            age: User age
            experience_years: Years of work/business experience
            tech_comfort: Tech comfort level (1-10)
            education_level: Education level (high_school, diploma, graduate)
            capital_access: Access to capital (1-10)
            available_hours: Available hours per day
            
        Returns:
            Readiness score and breakdown
        """
        
        # Digital Literacy Component (0-100)
        digital_score = self._calculate_digital_literacy(tech_comfort, education_level)
        
        # Business Readiness Component (0-100)
        business_score = self._calculate_business_readiness(experience_years, capital_access, age)
        
        # Execution Confidence Component (0-100)
        execution_score = self._calculate_execution_confidence(available_hours, experience_years)
        
        # Overall readiness score
        overall_score = (
            digital_score * self.assessment_weights["digital_literacy"] +
            business_score * self.assessment_weights["business_readiness"] +
            execution_score * self.assessment_weights["execution_confidence"]
        )
        
        overall_score = round(overall_score, 2)
        
        # Determine level
        if overall_score < 33:
            level = "Beginner"
            level_num = 1
        elif overall_score < 66:
            level = "Active Seller"
            level_num = 2
        else:
            level = "Growth Mode"
            level_num = 3
        
        return {
            "overallScore": overall_score,
            "level": level,
            "levelNumber": level_num,
            "digitalLiteracyScore": round(digital_score, 2),
            "businessReadinessScore": round(business_score, 2),
            "executionConfidenceScore": round(execution_score, 2),
            "recommendations": self._generate_recommendations(overall_score, level),
            "nextMilestones": self._suggest_milestones(level, overall_score)
        }
    
    def _calculate_digital_literacy(self, tech_comfort: int, education_level: str) -> float:
        """Calculate digital literacy component"""
        tech_score = (tech_comfort / 10) * 50
        
        education_scores = {
            "high_school": 20,
            "diploma": 30,
            "graduate": 40,
            "postgraduate": 50
        }
        education_score = education_scores.get(education_level.lower(), 25)
        
        return tech_score + education_score
    
    def _calculate_business_readiness(self, experience_years: float, capital_access: int, age: int) -> float:
        """Calculate business readiness component"""
        experience_score = min(50, experience_years * 5)
        capital_score = (capital_access / 10) * 30
        age_score = 20 if age >= 21 else 10  # Age advantage
        
        return experience_score + capital_score + age_score
    
    def _calculate_execution_confidence(self, available_hours: float, experience_years: float) -> float:
        """Calculate execution confidence component"""
        hours_score = min(50, (available_hours / 8) * 50)
        commitment_score = min(50, experience_years * 5)
        
        return hours_score + commitment_score
    
    def _generate_recommendations(self, score: float, level: str) -> List[str]:
        """Generate recommendations based on readiness level"""
        recommendations = {
            "Beginner": [
                "Take a digital literacy course online",
                "Join women entrepreneur communities",
                "Start with micro-tasks to build confidence",
                "Create a simple business plan"
            ],
            "Active Seller": [
                "Scale up by listing on 2-3 more platforms",
                "Invest in better marketing materials",
                "Track finances systematically",
                "Build customer reviews and testimonials"
            ],
            "Growth Mode": [
                "Hire freelance support for repetitive tasks",
                "Develop premium service offerings",
                "Explore B2B and corporate clients",
                "Build a brand and personal website"
            ]
        }
        return recommendations.get(level, [])
    
    def _suggest_milestones(self, level: str, score: float) -> List[str]:
        """Suggest next milestones"""
        milestones = {
            "Beginner": [
                "Complete 5 projects successfully",
                "Achieve 4.5+ rating on platform",
                "Generate ₹5,000/month revenue",
                "Get first 10 repeat customers"
            ],
            "Active Seller": [
                "Generate ₹25,000/month revenue",
                "Build network of 25+ regular clients",
                "Create service packages",
                "Achieve 90%+ customer satisfaction"
            ],
            "Growth Mode": [
                "Generate ₹100,000+/month revenue",
                "Build team of 2-3 people",
                "Create systematic processes",
                "Scale to other cities/regions"
            ]
        }
        return milestones.get(level, [])


# ==================== BENCHMARKING MODEL ====================

class BenchmarkingModel:
    """
    Provides peer benchmarking and earning comparisons
    Uses mock dataset for comparison
    """
    
    def __init__(self):
        # Mock earning data by skill and region
        self.earning_benchmarks = {
            "tailoring": {
                "metro": {"p25": 15000, "p50": 25000, "p75": 45000},
                "tier1": {"p25": 12000, "p50": 20000, "p75": 35000},
                "tier2": {"p25": 8000, "p50": 15000, "p75": 25000},
                "rural": {"p25": 4000, "p50": 8000, "p75": 12000}
            },
            "teaching": {
                "metro": {"p25": 20000, "p50": 35000, "p75": 60000},
                "tier1": {"p25": 15000, "p50": 28000, "p75": 50000},
                "tier2": {"p25": 10000, "p50": 20000, "p75": 35000},
                "rural": {"p25": 5000, "p50": 10000, "p75": 18000}
            },
            "digital_services": {
                "metro": {"p25": 30000, "p50": 60000, "p75": 100000},
                "tier1": {"p25": 25000, "p50": 50000, "p75": 90000},
                "tier2": {"p25": 15000, "p50": 35000, "p75": 70000},
                "rural": {"p25": 10000, "p50": 25000, "p75": 50000}
            }
        }
    
    def get_benchmark(self, skill: str, region: str, user_monthly_income: float) -> Dict:
        """
        Get benchmarking data for user's skill
        
        Args:
            skill: Skill type
            region: Geographic region
            user_monthly_income: User's current monthly income
            
        Returns:
            Benchmarking data and percentile ranking
        """
        
        # Get benchmark data
        benchmark_key = skill.lower()
        default_benchmark = {"p25": 10000, "p50": 20000, "p75": 40000}
        
        skill_benchmarks = self.earning_benchmarks.get(benchmark_key, {})
        region_data = skill_benchmarks.get(region.lower(), default_benchmark)
        
        # Calculate percentile
        percentile = self._calculate_percentile(user_monthly_income, region_data)
        
        return {
            "skillCategory": skill,
            "region": region,
            "userIncome": round(user_monthly_income, 2),
            "benchmarkingData": {
                "25thPercentile": region_data["p25"],
                "medianEarning": region_data["p50"],
                "75thPercentile": region_data["p75"]
            },
            "userPercentile": round(percentile, 1),
            "comparisonMessage": self._get_comparison_message(percentile, region_data["p50"]),
            "growthOpportunity": self._suggest_growth_opportunity(percentile, region_data["p75"])
        }
    
    def _calculate_percentile(self, income: float, benchmarks: Dict) -> float:
        """Calculate user's percentile rank"""
        if income <= benchmarks["p25"]:
            return 25
        elif income <= benchmarks["p50"]:
            percentile = 25 + (income - benchmarks["p25"]) / (benchmarks["p50"] - benchmarks["p25"]) * 25
        elif income <= benchmarks["p75"]:
            percentile = 50 + (income - benchmarks["p50"]) / (benchmarks["p75"] - benchmarks["p50"]) * 25
        else:
            percentile = min(99, 75 + ((income - benchmarks["p75"]) / benchmarks["p75"]) * 24)
        
        return max(1, min(99, percentile))
    
    def _get_comparison_message(self, percentile: float, median: float) -> str:
        """Generate comparison message"""
        if percentile < 25:
            return "You're starting your journey. Increase visibility and marketing to grow."
        elif percentile < 50:
            return "Good progress! You're on par with many peers. Focus on quality and retention."
        elif percentile < 75:
            return "Excellent! You're earning more than most peers. Consider premium offerings."
        else:
            return "Outstanding! You're in the top tier. Focus on scaling and systematization."
    
    def _suggest_growth_opportunity(self, percentile: float, p75: float) -> str:
        """Suggest growth opportunity"""
        if percentile < 75:
            growth_needed = p75 * 1.2 - (p75 * percentile / 75)
            return f"Potential to earn up to ₹{int(p75 * 1.2)} by improving service quality"
        else:
            return "You're performing at the highest level. Consider mentoring others."
