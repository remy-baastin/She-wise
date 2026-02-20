"""
Admin Panel Routes
Dynamic scheme management and platform configuration
"""

from flask import Blueprint, request, jsonify
from datetime import datetime
from config.settings import FUNDING_SCHEMES
import json

# Create admin blueprint
admin = Blueprint('admin', __name__, url_prefix='/api/admin')

# In-memory storage for dynamic scheme updates (replace with database in production)
dynamic_schemes = dict(FUNDING_SCHEMES)

# ==================== UTILITY FUNCTIONS ====================

def require_admin_key(f):
    """Decorator to check admin authentication"""
    def decorated_function(*args, **kwargs):
        admin_key = request.headers.get('X-Admin-Key')
        expected_key = os.environ.get('ADMIN_KEY', 'admin-secret-key-2024')
        
        if admin_key != expected_key:
            return jsonify({
                "success": False,
                "error": "Unauthorized: Invalid admin key"
            }), 401
        
        return f(*args, **kwargs)
    
    decorated_function.__name__ = f.__name__
    return decorated_function

# ==================== SCHEME MANAGEMENT ENDPOINTS ====================

@admin.route('/schemes', methods=['GET'])
@require_admin_key
def get_all_schemes():
    """Get all government schemes"""
    return jsonify({
        "success": True,
        "data": dynamic_schemes,
        "count": len(dynamic_schemes),
        "timestamp": datetime.now().isoformat()
    })

@admin.route('/schemes', methods=['POST'])
@require_admin_key
def create_scheme():
    """
    Create a new government scheme
    
    Request body:
    {
        "scheme_id": "unique_id",
        "name": "Scheme Name",
        "min_age": 18,
        "max_age": 65,
        "min_capital": 5000,
        "max_capital": 500000,
        "interest_rate": 3.5,
        "duration_months": 84,
        "priority_sectors": ["IT", "healthcare"],
        "women_only": false
    }
    """
    try:
        data = request.get_json()
        required_fields = ['scheme_id', 'name', 'min_capital', 'max_capital']
        
        if not data or not all(field in data for field in required_fields):
            return jsonify({
                "success": False,
                "error": f"Missing required fields: {', '.join(required_fields)}"
            }), 400
        
        scheme_id = data['scheme_id']
        
        if scheme_id in dynamic_schemes:
            return jsonify({
                "success": False,
                "error": f"Scheme '{scheme_id}' already exists"
            }), 409
        
        # Create new scheme
        new_scheme = {
            "name": data.get('name'),
            "min_age": data.get('min_age', 18),
            "max_age": data.get('max_age', 65),
            "min_capital": data.get('min_capital'),
            "max_capital": data.get('max_capital'),
            "interest_rate": data.get('interest_rate', 4.0),
            "duration_months": data.get('duration_months', 60),
            "priority_sectors": data.get('priority_sectors', ['all']),
            "women_only": data.get('women_only', False)
        }
        
        dynamic_schemes[scheme_id] = new_scheme
        
        return jsonify({
            "success": True,
            "message": f"Scheme '{scheme_id}' created successfully",
            "data": new_scheme
        }), 201
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@admin.route('/schemes/<scheme_id>', methods=['GET'])
@require_admin_key
def get_scheme(scheme_id):
    """Get a specific scheme"""
    if scheme_id not in dynamic_schemes:
        return jsonify({
            "success": False,
            "error": f"Scheme '{scheme_id}' not found"
        }), 404
    
    return jsonify({
        "success": True,
        "data": dynamic_schemes[scheme_id]
    })

