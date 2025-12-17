"""
Firebase Integration for SHE-AGENT
Alternative database service using Firebase
"""

import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime
import os

class FirebaseService:
    def __init__(self):
        self.db = None
        self._initialized = False
        self._initialize()
    
    def _initialize(self):
        """Initialize Firebase Admin SDK"""
        try:
            cred_path = os.environ.get("FIREBASE_PRIVATE_KEY_PATH")
            if cred_path and os.path.exists(cred_path):
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
                self.db = firestore.client()
                self._initialized = True
                print("✅ Connected to Firebase")
            else:
                print("⚠️ Firebase credentials not found - using in-memory storage")
        except Exception as e:
            print(f"❌ Firebase initialization failed: {e}")
    
    def is_connected(self):
        return self._initialized and self.db is not None
    
    # ==================== USER PERSONAS ====================
    
    def save_persona(self, user_id: str, persona: dict) -> bool:
        """Save user persona to Firestore"""
        if not self.is_connected():
            return False
        
        try:
            persona['updated_at'] = datetime.now().isoformat()
            self.db.collection('personas').document(user_id).set(persona, merge=True)
            return True
        except Exception as e:
            print(f"Error saving persona to Firebase: {e}")
            return False
    
    def get_persona(self, user_id: str) -> dict:
        """Get user persona from Firestore"""
        if not self.is_connected():
            return None
        
        try:
            doc = self.db.collection('personas').document(user_id).get()
            return doc.to_dict() if doc.exists else None
        except Exception as e:
            print(f"Error getting persona from Firebase: {e}")
            return None
    
    # ==================== INCOME PLANS ====================
    
    def save_plan(self, user_id: str, plan: dict) -> bool:
        """Save income plan to Firestore"""
        if not self.is_connected():
            return False
        
        try:
            plan_doc = {
                'user_id': user_id,
                'plan': plan,
                'created_at': datetime.now().isoformat(),
                'status': 'active'
            }
            self.db.collection('plans').add(plan_doc)
            return True
        except Exception as e:
            print(f"Error saving plan to Firebase: {e}")
            return False
    
    def get_plan(self, user_id: str) -> dict:
        """Get latest plan for user from Firestore"""
        if not self.is_connected():
            return None
        
        try:
            docs = self.db.collection('plans')\
                .where('user_id', '==', user_id)\
                .order_by('created_at', direction=firestore.Query.DESCENDING)\
                .limit(1)\
                .get()
            
            for doc in docs:
                return doc.to_dict()
            return None
        except Exception as e:
            print(f"Error getting plan from Firebase: {e}")
            return None
    
    # ==================== CACHED RESPONSES ====================
    
    def cache_response(self, cache_key: str, response: dict) -> bool:
        """Cache response in Firestore"""
        if not self.is_connected():
            return False
        
        try:
            cache_doc = {
                'response': response,
                'created_at': datetime.now().isoformat()
            }
            self.db.collection('cache').document(cache_key).set(cache_doc)
            return True
        except Exception as e:
            print(f"Error caching in Firebase: {e}")
            return False
    
    def get_cached_response(self, cache_key: str) -> dict:
        """Get cached response from Firestore"""
        if not self.is_connected():
            return None
        
        try:
            doc = self.db.collection('cache').document(cache_key).get()
            if doc.exists:
                data = doc.to_dict()
                # Check if cache is less than 24 hours old
                created = datetime.fromisoformat(data.get('created_at', ''))
                age_hours = (datetime.now() - created).total_seconds() / 3600
                if age_hours < 24:
                    return data.get('response')
            return None
        except Exception as e:
            print(f"Error getting cache from Firebase: {e}")
            return None


# Create singleton instance
firebase_service = FirebaseService()
