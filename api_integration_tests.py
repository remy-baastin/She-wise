"""
End-to-End API Integration Testing
Tests all critical endpoints and data flow in SHE-AGENT
"""

import json
import requests
from typing import Dict, List
import time

class APITester:
    """Test SHE-AGENT API endpoints"""
    
    def __init__(self, base_url: str = "http://localhost:5000"):
        self.base_url = base_url
        self.api_version = "/api/v2"
        self.test_results = {}
        self.failed_endpoints = []
        
    def test_health_check(self) -> bool:
        """Test API health endpoint"""
        try:
            url = f"{self.base_url}{self.api_version}/health"
            response = requests.get(url, timeout=5)
            self.test_results['health'] = response.status_code == 200
            return response.status_code == 200
        except Exception as e:
            self.test_results['health'] = False
            self.failed_endpoints.append(f"Health Check: {str(e)}")
            return False
    
    def test_skill_intelligence(self) -> bool:
        """Test skill demand analysis endpoint"""
        try:
            url = f"{self.base_url}{self.api_version}/skill-intelligence/demand"
            payload = {
                "skill": "teaching",
                "location": "urban"
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and 'demandScore' in data.get('data', {})
            
            self.test_results['skill_intelligence'] = success
            if not success:
                self.failed_endpoints.append(f"Skill Intelligence: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['skill_intelligence'] = False
            self.failed_endpoints.append(f"Skill Intelligence: {str(e)}")
            return False
    
    def test_risk_analysis(self) -> bool:
        """Test risk prediction endpoint"""
        try:
            url = f"{self.base_url}{self.api_version}/risk-analysis/predict"
            payload = {
                "initial_capital": 150000,
                "daily_hours": 8,
                "market_demand_score": 75,
                "competition_level": "Medium",
                "experience_years": 5,
                "location": "Urban"
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and 'failureRisk' in data.get('data', {})
            
            self.test_results['risk_analysis'] = success
            if not success:
                self.failed_endpoints.append(f"Risk Analysis: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['risk_analysis'] = False
            self.failed_endpoints.append(f"Risk Analysis: {str(e)}")
            return False
    
    def test_funding_schemes(self) -> bool:
        """Test government scheme matching"""
        try:
            url = f"{self.base_url}{self.api_version}/funding-engine/eligible-schemes"
            payload = {
                "age": 30,
                "gender": "Female",
                "location": "Urban",
                "capital_available": 100000,
                "business_type": "MSME"
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and isinstance(data.get('data'), list)
            
            self.test_results['funding_schemes'] = success
            if not success:
                self.failed_endpoints.append(f"Funding Schemes: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['funding_schemes'] = False
            self.failed_endpoints.append(f"Funding Schemes: {str(e)}")
            return False
    
    def test_revenue_forecast(self) -> bool:
        """Test financial simulation endpoint"""
        try:
            url = f"{self.base_url}{self.api_version}/simulation-engine/revenue-projection"
            payload = {
                "initial_monthly_revenue": 50000,
                "growth_rate": 0.10,
                "operating_cost_ratio": 0.30,
                "months_to_project": 6
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and 'monthlyProjections' in data.get('data', {})
            
            self.test_results['revenue_forecast'] = success
            if not success:
                self.failed_endpoints.append(f"Revenue Forecast: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['revenue_forecast'] = False
            self.failed_endpoints.append(f"Revenue Forecast: {str(e)}")
            return False
    
    def test_readiness_scoring(self) -> bool:
        """Test business readiness assessment"""
        try:
            url = f"{self.base_url}{self.api_version}/readiness-engine/calculate"
            payload = {
                "digital_literacy_score": 75,
                "business_experience_years": 5,
                "capital_access": 200000,
                "age": 35,
                "hours_per_day": 8,
                "education_level": "graduation"
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and 'readinessScore' in data.get('data', {})
            
            self.test_results['readiness_scoring'] = success
            if not success:
                self.failed_endpoints.append(f"Readiness Scoring: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['readiness_scoring'] = False
            self.failed_endpoints.append(f"Readiness Scoring: {str(e)}")
            return False
    
    def test_benchmarking(self) -> bool:
        """Test peer benchmarking endpoint"""
        try:
            url = f"{self.base_url}{self.api_version}/benchmarking/peer-comparison"
            payload = {
                "skill": "teaching",
                "location": "urban",
                "current_income": 50000
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and 'percentileRank' in data.get('data', {})
            
            self.test_results['benchmarking'] = success
            if not success:
                self.failed_endpoints.append(f"Benchmarking: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['benchmarking'] = False
            self.failed_endpoints.append(f"Benchmarking: {str(e)}")
            return False
    
    def test_logistics(self) -> bool:
        """Test logistics feasibility endpoint"""
        try:
            url = f"{self.base_url}{self.api_version}/logistics/feasibility"
            payload = {
                "delivery_mode": "courier",
                "distance_km": 25,
                "location_type": "urban"
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = 'data' in data and 'feasibilityScore' in data.get('data', {})
            
            self.test_results['logistics'] = success
            if not success:
                self.failed_endpoints.append(f"Logistics: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['logistics'] = False
            self.failed_endpoints.append(f"Logistics: {str(e)}")
            return False
    
    def test_comprehensive_analysis(self) -> bool:
        """Test comprehensive analysis endpoint (all modules)"""
        try:
            url = f"{self.base_url}{self.api_version}/comprehensive-analysis"
            payload = {
                "skill": "teaching",
                "age": 30,
                "gender": "Female",
                "location": "urban",
                "capital": 150000,
                "experience_years": 5,
                "self_hours_per_day": 8,
                "digital_literacy": 75
            }
            response = requests.post(url, json=payload, timeout=5)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                data_obj = data.get('data', {})
                success = all(k in data_obj for k in [
                    'skillDemand', 'riskPrediction', 'fundingOptions',
                    'revenueProjection', 'readinessScore', 'benchmarking'
                ])
            
            self.test_results['comprehensive_analysis'] = success
            if not success:
                self.failed_endpoints.append(f"Comprehensive Analysis: {response.status_code}")
            return success
        except Exception as e:
            self.test_results['comprehensive_analysis'] = False
            self.failed_endpoints.append(f"Comprehensive Analysis: {str(e)}")
            return False
    
    def run_all_tests(self) -> Dict:
        """Execute all API tests"""
        print("\n" + "="*70)
        print("STARTING END-TO-END API INTEGRATION TESTS")
        print("="*70)
        print(f"\nBase URL: {self.base_url}")
        print(f"API Version: {self.api_version}\n")
        
        tests = [
            ("Health Check", self.test_health_check),
            ("Skill Intelligence", self.test_skill_intelligence),
            ("Risk Analysis", self.test_risk_analysis),
            ("Funding Schemes", self.test_funding_schemes),
            ("Revenue Forecast", self.test_revenue_forecast),
            ("Readiness Scoring", self.test_readiness_scoring),
            ("Benchmarking", self.test_benchmarking),
            ("Logistics Feasibility", self.test_logistics),
            ("Comprehensive Analysis", self.test_comprehensive_analysis)
        ]
        
        print("[RUNNING TESTS]")
        passed = 0
        for test_name, test_func in tests:
            start = time.time()
            result = test_func()
            duration = time.time() - start
            status = "PASS" if result else "FAIL"
            symbol = "✓" if result else "✗"
            print(f"  {symbol} {test_name:30s} [{status:4s}] ({duration:.2f}s)")
            if result:
                passed += 1
        
        print(f"\n[SUMMARY]")
        total = len(tests)
        print(f"  Passed: {passed}/{total}")
        print(f"  Failed: {total - passed}/{total}")
        print(f"  Success Rate: {passed/total*100:.1f}%")
        
        if self.failed_endpoints:
            print(f"\n[FAILED ENDPOINTS]")
            for endpoint in self.failed_endpoints:
                print(f"  ✗ {endpoint}")
        
        print("\n" + "="*70)
        if passed == total:
            print("STATUS: ALL TESTS PASSED - API READY FOR PRODUCTION")
        elif passed >= total * 0.8:
            print("STATUS: MOST TESTS PASSED - Minor issues to resolve")
        else:
            print("STATUS: SIGNIFICANT FAILURES - Needs investigation")
        print("="*70 + "\n")
        
        return {
            'total_tests': total,
            'passed': passed,
            'failed': total - passed,
            'success_rate': passed / total,
            'results': self.test_results
        }


if __name__ == '__main__':
    print("\n[IMPORTANT] Make sure the SHE-AGENT backend is running!")
    print("Run in another terminal: python backend/app.py\n")
    
    tester = APITester()
    results = tester.run_all_tests()
    
    # Save results
    with open('api_test_results.json', 'w') as f:
        json.dump(results, f, indent=2)
    print("Results saved to: api_test_results.json")
