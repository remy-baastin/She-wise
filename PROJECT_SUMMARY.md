# SHE-AGENT: AI Agent for Women's Income Empowerment

## Project Summary

**SHE-AGENT** is an AI-powered platform that helps women monetize their skills from home by providing personalized income plans, business guidance, and automated marketing support.

---

## 1. Problem Statement

Millions of skilled women (especially homemakers) face barriers to traditional employment:

- Time and mobility constraints
- Lack of market awareness
- Limited technical knowledge
- No personalized guidance

**Our Solution:** An AI agent powered by Google Gemini that understands individual circumstances and creates actionable income plans.

---

## 2. System Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js    │────▶│    Flask     │────▶│   Gemini     │
│   Frontend   │◀────│    Backend   │◀────│   API        │
└──────────────┘     └──────────────┘     └──────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │   Database   │
                     │  (MongoDB)   │
                     └──────────────┘
```

---

## 3. How Gemini API is Used

### 3.1 Multimodal Input (Theme 1)

- **Text Analysis:** Parse user's skill description
- **Image Analysis:** Verify skill level from uploaded work samples
- **Confidence Scoring:** Rate skill proficiency

### 3.2 Function Calling (Theme 1)

- Generate structured JSON for income plans
- Trigger automated actions:
  - `create_whatsapp_profile()`
  - `generate_ad_text()`
  - `generate_pamphlet_content()`

### 3.3 Reasoning & Personalization (Theme 2)

- **Persona Engine:** Store user context (language, tech comfort, risk tolerance)
- **Income Mapping:** Skill → Business Model → Pricing → Actions
- **Single-Turn Mentoring:** Complete, actionable responses

---

## 4. Key Features

| Feature           | Description                   | Gemini Usage                 |
| ----------------- | ----------------------------- | ---------------------------- |
| Skill Analysis    | Identify and verify skills    | Vision + Reasoning           |
| Income Planning   | Generate business roadmap     | Reasoning + Function Calling |
| Persona Engine    | Personalized experience       | Context Management           |
| AI Mentor         | Business guidance chat        | Single-turn Reasoning        |
| Action Automation | Marketing material generation | Function Calling             |

---

## 5. Prompt Design Strategy

### Skill Analysis Prompt

```
Analyze skills and provide JSON:
- identified_skills
- skill_level
- confidence_score
```

### Income Plan Prompt

```
Create personalized income plan:
- Business model
- Pricing strategy
- Daily capacity
- Monthly estimate
- Next actions
```

### Mentor Prompt

```
Provide supportive feedback:
- Address question
- Give action items
- End with encouragement
```

---

## 6. Cost Optimization

| Strategy           | Impact               |
| ------------------ | -------------------- |
| gemini-2.0-flash   | Lower cost per token |
| Response caching   | 40% fewer API calls  |
| JSON outputs       | No retry loops       |
| Single-turn design | Minimize token usage |

---

## 7. Impact Potential

- **Target Users:** Women homemakers with skills
- **Skills Covered:** Tailoring, cooking, handicrafts, teaching, beauty services
- **Income Potential:** ₹10,000 - ₹30,000/month
- **Scalability:** Any skill can be mapped to income

---

## 8. Technical Stack

| Component | Technology                      |
| --------- | ------------------------------- |
| Frontend  | Next.js 14, React, Tailwind CSS |
| Backend   | Python Flask, Google Gemini API |
| Database  | MongoDB / Firebase              |
| AI Model  | gemini-2.0-flash                |

---

## 9. Demo Flow

1. User enters: "I know tailoring, 2 hours daily, semi-urban"
2. (Optional) Uploads image of work
3. Gemini analyzes → generates income plan
4. Automated actions prepared (ads, profiles)
5. User can chat with AI mentor for guidance

---

## 10. Why Gemini is Essential

❌ **Without Gemini:**

- No multimodal skill verification
- No intelligent income mapping
- No personalized context
- No function calling for automation

✅ **With Gemini:**

- Complete AI-powered solution
- End-to-end automation
- Scalable to any skill/location
- Cost-effective operation

---

**Built for the Gemini API Developer Competition**

_Empowering Women, One Skill at a Time_ 🌟
