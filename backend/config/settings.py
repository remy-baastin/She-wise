"""
Configuration Settings for SHE-AGENT
Central configuration for all modules and environments
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ==================== API CONFIGURATION ====================
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
GMAP_API_KEY = os.environ.get("GMAP_API_KEY", "")

# ==================== FLASK SETTINGS ====================
SECRET_KEY = os.environ.get("SECRET_KEY", "she-agent-secret-key-2024")
DEBUG = os.environ.get("DEBUG", "False").lower() == "true"
ENVIRONMENT = os.environ.get("ENVIRONMENT", "development")

# ==================== DATABASE SETTINGS ====================
MONGODB_URI = os.environ.get("MONGODB_URI", "mongodb://localhost:27017/she-agent")
FIREBASE_CONFIG = {
    "apiKey": os.environ.get("FIREBASE_API_KEY", ""),
    "authDomain": os.environ.get("FIREBASE_AUTH_DOMAIN", ""),
    "projectId": os.environ.get("FIREBASE_PROJECT_ID", ""),
    "storageBucket": os.environ.get("FIREBASE_STORAGE_BUCKET", ""),
    "messagingSenderId": os.environ.get("FIREBASE_MESSAGING_SENDER_ID", ""),
    "appId": os.environ.get("FIREBASE_APP_ID", "")
}

# ==================== SKILL INTELLIGENCE SETTINGS ====================
SKILL_INTELLIGENCE_CONFIG = {
    "min_demand_score": 0,
    "max_demand_score": 100,
    "regions": ["metro", "tier1", "tier2", "rural"],
    "skill_categories": [
        "tailoring", "cooking", "teaching", "handmade_crafts",
        "digital_services", "beauty", "home_organization", "writing"
    ]
}

# ==================== FUNDING ENGINE SETTINGS ====================
# Load real government schemes from verified data
import json
from pathlib import Path

_schemes_file = Path(__file__).parent.parent.parent / "data" / "indian_government_schemes.json"

FUNDING_SCHEMES = {}
if _schemes_file.exists():
    try:
        with open(_schemes_file, 'r') as f:
            _schemes_data = json.load(f)
            # Convert to scheme format
            for i, scheme in enumerate(_schemes_data.get('schemes', []), 1):
                FUNDING_SCHEMES[str(i)] = {
                    'id': str(i),
                    'name': scheme.get('schemeName', ''),
                    'organization': scheme.get('implementingOrganization', ''),
                    'officialWebsite': scheme.get('officialWebsite', ''),
                    'category': scheme.get('schemeCategory', ''),
                    'minAge': scheme.get('minAge'),
                    'maxAge': scheme.get('maxAge'),
                    'eligibleGender': scheme.get('eligibleGender', 'All'),
                    'businessFocus': scheme.get('businessTypeFocus', ''),
                    'financialSupport': scheme.get('financialSupportDetails', ''),
                    'targetGroup': scheme.get('targetGroup', ''),
                    'region': scheme.get('region', 'National'),
                    'lastUpdated': scheme.get('lastUpdatedYear', 2024),
                    'notes': scheme.get('notes', '')
                }
    except Exception as e:
        print(f"Warning: Could not load real schemes: {e}")
        # Fallback to mock schemes
        FUNDING_SCHEMES = get_mock_schemes()
else:
    # Fallback if file not found
    FUNDING_SCHEMES = get_mock_schemes()

def get_mock_schemes():
    """Fallback mock schemes if real data unavailable"""
    return {
        "1": {
            "id": "1",
            "name": "Mudra Yojana",
            "organization": "Ministry of MSME",
            "minAge": 18,
            "maxAge": None,
            "eligibleGender": "All",
            "businessFocus": "MSME",
            "financialSupport": "Loans up to Rs 10 lakhs",
            "targetGroup": "Micro and small enterprises"
        },
        "2": {
            "id": "2",
            "name": "Startup India",
            "organization": "DPIIT",
            "minAge": 21,
            "maxAge": None,
            "eligibleGender": "All",
            "businessFocus": "Tech startups",
            "financialSupport": "Tax exemption, capital gains exemption",
            "targetGroup": "Tech startups < 7 years"
        }
    }

# ==================== RISK ANALYSIS SETTINGS ====================
RISK_THRESHOLDS = {
    "low": {"min": 0, "max": 30},
    "medium": {"min": 30, "max": 60},
    "high": {"min": 60, "max": 100}
}

RISK_FACTORS = {
    "capital_availability": 0.2,
    "market_demand": 0.25,
    "experience_level": 0.15,
    "daily_hours": 0.15,
    "competition": 0.15,
    "location_feasibility": 0.1
}

# ==================== SIMULATION SETTINGS ====================
SIMULATION_CONFIG = {
    "months": 6,
    "min_daily_rate": 100,
    "max_daily_rate": 2500,
    "growth_rate": 0.08,  # 8% monthly growth typical
    "seasonal_variation": True
}

# ==================== READINESS SCORING ====================
READINESS_LEVELS = {
    "beginner": {"min": 0, "max": 33},
    "active_seller": {"min": 33, "max": 66},
    "growth_mode": {"min": 66, "max": 100}
}

READINESS_COMPONENTS = {
    "digital_literacy": 0.3,
    "business_readiness": 0.4,
    "execution_confidence": 0.3
}

# ==================== BENCHMARKING SETTINGS ====================
BENCHMARKING_CONFIG = {
    "min_sample_size": 50,
    "earning_buckets": ["0-10k", "10k-25k", "25k-50k", "50k+"]
}

# ==================== LOGISTICS SETTINGS ====================
LOGISTICS_CONFIG = {
    "delivery_cost_per_km": 2.5,
    "transport_types": ["personal", "public", "courier"],
    "max_delivery_distance": 50  # km
}

# ==================== AI MODEL SETTINGS ====================
AI_MODEL_CONFIG = {
    "primary": "gemini-2.5-flash",
    "fallback": ["gemini-1.5-flash", "gemini-pro"],
    "temperature": 0.7,
    "max_tokens": 2048
}

# ==================== LOGGING SETTINGS ====================
LOG_LEVEL = os.environ.get("LOG_LEVEL", "INFO")
LOG_FILE = "./logs/she-agent.log"