@admin.route('/schemes/<scheme_id>', methods=['PUT'])
@require_admin_key
def update_scheme(scheme_id):
    """
    Update a government scheme
    
    Request body: (partial update, only include fields to change)
    {
        "interest_rate": 3.0,
        "max_capital": 1000000
    }
    """
    try:
        if scheme_id not in dynamic_schemes:
            return jsonify({
                "success": False,
                "error": f"Scheme '{scheme_id}' not found"
            }), 404
        
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "No data provided for update"
            }), 400
        
        # Update only provided fields
        for key, value in data.items():
            if key in dynamic_schemes[scheme_id]:
                dynamic_schemes[scheme_id][key] = value
        
        return jsonify({
            "success": True,
            "message": f"Scheme '{scheme_id}' updated successfully",
            "data": dynamic_schemes[scheme_id]
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@admin.route('/schemes/<scheme_id>', methods=['DELETE'])
@require_admin_key
def delete_scheme(scheme_id):
    """Delete a government scheme"""
    try:
        if scheme_id not in dynamic_schemes:
            return jsonify({
                "success": False,
                "error": f"Scheme '{scheme_id}' not found"
            }), 404
        
        deleted_scheme = dynamic_schemes.pop(scheme_id)
        
        return jsonify({
            "success": True,
            "message": f"Scheme '{scheme_id}' deleted successfully",
            "data": deleted_scheme
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# ==================== STATISTICS & REPORTING ====================

@admin.route('/statistics/schemes', methods=['GET'])
@require_admin_key
def get_scheme_statistics():
    """Get statistics about government schemes"""
    
    total_schemes = len(dynamic_schemes)
    women_exclusive = sum(1 for s in dynamic_schemes.values() if s.get('women_only'))
    avg_interest_rate = sum(s.get('interest_rate', 0) for s in dynamic_schemes.values()) / total_schemes if total_schemes > 0 else 0
    
    capital_distribution = {
        "1-5 lakhs": sum(1 for s in dynamic_schemes.values() if s.get('max_capital', 0) <= 500000),
        "5-10 lakhs": sum(1 for s in dynamic_schemes.values() if 500000 < s.get('max_capital', 0) <= 1000000),
        "10+ lakhs": sum(1 for s in dynamic_schemes.values() if s.get('max_capital', 0) > 1000000)
    }
    
    return jsonify({
        "success": True,
        "data": {
            "totalSchemes": total_schemes,
            "womenExclusiveSchemes": women_exclusive,
            "averageInterestRate": round(avg_interest_rate, 2),
            "capitalDistribution": capital_distribution,
            "sectors": list(set(sector for s in dynamic_schemes.values() for sector in s.get('priority_sectors', [])))
        }
    })

@admin.route('/audit-log', methods=['GET'])
@require_admin_key
def get_audit_log():
    """Get audit log of changes (mock)"""
    
    # In production, maintain actual audit log in database
    return jsonify({
        "success": True,
        "data": [
            {
                "timestamp": datetime.now().isoformat(),
                "action": "scheme_update",
                "scheme_id": "startup_india",
                "administrator": "system",
                "changes": {"interest_rate": "3.5 → 3.2"}
            }
        ],
        "message": "Implement actual audit logging in production"
    })

# ==================== BULK OPERATIONS ====================

@admin.route('/schemes/bulk-update', methods=['POST'])
@require_admin_key
def bulk_update_schemes():
    """
    Update multiple schemes at once
    
    Request body:
    {
        "updates": [
            {"scheme_id": "startup_india", "interest_rate": 3.0},
            {"scheme_id": "mudra_yojana", "max_capital": 600000}
        ]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'updates' not in data:
            return jsonify({
                "success": False,
                "error": "Missing 'updates' field"
            }), 400
        
        updates = data['updates']
        successful = 0
        failed = 0
        errors = []
        
        for update in updates:
            scheme_id = update.get('scheme_id')
            
            if not scheme_id or scheme_id not in dynamic_schemes:
                failed += 1
                errors.append(f"Scheme '{scheme_id}' not found")
                continue
            
            # Update scheme
            for key, value in update.items():
                if key != 'scheme_id' and key in dynamic_schemes[scheme_id]:
                    dynamic_schemes[scheme_id][key] = value
            
            successful += 1
        
        return jsonify({
            "success": True,
            "message": f"Updated {successful} schemes",
            "summary": {
                "successful": successful,
                "failed": failed,
                "errors": errors
            }
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# ==================== HEALTH & STATUS ====================

@admin.route('/status', methods=['GET'])
@require_admin_key
def admin_status():
    """Get admin panel status"""
    
    return jsonify({
        "success": True,
        "data": {
            "status": "operational",
            "schemeCount": len(dynamic_schemes),
            "lastUpdated": datetime.now().isoformat(),
            "version": "2.0.0",
            "modules": [
                "scheme-management",
                "statistics",
                "audit-log",
                "bulk-operations"
            ]
        }
    })
