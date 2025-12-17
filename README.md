# 🌟 SHE-AGENT

## AI Agent that Turns Skills into Income for Women from Home

[![Powered by Google Gemini](https://img.shields.io/badge/Powered%20by-Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](LICENSE)

---

## 📋 Table of Contents

- [Problem Statement](#-problem-statement)
- [Our Solution](#-our-solution)
- [Why Gemini API is Essential](#-why-gemini-api-is-essential)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [API Documentation](#-api-documentation)
- [How It Works](#-how-it-works)
- [Gemini API Integration](#-gemini-api-integration)
- [Future Roadmap](#-future-roadmap)

---

## 🎯 Problem Statement

Millions of skilled women, especially homemakers, face significant barriers to traditional employment:

| Challenge                          | Impact                                                           |
| ---------------------------------- | ---------------------------------------------------------------- |
| ⏰ **Time Constraints**            | Cannot commit to fixed work hours due to family responsibilities |
| 🚗 **Mobility Limitations**        | Unable to travel to workplaces regularly                         |
| 📚 **Lack of Market Awareness**    | Don't know how to price or market their skills                   |
| 💻 **Limited Technical Knowledge** | Struggle with digital platforms and tools                        |
| 🧭 **No Personalized Guidance**    | Generic advice doesn't address individual circumstances          |

**Existing platforms fail because they are:**

- Too complex for non-technical users
- Non-personalized in their approach
- Lacking supportive, encouraging guidance
- Not action-oriented

---

## 💡 Our Solution

**SHE-AGENT** is a Gemini-powered AI agent that transforms a woman's skills into a sustainable income source through:

1. **🔍 Understanding** - Analyzes skills, environment, and constraints through text and image inputs
2. **📊 Planning** - Generates personalized, actionable income plans with realistic estimates
3. **🤖 Automating** - Executes first steps automatically (marketing content, business profiles)
4. **🎓 Mentoring** - Provides ongoing supportive guidance through AI chat

### ✨ The Magic of One-Shot Onboarding

Users simply describe their situation once:

> _"I know tailoring, have 2 hours daily, live in a semi-urban area"_

And SHE-AGENT delivers:

- ✅ Skill analysis with confidence scoring
- ✅ Complete income plan with pricing strategy
- ✅ Monthly earning estimates (₹15,000 - ₹25,000+)
- ✅ Platform recommendations
- ✅ Auto-generated marketing materials
- ✅ Step-by-step action items

---

## 🤖 Why Gemini API is Essential

This project **cannot exist without Gemini** because it leverages multiple advanced capabilities:

| Feature                | Gemini Capability     | How We Use It                                         |
| ---------------------- | --------------------- | ----------------------------------------------------- |
| **Skill Analysis**     | Reasoning & Planning  | Parse natural language to identify monetizable skills |
| **Image Verification** | Multimodal Vision     | Analyze uploaded work samples to verify skill level   |
| **Income Planning**    | Complex Reasoning     | Map skills → business models → pricing → actions      |
| **Content Generation** | Function Calling      | Generate marketing materials, ad copy, pamphlets      |
| **Personalization**    | Context Management    | Maintain user persona for tailored responses          |
| **Mentoring**          | Single-turn Reasoning | Provide complete, actionable advice efficiently       |

### Gemini Model Used

- **Primary**: `gemini-1.5-flash` - Optimized for speed and cost-efficiency
- **Fallback**: `gemini-pro` - For complex reasoning tasks

---

## ✨ Key Features

### 1. 🔍 Multimodal Skill Analysis

- **Text Input**: Describe skills in natural language
- **Image Upload**: Upload work samples for AI verification
- **Output**: Skill identification, proficiency level, confidence score

### 2. 💰 AI Income Action Agent

Generates structured, actionable income plans:

```json
{
  "skill": "Tailoring",
  "recommended_model": "Home-order stitching",
  "pricing_strategy": "₹500 per blouse, ₹1500-2500 per dress",
  "daily_capacity": 2,
  "monthly_income_estimate": "₹16,000 - ₹24,000",
  "startup_cost": "₹2,000 - ₹5,000",
  "break_even_time": "2-3 weeks",
  "next_actions": ["Create WhatsApp Business", "Post on Instagram", "..."],
  "risk_level": "low"
}
```

### 3. ⚡ Automated Action Execution

Functions triggered automatically based on the plan:

- `create_whatsapp_profile()` - Generate business profile content
- `generate_ad_text()` - Create social media marketing copy
- `generate_pamphlet_content()` - Design print marketing materials
- `save_user_plan()` - Persist plan for future reference

### 4. 👤 Persistent Persona Engine

Stores and uses user context for personalization:

- Language preference
- Technical comfort level
- Risk tolerance
- Location type (urban/semi-urban/rural)
- Family situation & constraints

### 5. 🎓 AI Mentor Chat

Single-turn mentoring that provides:

- Pricing validation and suggestions
- Customer acquisition strategies
- Confidence-building encouragement
- Practical, actionable advice

---

## 🏗 System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              SHE-AGENT                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────┐      ┌──────────────────┐      ┌───────────────┐ │
│  │                  │      │                  │      │               │ │
│  │    Next.js 14    │─────▶│   Flask API      │─────▶│  Google       │ │
│  │    Frontend      │◀─────│   Backend        │◀─────│  Gemini API   │ │
│  │                  │      │                  │      │               │ │
│  │  • React 18      │      │  • REST APIs     │      │ • Text        │ │
│  │  • TypeScript    │      │  • Gemini SDK    │      │ • Vision      │ │
│  │  • Tailwind CSS  │      │  • Caching       │      │ • Reasoning   │ │
│  │  • Framer Motion │      │  • Functions     │      │ • Functions   │ │
│  │                  │      │                  │      │               │ │
│  └──────────────────┘      └──────────────────┘      └───────────────┘ │
│           │                         │                                   │
│           │                         │                                   │
│           ▼                         ▼                                   │
│  ┌──────────────────┐      ┌──────────────────┐                        │
│  │   User Browser   │      │  MongoDB/Firebase │                        │
│  │   (Port 3000)    │      │  (Data Storage)   │                        │
│  └──────────────────┘      └──────────────────┘                        │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

### Frontend

| Technology    | Version  | Purpose                         |
| ------------- | -------- | ------------------------------- |
| Next.js       | 14.0.4   | React framework with App Router |
| React         | 18.2.0   | UI component library            |
| TypeScript    | 5.3.3    | Type-safe JavaScript            |
| Tailwind CSS  | 3.4.0    | Utility-first styling           |
| Framer Motion | 10.16.16 | Animations & transitions        |
| Lucide React  | 0.303.0  | Icon library                    |
| Axios         | 1.6.2    | HTTP client                     |

### Backend

| Technology          | Version | Purpose                |
| ------------------- | ------- | ---------------------- |
| Python              | 3.9+    | Runtime environment    |
| Flask               | 3.0.0   | Web framework          |
| Flask-CORS          | 4.0.0   | Cross-origin support   |
| google-generativeai | 0.8.3   | Gemini API SDK         |
| python-dotenv       | 1.0.0   | Environment management |
| PyMongo             | 4.6.1   | MongoDB driver         |
| Firebase Admin      | 6.4.0   | Firebase integration   |

---

## 📁 Project Structure

```
she-agent/
├── 📄 README.md                    # Project documentation
├── 📄 PROJECT_SUMMARY.md           # Detailed project summary
├── 🔧 start-dev.bat                # Windows startup script
├── 🔧 start-dev.sh                 # Linux/Mac startup script
│
├── 🐍 backend/
│   ├── app.py                      # Flask application & API endpoints
│   │                               #   - Gemini integration
│   │                               #   - Skill analysis
│   │                               #   - Income plan generation
│   │                               #   - Mentor feedback
│   │                               #   - Automated actions
│   ├── database.py                 # MongoDB connection utilities
│   ├── firebase_service.py         # Firebase integration
│   ├── requirements.txt            # Python dependencies
│   └── .env                        # Environment variables (GEMINI_API_KEY)
│
└── ⚛️ frontend/
    ├── package.json                # Node.js dependencies
    ├── next.config.js              # Next.js configuration
    ├── tailwind.config.js          # Tailwind CSS configuration
    ├── tsconfig.json               # TypeScript configuration
    │
    ├── app/
    │   ├── layout.tsx              # Root layout with metadata
    │   ├── page.tsx                # Main page with state management
    │   └── globals.css             # Global styles & animations
    │
    └── components/
        ├── Header.tsx              # Navigation header
        ├── Hero.tsx                # Landing page hero section
        ├── OnboardingForm.tsx      # Skill input & image upload form
        ├── ResultsDashboard.tsx    # Income plan & results display
        ├── MentorChat.tsx          # AI mentor chat interface
        └── Footer.tsx              # Page footer
```

---

## ⚠️ API Key Usage Disclaimer

> **IMPORTANT: Please read before using this application**

1. **API Key Security**: Your Google Gemini API key is sensitive information. Never commit it to version control, share it publicly, or expose it in client-side code.

2. **Usage Costs**: While Google Gemini offers a free tier, API usage beyond the free quota may incur charges. Monitor your usage in the [Google AI Studio](https://makersuite.google.com/).

3. **Rate Limits**: The application implements caching to minimize API calls, but heavy usage may hit rate limits. The free tier typically allows:

   - 60 requests per minute
   - 1,500 requests per day

4. **Data Privacy**: User inputs are sent to Google's Gemini API for processing. Do not input sensitive personal information. Review [Google's AI Privacy Policy](https://ai.google.dev/terms).

5. **No Warranty**: This is a hackathon project provided "as-is" without warranty. The income estimates generated are AI predictions and should not be considered financial advice.

6. **Environment Variables**: Always store your API key in a `.env` file that is listed in `.gitignore`. Never hardcode API keys in source files.

```bash
# ✅ Correct: Store in .env file
GEMINI_API_KEY=AIzaSyDR4ikIBkuF6jCZoFT1-YEMl1TgAwmzgu8

# ❌ Wrong: Never hardcode in source code
# api_key = "AIzaSy..."
```

---

## 🚀 Installation & Setup

### Prerequisites

- Python 3.9 or higher
- Node.js 18 or higher
- Google Gemini API Key ([Get one here](https://makersuite.google.com/app/apikey))

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/she-agent.git
cd she-agent
```

### Step 2: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file with your API key
echo GEMINI_API_KEY=your_api_key_here > .env

# Run the backend
python app.py
```

✅ Backend will start at `http://localhost:5000`

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

✅ Frontend will start at `http://localhost:3000`

### Quick Start (Using Scripts)

```bash
# Windows
start-dev.bat

# Linux/Mac
chmod +x start-dev.sh
./start-dev.sh
```

---

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Endpoints

| Endpoint                 | Method | Description                                   |
| ------------------------ | ------ | --------------------------------------------- |
| `/health`                | GET    | Health check & API status                     |
| `/analyze-skill`         | POST   | Analyze skills from text input                |
| `/analyze-image`         | POST   | Analyze uploaded image for skill verification |
| `/generate-income-plan`  | POST   | Generate personalized income plan             |
| `/execute-actions`       | POST   | Execute automated marketing actions           |
| `/mentor-feedback`       | POST   | Get AI mentor feedback                        |
| `/save-persona`          | POST   | Save user persona                             |
| `/get-persona/<user_id>` | GET    | Retrieve user persona                         |
| `/get-plan/<user_id>`    | GET    | Retrieve saved income plan                    |
| `/complete-onboarding`   | POST   | **One-shot**: Full analysis + plan + actions  |

### Example: Complete Onboarding Request

```bash
curl -X POST http://localhost:5000/api/complete-onboarding \
  -H "Content-Type: application/json" \
  -d '{
    "input": "I know tailoring, have 2 hours daily, live in semi-urban area",
    "location": "semi-urban",
    "hours": 2,
    "user_id": "user123"
  }'
```

### Example Response

```json
{
  "status": "success",
  "results": {
    "skill_analysis": {
      "identified_skills": ["Tailoring", "Stitching"],
      "primary_skill": "Tailoring",
      "skill_level": "intermediate",
      "confidence_score": 0.85
    },
    "income_plan": {
      "skill": "Tailoring",
      "recommended_model": "Home-based custom stitching",
      "pricing_strategy": "₹500 per blouse",
      "monthly_income_estimate": "₹16,000 - ₹24,000",
      "next_actions": [
        "Create WhatsApp Business profile",
        "Post sample designs on Instagram",
        "Print local pamphlets"
      ]
    },
    "automated_actions": [
      { "action": "whatsapp_profile_created", "status": "success" },
      { "action": "ad_generated", "status": "success" }
    ]
  }
}
```

---

## 🔄 How It Works

### User Journey

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER JOURNEY                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  1️⃣ LANDING PAGE                                                   │
│     User learns about SHE-AGENT and clicks "Start My Journey"      │
│                              │                                     │
│                              ▼                                     │
│  2️⃣ ONBOARDING FORM                                                │
│     • Describe skills in natural language                          │
│     • Select location type (urban/semi-urban/rural)                │
│     • Set available hours per day (1-8 hours)                      │
│     • Optionally upload work sample image                          │
│                              │                                     │
│                              ▼                                     │
│  3️⃣ AI PROCESSING (Gemini API)                                     │
│     • Skill analysis (text understanding)                          │
│     • Image analysis (vision - if uploaded)                        │
│     • Income plan generation (reasoning)                           │
│     • Marketing content creation (function calling)                │
│                              │                                     │
│                              ▼                                     │
│  4️⃣ RESULTS DASHBOARD                                              │
│     • View monthly income potential                                │
│     • See identified skills with confidence scores                 │
│     • Get actionable next steps                                    │
│     • Access generated marketing materials                         │
│                              │                                     │
│                              ▼                                     │
│  5️⃣ MENTOR CHAT                                                    │
│     • Ask follow-up questions                                      │
│     • Get pricing advice                                           │
│     • Receive encouragement and support                            │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## 🔮 Gemini API Integration

### Prompt Engineering Strategy

#### 1. Skill Analysis Prompt

```
Analyze the user input and identify:
- identified_skills: List of skills found
- primary_skill: Main monetizable skill
- skill_level: beginner/intermediate/advanced
- confidence_score: 0.0 to 1.0
- improvement_areas: Suggestions for growth
```

#### 2. Income Plan Prompt

```
Create personalized income plan considering:
- Local market conditions
- User's available time
- Risk tolerance
- Technical comfort level

Output: Business model, pricing, capacity, estimates, actions
```

#### 3. Mentor Prompt

```
Provide supportive feedback:
- Match user's language preference
- Adapt to confidence level
- Avoid complex jargon
- Use encouraging tone
- Give actionable items
```

### Cost Optimization Strategies

| Strategy               | Implementation                              |
| ---------------------- | ------------------------------------------- |
| **Response Caching**   | Identical queries return cached results     |
| **Single-Turn Design** | Complete responses in one API call          |
| **Efficient Model**    | Using `gemini-1.5-flash` for speed and cost |
| **Structured Output**  | JSON responses minimize parsing overhead    |
| **Image Optimization** | Resize images before sending to API         |

---

## 🎨 Design Principles

### UI/UX Philosophy

1. **Simplicity** - Clean, uncluttered interface for non-technical users
2. **Encouragement** - Positive, supportive messaging throughout
3. **Accessibility** - Large text, clear buttons, mobile-friendly
4. **Action-Oriented** - Every screen leads to clear next steps

### Color Palette

- **Primary**: Pink gradient (#ec4899 → #db2777) - Welcoming & feminine
- **Secondary**: Orange accent (#f97316) - Energy & optimism
- **Success**: Green (#22c55e) - Achievement & growth
- **Background**: Soft warm tones - Comfort & trust

---

## 🚀 Future Roadmap

### Phase 1: Enhanced Features

- [ ] Multi-language support (Hindi, Tamil, Telugu, Bengali)
- [ ] Voice input for accessibility
- [ ] WhatsApp Business API integration
- [ ] Real marketplace connections (Meesho, Etsy, Amazon)

### Phase 2: Community Features

- [ ] Success stories sharing
- [ ] Peer-to-peer mentoring
- [ ] Skill-based community groups
- [ ] Progress tracking dashboard

### Phase 3: Advanced AI

- [ ] Video analysis for skill verification
- [ ] Market trend predictions
- [ ] Dynamic pricing suggestions
- [ ] Automated customer outreach

---

## 🏆 Impact & Vision

### Target Impact

- **1 Million+** women empowered to earn from home
- **₹500 Crore+** annual income generated collectively
- **10,000+** new micro-businesses launched

### Social Good

SHE-AGENT addresses UN Sustainable Development Goals:

- **SDG 5**: Gender Equality
- **SDG 8**: Decent Work and Economic Growth
- **SDG 10**: Reduced Inequalities

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Google Gemini** for powering our AI capabilities
- **Next.js** and **Flask** communities for excellent frameworks
- All the women entrepreneurs who inspired this project

---

<div align="center">

### 🌟 Empowering Women, One Skill at a Time 🌟

**Built with ❤️ for the Google Gemini API Hackathon**

---

_"Every woman has a skill. Every skill has value. We help unlock that value."_

</div>
