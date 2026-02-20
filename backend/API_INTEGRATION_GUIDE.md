# API Integration Guide - SHE-Agent Backend

## Overview
This guide documents all new API endpoints for the AI Business Strategist and Government Scheme Applications system.

**Base URL**: `http://localhost:5000` (Development)

---

## 🎯 AI Business Strategist Endpoints

### 1. Analyze User Profile
**Endpoint**: `POST /api/strategist/analyze`

**Purpose**: Analyze user profile and generate AI-powered business recommendations using Gemini API.

**Request Body**:
```json
{
  "user_id": "user123",
  "profile": {
    "age": 28,
    "gender": "female",
    "location": "urban",
    "capital_available": 50000,
    "hours_per_day": 4,
    "experience_years": 3,
    "skills": ["tutoring", "content writing"],
    "risk_score": 0.6,
    "market_demand_score": 0.8,
    "competition_score": 0.7
  }
}
```

**Response** (Success):
```json
{
  "status": "success",
  "recommendations": {
    "businessModel": {
      "recommended": "freelance_tutoring",
      "alternatives": ["content_writing", "online_coaching", "skill_training", "hybrid_model"],
      "confidence": 0.85,
      "reasoning": "High demand, low startup cost, matches skills"
    },
    "hiring": {
      "recommendation": "start_solo",
      "timeline_months": 6,
      "reasoning": "Build client base before hiring"
    },
    "loan": {
      "recommendation": "PMMY",
      "amount": 100000,
      "reasoning": "No collateral required, 4-8% interest"
    },
    "expansion": {
      "phase1": "Stabilize current business (months 1-3)",
      "phase2": "Launch marketing campaign (months 4-6)",
      "phase3": "Expand service offerings (months 7-12)",
      "timeline_months": 12
    },
    "riskReduction": {
      "strategies": ["Diversify client base", "Build emergency fund", "Get liability insurance"],
      "priority": "high"
    },
    "profitOutlook": {
      "month1_revenue": 15000,
      "month3_revenue": 35000,
      "month6_revenue": 60000,
      "month12_revenue": 100000,
      "profit_margin": 0.7
    },
    "marketStrategy": {
      "channels": ["Local WhatsApp groups", "Facebook community groups", "LinkedIn"],
      "pricing": "₹300-500 per hour",
      "differentiation": "Personalized learning approach"
    },
    "financialProjections": {
      "month1": {
        "revenue": 15000,
        "expenses": 4500,
        "profit": 10500
      },
      "month3": {
        "revenue": 35000,
        "expenses": 7000,
        "profit": 28000
      },
      "month6": {
        "revenue": 60000,
        "expenses": 12000,
        "profit": 48000
      },
      "payback_period_months": 2,
      "roi_12_months": 2.5
    },
    "applicableSchemes": [
      {
        "schemeName": "Pradhan Mantri Mudra Yojana",
        "code": "PMMY",
        "amount": 1000000,
        "interest": "4-8%",
        "collateral": "None",
        "eligibility_score": 0.95,
        "url": "https://www.mudrayojana.gov.in"
      },
      // ... more schemes
    ]
  },
  "message": "Analysis complete - review recommendations below"
}
```

**Error Response**:
```json
{
  "error": "AI model not available"
}
```

---

### 2. Get Stored Recommendations
**Endpoint**: `GET /api/strategist/recommendations/<user_id>`

**Purpose**: Retrieve previously generated recommendations for a user.

**Response** (Success):
```json
{
  "status": "success",
  "recommendations": {
    // Full recommendations object from analyze endpoint
  }
}
```

**Response** (Not Found):
```json
{
  "error": "No recommendations found"
}
```

---

## 💼 Government Scheme Application Endpoints

### 3. Get All Available Schemes
**Endpoint**: `GET /api/schemes/list`

**Purpose**: Get list of all available government schemes.

**Response**:
```json
{
  "status": "success",
  "schemes": [
    {
      "schemeName": "Pradhan Mantri Mudra Yojana",
      "code": "PMMY",
      "description": "Loan scheme for micro, small & medium enterprises",
      "amount": 1000000,
      "interest": "4-8%",
      "collateral": "None",
      "processing_days": 15,
      "url": "https://www.mudrayojana.gov.in"
    },
    // ... 9 more schemes
  ],
  "count": 10
}
```

---

### 4. Apply for Scheme
**Endpoint**: `POST /api/schemes/apply`

**Purpose**: Create official government scheme application.

