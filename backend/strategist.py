"""
AI Business Growth Strategist Engine for SHE-AGENT
Generates intelligent, data-driven recommendations based on user profile
"""

import json
from typing import Dict, List, Any
import google.generativeai as genai
from datetime import datetime, timedelta

class BusinessStrategist:
    """AI-powered business strategy engine for women entrepreneurs"""
    
    def __init__(self, gemini_model):
        self.model = gemini_model
        
    def analyze_user_profile(self, user_profile: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze user profile and return structured recommendations
        
        Args:
            user_profile: User data including age, location, capital, hours, experience, etc.
        
        Returns:
            Structured JSON with business recommendations
        """
        
        prompt = f"""
You are an expert AI Business Growth Strategist specializing in guiding women and transgender entrepreneurs.

Analyze this user profile and provide practical, data-driven business recommendations:

USER PROFILE:
{json.dumps(user_profile, indent=2)}

Based on this profile, provide recommendations in the EXACT JSON format below. Be specific, practical, and realistic.

{{
    "businessModelRecommendation": {{
        "recommendedModel": "Choose from: Home-based, Small shop, Physical outlet, Online store, Hybrid model",
        "confidence": "85-95%",
        "reasoning": "Why this model fits the user's profile, capital, and location"
    }},
    "hiringRecommendation": {{
        "hireNow": true/false,
        "idealEmployees": "Number and type of employees needed",
        "timeline": "When to hire (e.g., after 3 months)",
        "salary range": "Monthly salary range in INR",
        "reasoning": "Justification based on current revenue and growth"
    }},
    "loanAdvice": {{
        "applyNow": true/false,
        "suggestedAmountRange": "Min-Max in INR",
        "idealScheme": "Specific government scheme name and code",
        "riskLevel": "Low/Medium/High",
        "repaymentCapability": "Analysis of repayment capacity",
        "reasoning": "Why now/later, risk assessment"
    }},
    "expansionStrategy": {{
        "currentPhase": "Startup/Growth/Scale phase",
        "timelineMonths": "Number of months before expansion",
        "expandToModel": "Next business model to adopt",
        "expectedROI": "X% over Y months",
        "strategySteps": [
            "Step 1: Description with timeline",
            "Step 2: Description with timeline",
            "Step 3: Description with timeline"
        ]
    }},
    "riskReductionPlan": [
        {{
            "risk": "Specific risk identified",
            "mitigation": "How to reduce this risk",
            "timeline": "When to implement",
            "estimatedCost": "If applicable"
        }}
    ],
    "profitOutlook": {{
        "3MonthProjection": "INR XXXX per month, Reasoning",
        "6MonthProjection": "INR XXXX per month, Reasoning",
        "sustainabilityScore": "X/10 - Long-term viability assessment"
    }},
    "marketStrategy": {{
        "competitiveAdvantage": "What differentiates from competitors",
        "pricingAdvice": "Specific price points in INR with justification",
        "targetCustomers": "Detailed target segment (age, income, needs)",
        "marketingChannels": [
            "Channel 1: Why this channel and budget estimate",
            "Channel 2: Why this channel and budget estimate"
        ],
        "demandOutlook": "Market opportunity analysis"
    }},
    "governmentSchemes": {{
        "applicableSchemes": [
            {{
                "schemeName": "Scheme name",
                "schemeCode": "Code",
                "benefitAmount": "Amount in INR",
                "eligibility": "Who qualifies",
                "applicationUrl": "Where to apply",
                "documentRequired": ["doc1", "doc2"]
            }}
        ],
        "recommendedScheme": "Best fit scheme with reason"
    }},
    "actionPlan": {{
        "month1": ["Action 1", "Action 2"],
        "month23": ["Action 1", "Action 2"],
        "month46": ["Action 1", "Action 2"]
    }}
}}

IMPORTANT:
- Be specific with numbers and amounts
- Base recommendations on the user's actual profile
- Mention specific government schemes applicable to their situation
- Avoid generic advice
- Include realistic timelines and costs
- Consider their location, capital, and experience level
- Be encouraging but realistic
"""
        
        try:
            response = self.model.generate_content(
                prompt,
                generation_config={
                    "temperature": 0.3,  # Lower for more structured output
                    "top_p": 0.8,
                    "top_k": 40,
                    "max_output_tokens": 3000,
                }
            )
            
            # Extract JSON from response
            response_text = response.text
            
            # Try to parse JSON from response
            json_start = response_text.find('{')
            json_end = response_text.rfind('}') + 1
            
            if json_start != -1 and json_end > json_start:
                json_str = response_text[json_start:json_end]
                recommendations = json.loads(json_str)
                recommendations['timestamp'] = datetime.now().isoformat()
                recommendations['userProfile'] = user_profile
                return recommendations
            else:
                return {
                    "error": "Could not parse recommendations",
                    "rawResponse": response_text
                }
                
        except Exception as e:
            return {
                "error": f"Strategy generation failed: {str(e)}"
            }
    
    def get_scheme_recommendations(self, user_profile: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Get applicable government schemes for user
        """
        
        schemes_database = [
            {
                "schemeName": "Pradhan Mantri Mahila Shakti Kendra",
                "schemeCode": "PMMS",
                "benefitAmount": "Up to ₹5,00,000",
                "description": "Support for women entrepreneurs through establishment of centers",
                "eligibility": "Women groups, cooperatives, NGOs",
                "applicationUrl": "https://wcd.gov.in",
                "documentRequired": ["Aadhar", "PAN", "Business Plan", "Bank Account"],
                "targetStates": ["All States"]
            },
            {
                "schemeName": "Stand-Up India Scheme",
                "schemeCode": "SUI",
                "benefitAmount": "₹10,00,000 to ₹1,00,00,000",
                "description": "Loans for startups by SC/ST and women",
                "eligibility": "Women entrepreneurs, SC/ST individuals, age 18+",
                "applicationUrl": "https://standupmitra.in",
                "documentRequired": ["Aadhar", "Business Plan", "Bank Statements", "Collateral details"],
                "targetStates": ["All States"],
                "bankPartners": ["HDFC", "ICICI", "SBI", "Axis"]
            },
            {
                "schemeName": "Pradhan Mantri Mudra Yojana",
                "schemeCode": "PMMY",
                "benefitAmount": "₹50,000 to ₹10,00,000",
                "description": "Loans without collateral for micro-enterprise",
                "eligibility": "All individuals starting micro-enterprises",
                "applicationUrl": "https://www.mudra.org.in",
                "documentRequired": ["Aadhar", "PAN", "Business Plan", "Bank Account"],
                "categories": ["Shishu (up to 50K)", "Kishore (50K-5L)", "Tarun (5L-10L)"]
            },
            {
                "schemeName": "Mahila Samman Savings Certificate",
                "schemeCode": "MSSC",
                "benefitAmount": "₹2,00,000 fixed deposit",
                "description": "Fixed deposit scheme for women with special interest rate",
                "eligibility": "Women of age 18+ years",
                "applicationUrl": "https://www.sbi.co.in",
                "interestRate": "5.3% to 7.2%",
                "maturityPeriod": "2 years, 5 years, 7 years"
            },
            {
                "schemeName": "Indira Gandhi Matritva Sahyog Yojana",
                "schemeCode": "IGMSY",
                "benefitAmount": "₹6,000 cash assistance",
                "description": "Cash assistance for pregnant and lactating women",
                "eligibility": "Pregnant and lactating women, age 19+",
                "applicationUrl": "https://wcd.gov.in",
                "documentRequired": ["Aadhar", "MCH Card", "Bank Account"]
            },
            {
                "schemeName": "National Family Support Programme",
                "schemeCode": "NFSP",
                "benefitAmount": "₹10,000",
                "description": "Support to elderly person, disabled, destitute persons",
                "eligibility": "Below poverty line households",
                "applicationUrl": "https://wcd.gov.in",
                "documentRequired": ["BPL Certificate", "Aadhar", "Bank Account"]
            },
            {
                "schemeName": "Mahila Coir Yojana",
                "schemeCode": "MCY",
                "benefitAmount": "₹4,00,000 to ₹6,00,000",
                "description": "Subsidy for women in coir industry",
                "eligibility": "Women involved in coir production/processing",
                "applicationUrl": "https://coirboard.gov.in",
                "documentRequired": ["Aadhar", "Business License", "Photo"]
            },
            {
                "schemeName": "PMEGP - Prime Minister Employment Generation Programme",
                "schemeCode": "PMEGP",
                "benefitAmount": "₹5,00,000 to ₹25,00,000",
                "description": "Subsidy and loans for new business units",
                "eligibility": "All individuals, 25%+ subsidy for women, SC/ST",
                "applicationUrl": "https://pmegp.gov.in",
                "documentRequired": ["10th Pass Certificate", "Training Certificate", "Project Report"],
                "subsidy": "25% of project cost for women (rural), 35% for SC/ST"
            },
            {
                "schemeName": "NABARD - National Agriculture Bank for Rural Development",
                "schemeCode": "NABARD",
                "benefitAmount": "₹50,000 to ₹10,00,000",
                "description": "Loans for agriculture, rural enterprises",
                "eligibility": "Rural entrepreneurs, agriculturalists",
                "applicationUrl": "https://www.nabard.org",
                "documentRequired": ["Land ownership docs", "Aadhar", "Income certificate"],
                "interestRate": "4% to 8% per annum"
            },
            {
                "schemeName": "One District One Product (ODOP)",
                "schemeCode": "ODOP",
                "benefitAmount": "Up to ₹20,00,000 loan with 5% subsidy",
                "description": "Support for traditional/artisan products",
                "eligibility": "Producers of traditional products",
                "applicationUrl": "https://www.odoputtarpradesh.in",
                "documentRequired": ["Aadhar", "Business Registration", "Bank Account"],
                "applicableFor": ["Handicrafts", "Textiles", "Agro-products"]
            },
            {
                "schemeName": "Skill India Mission",
                "schemeCode": "SIM",
                "benefitAmount": "Free skill training + ₹8,000 monthly stipend",
                "description": "Skill development training and employment",
                "eligibility": "Youth aged 18-45, women preferred",
                "applicationUrl": "https://www.skillindia.gov.in",
                "duration": "3-12 months training",
                "placementAssistance": "Yes"
            }
        ]
        
        # Filter applicable schemes based on user profile
        applicable_schemes = []
        
        for scheme in schemes_database:
            # All schemes applicable to women interested in entrepreneurship
            applicable_schemes.append(scheme)
        
        return applicable_schemes
    
    def calculate_financial_projections(self, user_profile: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculate realistic financial projections based on user profile
        """
        
        # Base calculations
        capital = user_profile.get('available_capital', 0)
        hours = user_profile.get('work_hours_per_day', 4)
        experience = user_profile.get('experience_years', 0)
        market_demand = user_profile.get('market_demand_score', 50)
        risk_score = user_profile.get('risk_score', 50)
        
        # Calculate monthly revenue estimate
        # Base: ₹200 per working hour (adjustable based on skill)
        base_hourly_rate = 200
        
        # Experience bonus
        experience_multiplier = 1 + (experience * 0.15)  # 15% increase per year
        
        # Market demand impact
        demand_multiplier = 1 + (market_demand / 100)
        
        # Calculate monthly revenue
        working_days = 22  # Average working days
        monthly_hours = hours * working_days
        base_monthly_revenue = monthly_hours * base_hourly_rate
        
        # Apply multipliers
        projected_monthly_revenue = int(
            base_monthly_revenue * experience_multiplier * demand_multiplier
        )
        
        # Estimate expenses (60-70% of revenue typically)
        expense_ratio = 0.65 - (experience_multiplier * 0.05)
        monthly_expenses = int(projected_monthly_revenue * expense_ratio)
        
        # Calculate monthly profit
        monthly_profit = projected_monthly_revenue - monthly_expenses
        
        return {
            "month1_revenue": int(projected_monthly_revenue * 0.7),  # 70% ramp-up
            "month3_revenue": int(projected_monthly_revenue * 0.9),  # 90% 
            "month6_revenue": projected_monthly_revenue,  # Full
            "month1_profit": int((projected_monthly_revenue * 0.7) * (1 - expense_ratio)),
            "month3_profit": int((projected_monthly_revenue * 0.9) * (1 - expense_ratio)),
            "month6_profit": monthly_profit,
            "payback_period": self._calculate_payback_period(capital, monthly_profit),
            "roi_12_months": self._calculate_roi(capital, monthly_profit, 12)
        }
    
    def _calculate_payback_period(self, capital: float, monthly_profit: float) -> str:
        """Calculate payback period in months"""
        if monthly_profit <= 0:
            return "Negative - requires restructuring"
        
        months = capital / monthly_profit
        
        if months < 1:
            return "Less than 1 month"
        elif months <= 6:
            return f"{int(months)} months"
        elif months <= 12:
            return f"{int(months)} months"
        else:
            return f"{int(months)} months (>1 year)"
    
    def _calculate_roi(self, capital: float, monthly_profit: float, months: int) -> str:
        """Calculate ROI for given period"""
        if capital <= 0:
            return "N/A"
        
        total_profit = monthly_profit * months
        roi = (total_profit / capital) * 100
        return f"{int(roi)}%"
