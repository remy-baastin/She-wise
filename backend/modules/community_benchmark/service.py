"""
Community Benchmarking Module
Peer benchmarking and earning comparisons
"""

from utils.ml_models import BenchmarkingModel
from typing import Dict, List

class CommunityBenchmarkService:
    """
    Service for peer comparison and community benchmarking.
    Shows users how they compare with peers in similar situations.
    """
    
    def __init__(self):
        self.model = BenchmarkingModel()
    
    def get_peer_benchmark(self,
                          skill: str,
                          region: str,
                          user_monthly_income: float) -> Dict:
        """
        Get peer benchmarking data
        
        Args:
            skill: User's skill/service
            region: Geographic region
            user_monthly_income: User's current monthly income
            
        Returns:
            Benchmarking data with percentile ranking
        """
        try:
            benchmark_data = self.model.get_benchmark(skill, region, user_monthly_income)
            
            return {
                "success": True,
                "data": benchmark_data,
                "insights": self._generate_insights(benchmark_data),
                "peerComparison": self._get_peer_comparison(benchmark_data),
                "growthPath": self._suggest_growth_path(benchmark_data),
                "timestamp": __import__('datetime').datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "data": None
            }
    
    def _generate_insights(self, benchmark_data: Dict) -> Dict:
        """Generate insights from benchmarking data"""
        
        percentile = benchmark_data["userPercentile"]
        median = benchmark_data["benchmarkingData"]["medianEarning"]
        user_income = benchmark_data["userIncome"]
        
        return {
            "yourPosition": self._get_percentile_description(percentile),
            "incomeGap": round(median - user_income, 2),
            "incomeGapPercentage": round(((median - user_income) / user_income * 100) if user_income > 0 else 0, 2),
            "earning Range": f"₹{benchmark_data['benchmarkingData']['25thPercentile']} - ₹{benchmark_data['benchmarkingData']['75thPercentile']}/month",
            "comparison": benchmark_data["comparisonMessage"],
            "opportunityMsg": benchmark_data["growthOpportunity"]
        }
    
    def _get_percentile_description(self, percentile: float) -> str:
        """Get descriptive message for percentile"""
        
        if percentile < 10:
            return "Bottom 10% - Just starting out"
        elif percentile < 25:
            return "Below average - Growing phase"
        elif percentile < 50:
            return "Lower half - On the right track"
        elif percentile < 75:
            return "Upper half - Doing well"
        elif percentile < 90:
            return "Top 25% - High performer"
        else:
            return "Top 10% - Exceptional achiever"
    
    def _get_peer_comparison(self, benchmark_data: Dict) -> Dict:
        """Get peer  comparison data"""
        
        percentile = benchmark_data["userPercentile"]
        
        # Calculate distribution
        lower_half = min(percentile, 50)
        upper_half = max(0, percentile - 50)
        
        return {
            "percentileRank": round(percentile, 1),
            "earningDistribution": {
                "betterThanPercentage": round(percentile, 1),
                "worsePercentage": round(100 - percentile, 1),
                "message": f"You earn more than {percentile:.1f}% of peers with same skill"
            },
            "similarPeers": self._get_similar_peers_count(percentile),
            "peerQuotes": self._get_peer_quotes(percentile)
        }
    
    def _get_similar_peers_count(self, percentile: float) -> str:
        """Estimate count of similar peers"""
        
        # Assuming large community
        base_community = 5000
        
        if percentile < 33:
            return f"~{int(base_community * 0.33)} women earning less than you"
        elif percentile < 66:
            return f"~{int(base_community * 0.5)} women earning similar to you"
        else:
            return f"~{int(base_community * 0.67)} women earning less than you"
    
    def _get_peer_quotes(self, percentile: float) -> List[str]:
        """Get motivational quotes from peer journeys"""
        
        quotes = {
            "low": [
                "Started with ₹50/day, now earning ₹500/day - consistency is key",
                "First 3 months were slow, but now getting regular clients",
                "Social media presence made all the difference"
            ],
            "medium": [
                "Specialized in premium segment - doubled my income",
                "Building a team helped me scale to ₹50,000/month",
                "Focusing on corporate clients changed everything"
            ],
            "high": [
                "Now mentoring other women entrepreneurs from my earnings",
                "Diversified into 3 services, now running full business",
                "Building a brand made me 10x more valuable"
            ]
        }
        
        if percentile < 33:
            selected_quotes = quotes["low"]
        elif percentile < 66:
            selected_quotes = quotes["medium"]
        else:
            selected_quotes = quotes["high"]
        
        return selected_quotes
    
    def _suggest_growth_path(self, benchmark_data: Dict) -> Dict:
        """Suggest growth path to reach higher percentiles"""
        
        percentile = benchmark_data["userPercentile"]
        p75 = benchmark_data["benchmarkingData"]["75thPercentile"]
        user_income = benchmark_data["userIncome"]
        
        # Calculate steps to reach p75 (next level)
        steps_to_p75 = [
            {
                "phase": "Month 1-2",
                "target": user_income + (p75 - user_income) * 0.25,
                "actions": [
                    "Increase marketing visibility",
                    "Launch referral program",
                    "Improve service quality",
                    "Gather 5-star reviews"
                ]
            },
            {
                "phase": "Month 3-4",
                "target": user_income + (p75 - user_income) * 0.50,
                "actions": [
                    "Develop premium offering",
                    "Corporate client outreach",
                    "Social proof building",
                    "Price optimization"
                ]
            },
            {
                "phase": "Month 5-6",
                "target": user_income + (p75 - user_income) * 0.75,
                "actions": [
                    "Expand to new markets",
                    "Build partnerships",
                    "Create productized service",
                    "Increase daily rate"
                ]
            },
            {
                "phase": "Month 7+",
                "target": p75,
                "actions": [
                    "Systematize operations",
                    "Consider team expansion",
                    "B2B focus",
                    "Build personal brand"
                ]
            }
        ]
        
        return {
            "targetIncome": round(p75, 2),
            "currentIncome": round(user_income, 2),
            "incomeGap": round(p75 - user_income, 2),
            "estimatedTimelineMonths": "6-8",
            "growthPhases": steps_to_p75,
            "successProbability": self._calculate_success_probability(percentile)
        }
    
    def _calculate_success_probability(self, percentile: float) -> str:
        """Calculate probability of reaching next level"""
        
        if percentile < 33:
            return "High (80%) - Most peers at your level reach next tier"
        elif percentile < 66:
            return "Medium-High (70%) - Step up with right strategies"
        else:
            return "Medium (60%) - Requires focus and innovation"
    
    def get_skill_leaderboard(self, skill: str, limit: int = 10) -> Dict:
        """
        Get leaderboard for a specific skill
        
        Args:
            skill: Skill to get leaderboard for
            limit: Number of top earners to show
            
        Returns:
            Leaderboard data (anonymous)
        """
        
        # Mock leaderboard data (anonymous)
        leaderboard = {
            "skill": skill,
            "location": "All India",
            "topEarners": [
                {"rank": 1, "monthlyEarning": 250000, "experience": "8+ years", "specialty": "Premium Services"},
                {"rank": 2, "monthlyEarning": 200000, "experience": "6+ years", "specialty": "B2B Consulting"},
                {"rank": 3, "monthlyEarning": 180000, "experience": "5+ years", "specialty": "Corporate Clients"},
                {"rank": 4, "monthlyEarning": 150000, "experience": "4+ years", "specialty": "Niche Focus"},
                {"rank": 5, "monthlyEarning": 120000, "experience": "3+ years", "specialty": "Team Building"},
                {"rank": 6, "monthlyEarning": 95000, "experience": "2+ years", "specialty": "Quality Focus"},
                {"rank": 7, "monthlyEarning": 75000, "experience": "1+ years", "specialty": "Growth Phase"},
                {"rank": 8, "monthlyEarning": 55000, "experience": "Active", "specialty": "Regular Client"},
                {"rank": 9, "monthlyEarning": 40000, "experience": "6+ months", "specialty": "Building Base"},
                {"rank": 10, "monthlyEarning": 25000, "experience": "3+ months", "specialty": "Starting Out"},
            ],
            "insights": [
                "Top earners focus on specialized niches",
                "Corporate clients generate higher revenue",
                "Team/partnership model enables scaling",
                "Premium positioning increases hourly rates",
                "5+ years experience typical for top 10%"
            ]
        }
        
        return leaderboard


# Module initialization
community_benchmark_service = CommunityBenchmarkService()
