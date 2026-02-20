/**
 * SHE-AGENT API Service
 * Real data loading from backend for frontend components
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v2';

// Type definitions
interface UserProfile {
  id: string;
  name: string;
  skill: string;
  location: string;
  age: number;
  gender: string;
  joinDate: string;
}

interface SkillAnalysis {
  demandScore: number;
  competitionLevel: string;
  marketSaturation: number;
  profitProbability: number;
  nicheSuggestions: string[];
}

interface RiskAnalysis {
  failureRisk: number;
  riskLevel: string;
  riskFactors: { [key: string]: number };
  mitigationStrategies: string[];
  burnRateEstimate: string;
}

interface FundingScheme {
  id: string;
  name: string;
  organization: string;
  website: string;
  financialSupport: string;
  eligibilityScore: number;
  region: string;
}

interface FinancialProjection {
  months: Array<{
    month: number;
    revenue: number;
    expense: number;
    profit: number;
    cumulative: number;
  }>;
  roi: number;
  breakEvenMonth: number;
  insights: string[];
}

interface DashboardData {
  user: UserProfile;
  skillAnalysis: SkillAnalysis;
  riskAnalysis: RiskAnalysis;
  fundingSchemes: FundingScheme[];
  financialProjection: FinancialProjection;
  readinessScore: number;
  readinessLevel: string;
  benchmarking: {
    percentileRank: number;
    incomeComparison: {
      p25: number;
      median: number;
      p75: number;
    };
  };
}

/**
 * Comprehensive API service for SHE-AGENT
 */
export class SheAgentAPI {
  /**
   * Get comprehensive dashboard data
   */
  static async getDashboardData(params: {
    skill: string;
    age: number;
    gender: string;
    location: string;
    capital: number;
    experienceYears: number;
    hoursPerDay: number;
    digitalLiteracy: number;
  }): Promise<DashboardData> {
    try {
      const response = await fetch(`${API_BASE_URL}/comprehensive-analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          skill: params.skill,
          age: params.age,
          gender: params.gender,
          location: params.location,
          capital: params.capital,
          experience_years: params.experienceYears,
          self_hours_per_day: params.hoursPerDay,
          digital_literacy: params.digitalLiteracy,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Mock user profile (in real scenario, would be from auth)
      const userProfile: UserProfile = {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: 'Entrepreneurship Profile',
        skill: params.skill,
        location: params.location,
        age: params.age,
        gender: params.gender,
        joinDate: new Date().toLocaleDateString(),
      };

      return {
        user: userProfile,
        skillAnalysis: data.data?.skillDemand || {},
        riskAnalysis: data.data?.riskPrediction || {},
        fundingSchemes: data.data?.fundingOptions || [],
        financialProjection: data.data?.revenueProjection || {},
        readinessScore: data.data?.readinessScore?.score || 0,
        readinessLevel: data.data?.readinessScore?.level || 'Beginner',
        benchmarking: data.data?.benchmarking || {},
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  }

  /**
   * Analyze skill demand
   */
  static async analyzeSkillDemand(skill: string, location: string): Promise<SkillAnalysis> {
    const response = await fetch(`${API_BASE_URL}/skill-intelligence/demand`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skill, location }),
    });

    const data = await response.json();
    return data.data;
  }

  /**
   * Predict business risk
   */
  static async predictRisk(params: {
    initialCapital: number;
    dailyHours: number;
    marketDemandScore: number;
    competitionLevel: string;
    experienceYears: number;
    location: string;
  }): Promise<RiskAnalysis> {
    const response = await fetch(`${API_BASE_URL}/risk-analysis/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        initial_capital: params.initialCapital,
        daily_hours: params.dailyHours,
        market_demand_score: params.marketDemandScore,
        competition_level: params.competitionLevel,
        experience_years: params.experienceYears,
        location: params.location,
      }),
    });

    const data = await response.json();
    return data.data;
  }

  /**
   * Find eligible funding schemes
   */
  static async findEligibleSchemes(params: {
    age: number;
    gender: string;
    location: string;
    capitalAvailable: number;
    businessType: string;
  }): Promise<FundingScheme[]> {
    const response = await fetch(`${API_BASE_URL}/funding-engine/eligible-schemes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        age: params.age,
        gender: params.gender,
        location: params.location,
        capital_available: params.capitalAvailable,
        business_type: params.businessType,
      }),
    });

    const data = await response.json();
    return data.data || [];
  }

  /**
   * Get financial projections
   */
  static async getFinancialProjection(params: {
    initialMonthlyRevenue: number;
    growthRate: number;
    operatingCostRatio: number;
    months: number;
  }): Promise<FinancialProjection> {
    const response = await fetch(`${API_BASE_URL}/simulation-engine/revenue-projection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        initial_monthly_revenue: params.initialMonthlyRevenue,
        growth_rate: params.growthRate,
        operating_cost_ratio: params.operatingCostRatio,
        months_to_project: params.months,
      }),
    });

    const data = await response.json();
    return data.data;
  }

  /**
   * Calculate business readiness
   */
  static async calculateReadiness(params: {
    digitalLiteracy: number;
    businessExperience: number;
    capitalAccess: number;
    age: number;
    hoursPerDay: number;
    educationLevel: string;
  }): Promise<{ score: number; level: string }> {
    const response = await fetch(`${API_BASE_URL}/readiness-engine/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        digital_literacy_score: params.digitalLiteracy,
        business_experience_years: params.businessExperience,
        capital_access: params.capitalAccess,
        age: params.age,
        hours_per_day: params.hoursPerDay,
        education_level: params.educationLevel,
      }),
    });

    const data = await response.json();
    return {
      score: data.data?.readinessScore || 0,
      level: data.data?.gamificationLevel || 'Beginner',
    };
  }

  /**
   * Get peer benchmarking
   */
  static async getPeerBenchmark(params: {
    skill: string;
    location: string;
    currentIncome: number;
  }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/benchmarking/peer-comparison`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skill: params.skill,
        location: params.location,
        current_income: params.currentIncome,
      }),
    });

    const data = await response.json();
    return data.data;
  }

  /**
   * Check logistics feasibility
   */
  static async checkLogistics(params: {
    deliveryMode: string;
    distanceKm: number;
    locationType: string;
  }): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/logistics/feasibility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        delivery_mode: params.deliveryMode,
        distance_km: params.distanceKm,
        location_type: params.locationType,
      }),
    });

    const data = await response.json();
    return data.data;
  }

  /**
   * Health check
   */
  static async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Export for use in components
export type {
  UserProfile,
  SkillAnalysis,
  RiskAnalysis,
  FundingScheme,
  FinancialProjection,
  DashboardData,
};
