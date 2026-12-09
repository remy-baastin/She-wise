"""
MongoDB Database Service for SHE-AGENT
Handles user personas, income plans, and cached responses
"""

from pymongo import MongoClient
from datetime import datetime
import os

class DatabaseService:
    def __init__(self):
        self.client = None
        self.db = None
        self._connect()
    
    def _connect(self):
        """Connect to MongoDB"""
        try:
            mongodb_uri = os.environ.get("MONGODB_URI", "mongodb://localhost:27017/she-agent")
            self.client = MongoClient(mongodb_uri, serverSelectionTimeoutMS=2000)
            self.client.admin.command("ping")
            self.db = self.client.get_database()
            print("[OK] Connected to MongoDB")
        except Exception as e:
            # No MongoDB reachable: fall back to an in-memory store so the app
            # still runs for local demos. Data is lost when the server restarts.
            print(f"[WARNING] MongoDB unavailable ({e.__class__.__name__}); using in-memory store")
            try:
                import mongomock
                self.client = mongomock.MongoClient()
                self.db = self.client.get_database("she-agent")
            except ImportError:
                self.db = None
    
    def is_connected(self):
        """Check if database is connected"""
        return self.db is not None
    
    # ==================== USER PERSONAS ====================
    
    def save_persona(self, user_id: str, persona: dict) -> bool:
        """Save or update user persona"""
        if not self.is_connected():
            return False
        
        try:
            persona['user_id'] = user_id
            persona['updated_at'] = datetime.now()
            
            self.db.personas.update_one(
                {'user_id': user_id},
                {'$set': persona},
                upsert=True
            )
            return True
        except Exception as e:
            print(f"Error saving persona: {e}")
            return False
    
    def get_persona(self, user_id: str) -> dict:
        """Get user persona by ID"""
        if not self.is_connected():
            return None
        
        try:
            return self.db.personas.find_one({'user_id': user_id}, {'_id': 0})
        except Exception as e:
            print(f"Error getting persona: {e}")
            return None
    
    # ==================== INCOME PLANS ====================
    
    def save_plan(self, user_id: str, plan: dict) -> bool:
        """Save user's income plan"""
        if not self.is_connected():
            return False
        
        try:
            plan_doc = {
                'user_id': user_id,
                'plan': plan,
                'created_at': datetime.now(),
                'status': 'active'
            }
            
            self.db.plans.insert_one(plan_doc)
            return True
        except Exception as e:
            print(f"Error saving plan: {e}")
            return False
    
    def get_plan(self, user_id: str) -> dict:
        """Get latest plan for user"""
        if not self.is_connected():
            return None
        
        try:
            return self.db.plans.find_one(
                {'user_id': user_id},
                {'_id': 0},
                sort=[('created_at', -1)]
            )
        except Exception as e:
            print(f"Error getting plan: {e}")
            return None
    
    def get_user_plans(self, user_id: str, limit: int = 10) -> list:
        """Get all plans for a user"""
        if not self.is_connected():
            return []
        
        try:
            cursor = self.db.plans.find(
                {'user_id': user_id},
                {'_id': 0}
            ).sort('created_at', -1).limit(limit)
            return list(cursor)
        except Exception as e:
            print(f"Error getting plans: {e}")
            return []
    
    # ==================== CACHED RESPONSES ====================
    
    def cache_response(self, cache_key: str, response: dict, ttl_hours: int = 24) -> bool:
        """Cache an API response"""
        if not self.is_connected():
            return False
        
        try:
            cache_doc = {
                'cache_key': cache_key,
                'response': response,
                'created_at': datetime.now(),
                'ttl_hours': ttl_hours
            }
            
            self.db.cache.update_one(
                {'cache_key': cache_key},
                {'$set': cache_doc},
                upsert=True
            )
            return True
        except Exception as e:
            print(f"Error caching response: {e}")
            return False
    
    def get_cached_response(self, cache_key: str) -> dict:
        """Get cached response if not expired"""
        if not self.is_connected():
            return None
        
        try:
            cached = self.db.cache.find_one({'cache_key': cache_key})
            if cached:
                # Check if expired
                age_hours = (datetime.now() - cached['created_at']).total_seconds() / 3600
                if age_hours < cached.get('ttl_hours', 24):
                    return cached['response']
                else:
                    # Delete expired cache
                    self.db.cache.delete_one({'cache_key': cache_key})
            return None
        except Exception as e:
            print(f"Error getting cached response: {e}")
            return None
    
    # ==================== ANALYTICS ====================
    
    def log_skill_analysis(self, user_id: str, skill: str, skill_level: str) -> bool:
        """Log skill analysis for analytics"""
        if not self.is_connected():
            return False
        
        try:
            log_doc = {
                'user_id': user_id,
                'skill': skill,
                'skill_level': skill_level,
                'timestamp': datetime.now()
            }
            self.db.skill_analytics.insert_one(log_doc)
            return True
        except Exception as e:
            print(f"Error logging analytics: {e}")
            return False
    
    def get_skill_stats(self) -> dict:
        """Get aggregated skill statistics"""
        if not self.is_connected():
            return {}
        
        try:
            pipeline = [
                {'$group': {
                    '_id': '$skill',
                    'count': {'$sum': 1}
                }},
                {'$sort': {'count': -1}},
                {'$limit': 10}
            ]
            
            results = list(self.db.skill_analytics.aggregate(pipeline))
            return {item['_id']: item['count'] for item in results}
        except Exception as e:
            print(f"Error getting stats: {e}")
            return {}
    
    # ==================== FEEDBACK ====================
    
    def save_feedback(self, user_id: str, feedback: dict) -> bool:
        """Save user feedback"""
        if not self.is_connected():
            return False
        
        try:
            feedback_doc = {
                'user_id': user_id,
                'feedback': feedback,
                'timestamp': datetime.now()
            }
            self.db.feedback.insert_one(feedback_doc)
            return True
        except Exception as e:
            print(f"Error saving feedback: {e}")
            return False
    
    # ==================== SCHEME APPLICATIONS ====================
    
    def save_application(self, application: dict) -> bool:
        """Save scheme application"""
        if not self.is_connected():
            return False
        
        try:
            application['saved_at'] = datetime.now()
            self.db.applications.insert_one(application)
            return True
        except Exception as e:
            print(f"Error saving application: {e}")
            return False
    
    def get_application(self, application_id: str) -> dict:
        """Get application by ID"""
        if not self.is_connected():
            return None
        
        try:
            return self.db.applications.find_one(
                {'applicationId': application_id},
                {'_id': 0}
            )
        except Exception as e:
            print(f"Error getting application: {e}")
            return None
    
    def get_user_applications(self, user_id: str) -> list:
        """Get all applications for a user"""
        if not self.is_connected():
            return []
        
        try:
            return list(self.db.applications.find(
                {'userId': user_id},
                {'_id': 0}
            ).sort('createdAt', -1))
        except Exception as e:
            print(f"Error getting applications: {e}")
            return []
    
    def update_application_status(self, application_id: str, status: str, notes: str = "") -> bool:
        """Update application status"""
        if not self.is_connected():
            return False
        
        try:
            update_data = {
                'status': status,
                'updatedAt': datetime.now()
            }
            if notes:
                update_data['notes'] = notes
            
            self.db.applications.update_one(
                {'applicationId': application_id},
                {'$set': update_data}
            )
            return True
        except Exception as e:
            print(f"Error updating application: {e}")
            return False
    
    # ==================== RECOMMENDATIONS ====================
    
    def save_recommendations(self, user_id: str, recommendations: dict) -> bool:
        """Save AI recommendations for user"""
        if not self.is_connected():
            return False
        
        try:
            rec_doc = {
                'userId': user_id,
                'recommendations': recommendations,
                'createdAt': datetime.now(),
                'status': 'active'
            }
            self.db.recommendations.insert_one(rec_doc)
            return True
        except Exception as e:
            print(f"Error saving recommendations: {e}")
            return False
    
    def get_latest_recommendations(self, user_id: str) -> dict:
        """Get latest recommendations for user"""
        if not self.is_connected():
            return None
        
        try:
            return self.db.recommendations.find_one(
                {'userId': user_id},
                {'_id': 0},
                sort=[('createdAt', -1)]
            )
        except Exception as e:
            print(f"Error getting recommendations: {e}")
            return None    
    # ==================== SAVED SCHEMES ====================
    
    def save_scheme_to_profile(self, user_id: str, scheme_id: str, scheme_data: dict) -> bool:
        """Save scheme to user's profile"""
        if not self.is_connected():
            return False
        
        try:
            # Check if already saved to prevent duplicates
            existing = self.db.saved_schemes.find_one({
                'userId': user_id,
                'schemeId': scheme_id
            })
            
            if existing:
                return False  # Already saved
            
            saved_scheme = {
                'userId': user_id,
                'schemeId': scheme_id,
                'schemeName': scheme_data.get('name', ''),
                'eligibilityScore': scheme_data.get('eligibilityScore', 0),
                'savedAt': datetime.now(),
                'schemeData': scheme_data
            }
            self.db.saved_schemes.insert_one(saved_scheme)
            return True
        except Exception as e:
            print(f"Error saving scheme: {e}")
            return False
    
    def get_saved_schemes(self, user_id: str) -> list:
        """Get all saved schemes for a user"""
        if not self.is_connected():
            return []
        
        try:
            return list(self.db.saved_schemes.find(
                {'userId': user_id},
                {'_id': 0}
            ).sort('savedAt', -1))
        except Exception as e:
            print(f"Error getting saved schemes: {e}")
            return []
    
    def remove_saved_scheme(self, user_id: str, scheme_id: str) -> bool:
        """Remove saved scheme from user's profile"""
        if not self.is_connected():
            return False
        
        try:
            result = self.db.saved_schemes.delete_one({
                'userId': user_id,
                'schemeId': scheme_id
            })
            return result.deleted_count > 0
        except Exception as e:
            print(f"Error removing saved scheme: {e}")
            return False
    
    def update_scheme_eligibility(self, user_id: str, scheme_id: str, new_score: int) -> bool:
        """Update eligibility score for saved scheme"""
        if not self.is_connected():
            return False
        
        try:
            self.db.saved_schemes.update_one(
                {'userId': user_id, 'schemeId': scheme_id},
                {'$set': {
                    'eligibilityScore': new_score,
                    'recalculatedAt': datetime.now()
                }}
            )
            return True
        except Exception as e:
            print(f"Error updating eligibility: {e}")
            return False
    
    # ==================== APPLICATION TRACKING ====================
    
    def track_application_status(self, user_id: str, scheme_id: str, status: str, scheme_data: dict = None) -> bool:
        """Track application status for a scheme"""
        if not self.is_connected():
            return False
        
        try:
            tracking_data = {
                'userId': user_id,
                'schemeId': scheme_id,
                'status': status,
                'lastUpdated': datetime.now()
            }
            
            if scheme_data:
                tracking_data['schemeName'] = scheme_data.get('name', '')
            
            # Upsert - update if exists, insert if not
            self.db.application_tracking.update_one(
                {'userId': user_id, 'schemeId': scheme_id},
                {'$set': tracking_data},
                upsert=True
            )
            return True
        except Exception as e:
            print(f"Error tracking application: {e}")
            return False
    
    def get_application_tracking(self, user_id: str) -> list:
        """Get all tracked applications for a user"""
        if not self.is_connected():
            return []
        
        try:
            return list(self.db.application_tracking.find(
                {'userId': user_id},
                {'_id': 0}
            ).sort('lastUpdated', -1))
        except Exception as e:
            print(f"Error getting tracked applications: {e}")
            return []
    
    def get_tracked_application(self, user_id: str, scheme_id: str) -> dict:
        """Get tracking info for specific application"""
        if not self.is_connected():
            return None
        
        try:
            return self.db.application_tracking.find_one(
                {'userId': user_id, 'schemeId': scheme_id},
                {'_id': 0}
            )
        except Exception as e:
            print(f"Error getting tracked application: {e}")
            return None


# Shared instance imported by the API routes (`from database import db_service`)
db_service = DatabaseService()