**Request Body**:
```json
{
  "user_id": "user123",
  "scheme_code": "PMMY",
  "user_data": {
    "name": "Priya Sharma",
    "age": 28,
    "gender": "female",
    "category": "general",
    "location": "Delhi",
    "capital_available": 50000,
    "business_experience_years": 3,
    "project_name": "Online Tutoring Business",
    "project_cost": 200000,
    "skills": ["tutoring", "content writing"]
  }
}
```

**Response** (Success):
```json
{
  "application_id": "SHE-PMMY-abc12345",
  "status": "draft",
  "scheme_name": "Pradhan Mantri Mudra Yojana",
  "scheme_code": "PMMY",
  "created_at": "2024-01-15T10:30:00Z",
  "eligibility_score": 92,
  "eligibility_reason": "Meets all basic criteria, good financial capacity",
  "required_documents": [
    {
      "name": "Aadhaar Card",
      "type": "identity",
      "required": true
    },
    {
      "name": "PAN Card",
      "type": "tax",
      "required": true
    },
    // ... more documents
  ],
  "estimated_timeline": {
    "document_upload": "Week 1",
    "bank_verification": "Week 2-3",
    "government_review": "Week 3-4",
    "approval": "Day 20-25",
    "total_days": 25
  },
  "next_steps": [
    "Upload required documents",
    "Bank verification",
    "Submit to government",
    "Await approval"
  ],
  "message": "Application created successfully. Upload documents to proceed."
}
```

---

### 5. Get Application Status
**Endpoint**: `GET /api/applications/<application_id>`

**Purpose**: Get current status of a scheme application.

**Response**:
```json
{
  "status": "success",
  "application": {
    "application_id": "SHE-PMMY-abc12345",
    "user_id": "user123",
    "scheme_code": "PMMY",
    "current_status": "document_review",
    "progress_percentage": 40,
    "timeline": {
      "created": "2024-01-15T10:30:00Z",
      "submitted": "2024-01-16T14:00:00Z",
      "estimated_approval": "2024-02-05T00:00:00Z"
    },
    "stage_details": {
      "document_upload": {
        "status": "completed",
        "completed_at": "2024-01-16T14:00:00Z"
      },
      "bank_verification": {
        "status": "in_progress",
        "started_at": "2024-01-17T09:00:00Z"
      },
      "government_review": {
        "status": "pending",
        "will_start": "2024-01-20T00:00:00Z"
      },
      "approval": {
        "status": "pending",
        "expected": "2024-02-05T00:00:00Z"
      }
    },
    "documents_uploaded": [
      "Aadhaar Card",
      "PAN Card",
      "Bank Statements"
    ],
    "actions_required": "No action needed. Application is under review.",
    "amount_approved": null,
    "approval_date": null
  }
}
```

---

### 6. Get User's All Applications
**Endpoint**: `GET /api/applications/user/<user_id>`

**Purpose**: List all scheme applications submitted by a user.

**Response**:
```json
{
  "status": "success",
  "applications": [
    {
      "application_id": "SHE-PMMY-abc12345",
      "scheme_name": "Pradhan Mantri Mudra Yojana",
      "current_status": "document_review",
      "progress_percentage": 40,
      "created_at": "2024-01-15T10:30:00Z",
      "amount": 200000
    },
    {
      "application_id": "SHE-SUI-xyz78901",
      "scheme_name": "Stand-Up India",
      "current_status": "draft",
      "progress_percentage": 10,
      "created_at": "2024-01-12T08:15:00Z",
      "amount": 500000
    }
  ],
  "count": 2
}
```

---

### 7. Submit Application with Documents
**Endpoint**: `POST /api/applications/<application_id>/submit`

**Purpose**: Submit application with required documents.

**Request Body**:
```json
{
  "documents": [
    {
      "name": "Aadhaar Card",
      "file_url": "documents/aadhar_12345.pdf"
    },
    {
      "name": "PAN Card",
      "file_url": "documents/pan_abcde.pdf"
    },
    {
      "name": "Bank Statements",
      "file_url": "documents/bank_statements_2024.pdf"
    }
  ]
}
```

**Response**:
```json
{
  "status": "submitted",
  "application_id": "SHE-PMMY-abc12345",
  "submitted_at": "2024-01-16T14:00:00Z",
  "tracking_link": "https://she-agent.local/track/SHE-PMMY-abc12345",
  "estimated_decision_date": "2024-02-05T00:00:00Z",
  "next_step": "Bank verification (typically 5-7 days)",
  "message": "Application submitted successfully! Track status using the tracking link."
}
```

