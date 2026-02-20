"""
Funding Engine Module
Government Scheme Matching Engine - Matches users with government funding schemes
"""

from config.settings import FUNDING_SCHEMES
from typing import Dict, List

class FundingEngineService:
    """
    Service for government scheme matching and funding eligibility.
    Matches users with appropriate government funding programs.
    """
    
    def __init__(self):
        self.schemes = FUNDING_SCHEMES
    
    def find_eligible_schemes(self,
                             age: int,
                             location: str,
                             income_level: float,
                             business_type: str,
                             capital_requirement: float,
                             gender: str = None) -> Dict:
        """
        Find eligible government schemes for user
        
        Args:
            age: User age
            location: Geographic location
            income_level: Annual income
            business_type: Type of business
            capital_requirement: Required capital
            gender: User gender (for gender-specific schemes)
            
        Returns:
            List of eligible schemes with details
        """
        
        eligible_schemes = []
        eligibility_scores = {}
        
        for scheme_id, scheme_data in self.schemes.items():
            score = self._calculate_eligibility_score(
                age, location, income_level, business_type,
                capital_requirement, gender, scheme_data
            )
            
            if score > 0:  # Eligible
                eligible_schemes.append({
                    "schemeId": scheme_id,
                    "schemeName": scheme_data["name"],
                    "eligibilityScore": round(score, 2),
                    "details": {
                        "minCapital": scheme_data.get("min_capital", 0),
                        "maxCapital": scheme_data.get("max_capital", 0),
                        "interestRate": scheme_data.get("interest_rate", 0),
                        "durationMonths": scheme_data.get("duration_months", 0),
                        "prioritySectors": scheme_data.get("priority_sectors", [])
                    }
                })
                eligibility_scores[scheme_id] = score
        
        # Sort by eligibility score
        eligible_schemes.sort(
            key=lambda x: x["eligibilityScore"],
            reverse=True
        )
        
        # Recommended loan amount (within scheme limits)
        recommended_loan = self._calculate_recommended_loan(
            capital_requirement, eligible_schemes
        )
        
        return {
            "success": True,
            "eligibleSchemes": eligible_schemes,
            "totalEligibleSchemes": len(eligible_schemes),
            "averageEligibilityScore": round(
                sum(eligibility_scores.values()) / len(eligibility_scores) 
                if eligibility_scores else 0, 2
            ),
            "recommendedLoanAmount": recommended_loan,
            "recommendation": self._get_recommendation(eligible_schemes),
            "timestamp": __import__('datetime').datetime.now().isoformat()
        }
    
    def _calculate_eligibility_score(self, age: int, location: str, 
                                    income_level: float, business_type: str,
                                    capital_requirement: float, gender: str,
                                    scheme_data: Dict) -> float:
        """
        Calculate eligibility score for a scheme (0-100)
        
        Args:
            Various user and scheme parameters
            
        Returns:
            Eligibility score
        """
        score = 0
        max_score = 100
        
        # Age check
        if scheme_data.get("min_age", 18) <= age <= scheme_data.get("max_age", 65):
            score += 25
        else:
            return 0  # Not eligible
        
        # Capital requirement check
        min_capital = scheme_data.get("min_capital", 0)
        max_capital = scheme_data.get("max_capital", float('inf'))
        
        if min_capital <= capital_requirement <= max_capital:
            score += 25
        else:
            return 0  # Not eligible
        
        # Gender bonus for women-specific schemes
        if scheme_data.get("women_only") and gender and gender.lower() in ["female", "woman", "f"]:
            score += 15
        elif not scheme_data.get("women_only"):
            score += 10  # Neutral score for non-gender-specific
        
        # Sector matching
        priority_sectors = scheme_data.get("priority_sectors", [])
        if "all" in priority_sectors or business_type.lower() in [s.lower() for s in priority_sectors]:
            score += 20
        else:
            score += 5  # Partial match
        
        # Income level check (lower income = higher priority)
        if income_level < 150000:  # Below 1.5L annually
            score += 15
        elif income_level < 500000:
            score += 10
        else:
            score += 5
        
        return min(score, max_score)
    
    def _calculate_recommended_loan(self, capital_requirement: float, 
                                   eligible_schemes: List[Dict]) -> float:
        """Calculate recommended loan amount from eligible schemes"""
        
        if not eligible_schemes:
            return 0
        
        # Get the top scheme's max capital
        top_scheme = eligible_schemes[0]
        max_available = top_scheme["details"]["maxCapital"]
        
        # Recommend minimum of requirement and available
        recommended = min(capital_requirement, max_available)
        
        return round(recommended, 2)
    
    def _get_recommendation(self, eligible_schemes: List[Dict]) -> str:
        """Generate recommendation message"""
        
        if not eligible_schemes:
            return "No eligible schemes found. Consider building more business experience or improving capital access."
        
        top_scheme = eligible_schemes[0]
        return f"Apply for {top_scheme['schemeName']} - Highest eligibility match with {top_scheme['eligibilityScore']}% score"
    
    def get_scheme_details(self, scheme_id: str) -> Dict:
        """
        Get detailed information about a specific scheme
        
        Args:
            scheme_id: Scheme identifier
            
        Returns:
            Detailed scheme information
        """
        
        if scheme_id not in self.schemes:
            return {"success": False, "error": "Scheme not found"}
        
        scheme = self.schemes[scheme_id]
        
        return {
            "success": True,
            "schemeId": scheme_id,
            "schemeName": scheme["name"],
            "details": scheme,
            "benefits": self._get_scheme_benefits(scheme_id),
            "applicationSteps": self._get_application_steps(scheme_id)
        }
    
    def _get_scheme_benefits(self, scheme_id: str) -> List[str]:
        """Get benefits of a specific scheme"""
        
        benefits = {
            "startup_india": [
                "Tax benefits for first 5 years",
                "Patent rebate",
                "Subsidized certification",
                "Faster patent processing"
            ],
            "standup_india": [
                "Collateral-free loan up to ₹1 crore",
                "10-year repayment period",
                "6-month moratorium on repayment",
                "Personal guarantees not required"
            ],
            "mudra_yojana": [
                "No collateral required",
                "Quick loan processing",
                "Flexible repayment tenor",
                "Covers micro-enterprises"
            ],
            "women_startup_program": [
                "Women-only priority",
                "Mentship programs included",
                "Lower interest rates",
                "Networking opportunities"
            ]
        }
        
        return benefits.get(scheme_id, [])
    
    def _get_application_steps(self, scheme_id: str) -> List[str]:
        """Get application steps for a scheme"""
        
        steps = {
            "startup_india": [
                "Register on Startup India portal",
                "Create detailed business plan",
                "Submit required documents",
                "Get DPIIT recognition"
            ],
            "standup_india": [
                "Check eligibility criteria",
                "Prepare business plan",
                "Approach nearest bank",
                "Submit application",
                "Get offer letter within 5 days"
            ],
            "mudra_yojana": [
                "Fill Mudra loan application",
                "Approach bank or NBFC partner",
                "Submit business plan",
                "Process (2-3 weeks)",
                "Disbursal upon approval"
            ],
            "women_startup_program": [
                "Register as woman entrepreneur",
                "Complete application form",
                "Business plan submission",
                "Selection interview",
                "Final approval"
            ]
        }
        
        return steps.get(scheme_id, [])


# Module initialization
funding_engine_service = FundingEngineService()
