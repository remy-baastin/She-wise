"""
Logistics Integration Module
Delivery logistics feasibility and cost analysis
"""

from config.settings import LOGISTICS_CONFIG
from typing import Dict, List
import math

class LogisticsService:
    """
    Service for logistics and delivery analysis.
    Estimates delivery costs, transport options, and feasibility.
    """
    
    def __init__(self):
        self.config = LOGISTICS_CONFIG
    
    def analyze_logistics_feasibility(self,
                                     skill_type: str,
                                     requires_delivery: bool,
                                     user_location: str,
                                     avg_delivery_distance: float = 10,
                                     transport_mode: str = "public") -> Dict:
        """
        Analyze logistics feasibility for a business
        
        Args:
            skill_type: Type of skill/service
            requires_delivery: Whether service requires physical delivery
            user_location: User's location
            avg_delivery_distance: Average delivery distance in km
            transport_mode: Transport mode (personal, public, courier)
            
        Returns:
            Logistics feasibility analysis
        """
        try:
            if not requires_delivery:
                return {
                    "success": True,
                    "requirement": "None",
                    "model": "Service-based (no delivery)",
                    "logisticsCost": 0,
                    "feasibility": "Optimal",
                    "advantages": [
                        "No delivery overhead",
                        "Unlimited geographic reach",
                        "Higher profit margins",
                        "Scalability potential"
                    ]
                }
            
            # Calculate logistics costs and feasibility
            costs = self._calculate_delivery_costs(
                avg_delivery_distance, transport_mode
            )
            
            accessibility = self._assess_transport_accessibility(user_location)
            
            feasibility_score = self._calculate_feasibility_score(
                avg_delivery_distance, transport_mode, accessibility
            )
            
            return {
                "success": True,
                "skill": skill_type,
                "requiresDelivery": requires_delivery,
                "location": user_location,
                "deliveryCostAnalysis": costs,
                "transportAccessibility": accessibility,
                "feasibilityScore": feasibility_score,
                "recommendation": self._get_logistics_recommendation(feasibility_score),
                "optimizedOptions": self._suggest_optimizations(
                    avg_delivery_distance, transport_mode
                ),
                "timestamp": __import__('datetime').datetime.now().isoformat()
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "data": None
            }
    
    def _calculate_delivery_costs(self, distance: float, transport_mode: str) -> Dict:
        """
        Calculate delivery costs based on distance and mode
        
        Args:
            distance: Delivery distance in km
            transport_mode: Mode of transport
            
        Returns:
            Delivery cost breakdown
        """
        
        # Cost per km by transport mode
        cost_per_km = {
            "personal": 5.0,      # Personal vehicle (fuel + depreciation)
            "public": 2.5,        # Public transport
            "courier": 15.0       # Courier service
        }
        
        rate = cost_per_km.get(transport_mode.lower(), 5.0)
        
        # Calculate trip cost
        one_way_cost = distance * rate
        round_trip_cost = one_way_cost * 2
        
        # Monthly costs (assuming 20 deliveries/month on average)
        monthly_cost = round_trip_cost * 20
        
        # Time analysis
        time_per_km = {
            "personal": 0.05,  # minutes per km
            "public": 0.10,
            "courier": 0.01    # Courier is fastest
        }
        
        time_rate = time_per_km.get(transport_mode.lower(), 0.05)
        one_way_time = distance * time_rate
        
        return {
            "transportMode": transport_mode,
            "distanceKm": distance,
            "costPerTrip": {
                "oneWay": round(one_way_cost, 2),
                "roundTrip": round(round_trip_cost, 2)
            },
            "monthlyCost": round(monthly_cost, 2),
            "costPerDelivery": round(round_trip_cost, 2),
            "timePerDelivery": {
                "oneWayMinutes": round(one_way_time, 1),
                "roundTripMinutes": round(one_way_time * 2, 1)
            },
            "impactOnProfitMargin": self._calculate_margin_impact(round_trip_cost),
            "costOptimization": self._suggest_cost_optimization(transport_mode, distance)
        }
    
    def _calculate_margin_impact(self, delivery_cost: float) -> Dict:
        """Calculate impact on profit margin"""
        
        # Assuming average service cost of ₹500-1000
        avg_service_cost = 750
        
        margin_percentage = ((avg_service_cost - delivery_cost) / avg_service_cost) * 100
        
        return {
            "assumedServiceCost": avg_service_cost,
            "deliveryCost": round(delivery_cost, 2),
            "remainingMargin": round(avg_service_cost - delivery_cost, 2),
            "marginPercentage": round(max(0, margin_percentage), 2),
            "assessment": "Healthy" if margin_percentage > 50 else "Acceptable" if margin_percentage > 30 else "Challenging"
        }
    
    def _assess_transport_accessibility(self, location: str) -> Dict:
        """
        Assess transport accessibility of location
        
        Args:
            location: Geographic location
            
        Returns:
            Transport accessibility assessment
        """
        
        # Mock assessment by location type
        assessments = {
            "metro": {
                "publicTransport": 95,
                "roadNetwork": 95,
                "courierServices": 100,
                "trafficCongestion": "High",
                "avgDeliveryTime": "2-4 hours"
            },
            "tier1": {
                "publicTransport": 80,
                "roadNetwork": 85,
                "courierServices": 90,
                "trafficCongestion": "Moderate",
                "avgDeliveryTime": "4-6 hours"
            },
            "tier2": {
                "publicTransport": 60,
                "roadNetwork": 75,
                "courierServices": 70,
                "trafficCongestion": "Low",
                "avgDeliveryTime": "6-8 hours"
            },
            "rural": {
                "publicTransport": 30,
                "roadNetwork": 50,
                "courierServices": 40,
                "trafficCongestion": "None",
                "avgDeliveryTime": "8-12 hours"
            }
        }
        
        # Determine location type from string
        location_type = self._categorize_location(location)
        
        return assessments.get(location_type, assessments["tier2"])
    
    def _categorize_location(self, location: str) -> str:
        """Categorize location string"""
        location_lower = location.lower()
        
        if any(word in location_lower for word in ["metro", "mumbai", "delhi", "bangalore", "chennai", "hyderabad"]):
            return "metro"
        elif any(word in location_lower for word in ["tier1", "tier-1", "pune", "ahmedabad", "kolkata"]):
            return "tier1"
        elif any(word in location_lower for word in ["tier2", "tier-2", "small", "town"]):
            return "tier2"
        else:
            return "rural"
    
    def _calculate_feasibility_score(self, distance: float, transport_mode: str, 
                                    accessibility: Dict) -> float:
        """
        Calculate overall logistics feasibility score (0-100)
        
        Args:
            distance: Delivery distance
            transport_mode: Transport mode
            accessibility: Transport accessibility data
            
        Returns:
            Feasibility score
        """
        
        score = 100
        
        # Distance factor (max 50km is feasible)
        if distance > 50:
            score -= (distance - 50) * 0.5
        
        # Transport mode factor
        if transport_mode.lower() == "personal":
            score -= 10  # Personal vehicle has cost and time overhead
        elif transport_mode.lower() == "public":
            pass  # Optimal
        elif transport_mode.lower() == "courier":
            score -= 5  # Courier is expensive
        
        # Accessibility factor
        avg_accessibility = (
            accessibility.get("publicTransport", 50) +
            accessibility.get("roadNetwork", 50) +
            accessibility.get("courierServices", 50)
        ) / 3
        
        score = score * (avg_accessibility / 100)
        
        return round(max(0, min(100, score)), 2)
    
    def _get_logistics_recommendation(self, feasibility_score: float) -> str:
        """Get recommendation based on feasibility score"""
        
        if feasibility_score > 75:
            return "Excellent logistics feasibility. Delivery-based model is highly viable."
        elif feasibility_score > 50:
            return "Good feasibility. Implement efficient delivery strategies."
        elif feasibility_score > 25:
            return "Moderate challenges. Consider alternatives like customer pickup."
        else:
            return "Difficult logistics. Focus on service-based or digital delivery."
    
    def _suggest_optimizations(self, distance: float, transport_mode: str) -> List[Dict]:
        """Suggest logistics optimizations"""
        
        suggestions = []
        
        # Distance optimization
        if distance > 15:
            suggestions.append({
                "type": "Distance Optimization",
                "suggestion": "Cluster deliveries in same area to reduce per-delivery distance",
                "expectedSavings": "20-30% on logistics costs"
            })
        
        # Transport mode optimization
        if transport_mode.lower() == "personal":
            suggestions.append({
                "type": "Transport Optimization",
                "suggestion": "Use public transport or negotiate courier rates for bulk deliveries",
                "expectedSavings": "30-40% on transport costs"
            })
        
        # Batch optimization
        suggestions.append({
            "type": "Operational Efficiency",
            "suggestion": "Batch orders and use fixed delivery days (e.g., Wednesdays/Saturdays)",
            "expectedSavings": "25-35% through route optimization"
        })
        
        # Digital delivery
        suggestions.append({
            "type": "Business Model",
            "suggestion": "Consider digital delivery (digital products, online consultations)",
            "expectedSavings": "100% elimination of logistics costs"
        })
        
        return suggestions[:3]  # Top 3 suggestions


# Module initialization
logistics_service = LogisticsService()