---

## 📋 Real Government Schemes Included

### PMMY - Pradhan Mantri Mudra Yojana
- **Loan Amount**: ₹50,000 - ₹10,00,000
- **Interest Rate**: 4-8%
- **Collateral**: None required
- **Processing Time**: 15-20 days
- **For**: Micro enterprises, startups

### SUI - Stand-Up India
- **Loan Amount**: ₹10,00,000 - ₹1,00,00,000
- **Priority**: Women, SC/ST entrepreneurs
- **Interest Rate**: 8-10%
- **Processing Time**: 35-45 days
- **For**: Business setup, expansion

### PMEGP - Prime Minister Employment Generation Programme
- **Loan**: ₹5,00,000 - ₹25,00,000
- **Subsidy**: 25-35% government subsidy
- **Processing Time**: 60-90 days
- **For**: Self-employment, manufacturing businesses

### MSSC - Mahila Samman Scheme
- **Amount**: ₹2,00,000 (Fixed)
- **Interest Rate**: 7.2% p.a.
- **Tenure**: 5 years
- **For**: Women entrepreneurs specifically

---

## 🔧 Frontend Integration Examples

### React Hook Example - Analyze Profile
```tsx
async function analyzeProfile(userProfile) {
  const response = await fetch('/api/strategist/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: currentUser.id,
      profile: userProfile
    })
  });
  
  const data = await response.json();
  if (data.status === 'success') {
    displayRecommendations(data.recommendations);
  }
}
```

### Apply for Scheme
```tsx
async function applyForScheme(schemeCode, userData) {
  const response = await fetch('/api/schemes/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: currentUser.id,
      scheme_code: schemeCode,
      user_data: userData
    })
  });
  
  const application = await response.json();
  navigateToDocumentUpload(application.application_id);
}
```

### Track Application Status
```tsx
async function getApplicationStatus(applicationId) {
  const response = await fetch(`/api/applications/${applicationId}`);
  const app = await response.json();
  
  return {
    status: app.application.current_status,
    progress: app.application.progress_percentage,
    nextStep: app.application.actions_required
  };
}
```

---

## 🧪 Testing with cURL

### Test Analyze Profile
```bash
curl -X POST http://localhost:5000/api/strategist/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test_user",
    "profile": {
      "age": 28,
      "gender": "female",
      "location": "urban",
      "capital_available": 50000,
      "hours_per_day": 4
    }
  }'
```

### Test Apply for Scheme
```bash
curl -X POST http://localhost:5000/api/schemes/apply \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test_user",
    "scheme_code": "PMMY",
    "user_data": {
      "name": "Test User",
      "age": 28,
      "gender": "female"
    }
  }'
```

### Get All Schemes
```bash
curl http://localhost:5000/api/schemes/list
```

---

## ⚙️ Configuration

### Environment Variables Needed
```env
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=your_mongodb_connection
FIREBASE_CONFIG=your_firebase_json
```

### Dependencies (All in requirements.txt)
- `flask==3.0.0` - Web framework
- `google-generativeai==0.8.3` - Gemini API client
- `pymongo==4.6.1` - MongoDB client
- `scikit-learn==1.3.2` - Machine learning for projections

---

## 🐛 Error Handling

All endpoints return standardized error responses:

```json
{
  "error": "Error message here"
}
```

Common HTTP Status Codes:
- `200` - Success
- `400` - Bad request (missing required fields)
- `404` - Not found (user/application doesn't exist)
- `500` - Server error
- `503` - Service unavailable (AI model not available)

---

## 📊 Data Flow

```
User Profile Form
        ↓
/api/strategist/analyze (Sends to Gemini)
        ↓
Returns Recommendations + Applicable Schemes
        ↓
User selects scheme
        ↓
/api/schemes/apply (Creates application)
        ↓
User uploads documents
        ↓
/api/applications/{id}/submit (Submits with docs)
        ↓
/api/applications/{id} (Track status)
```

---

## 🔐 Security Notes

1. All endpoints should be protected with user authentication in production
2. Document uploads should go to secure cloud storage (Google Cloud, AWS S3)
3. API keys should never be exposed in frontend code
4. Rate limiting recommended for AI endpoints (Gemini API has quotas)
5. CORS is enabled for development only - restrict in production

---

## 📞 Support

For issues or questions:
1. Check error message and HTTP status code
2. Verify all required fields in request body
3. Ensure Gemini API key is configured
4. Check MongoDB connection status
5. Review server logs: `backend/app.py` console output

