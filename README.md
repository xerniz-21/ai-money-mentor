# 🏦 AI Money Mentor

> Your AI-Powered Financial Command Center for 2030 and Beyond

AI Money Mentor is a full-stack personal finance advisor built for Indian users. It leverages **Google Gemini AI** to deliver personalized financial insights, FIRE planning, tax optimization, portfolio analysis, and more — all wrapped in a premium futuristic UI.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-blue) ![AI](https://img.shields.io/badge/AI-Gemini%202.0%20Flash-yellow) ![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

| Module | Description |
|---|---|
| **Dashboard** | AI-generated financial health score across 6 dimensions with priority actions |
| **FIRE Planner** | Financial Independence, Retire Early — corpus projections, SIP strategies, goal tracking |
| **Tax Wizard** | Old vs New regime comparison, missed deductions finder, Form 16 PDF upload |
| **Portfolio X-Ray** | Mutual fund overlap detection, sector allocation, expense ratio drag, rebalancing |
| **Life Events** | Simulate financial impact of marriage, baby, house purchase, relocation, sabbatical |
| **Couples Planner** | Joint wealth optimization, HRA/NPS strategy, SIP splitting, insurance gaps |

---

## 🛠️ Tech Stack

### Frontend
- **React 19** + **Vite 8** — blazing fast HMR
- **Tailwind CSS 3** — utility-first styling
- **Framer Motion** — smooth page & component animations
- **Recharts** — interactive financial charts
- **Zustand** — lightweight state management
- **React Hook Form** + **Zod** — validated forms
- **React Hot Toast** — themed notification toasts
- **Lucide React** — icon library

### Backend
- **Node.js** + **Express 5** — API server
- **MongoDB** + **Mongoose 9** — document database
- **Google Gemini 2.0 Flash** — AI intelligence layer
- **JWT** — stateless authentication
- **Helmet + CORS + Rate Limiting** — security middleware
- **Multer** — PDF file upload handling
- **Morgan** — HTTP request logging

---

## 📁 Project Structure

```
ai-money-mentor/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Layout, ProtectedRoute, ScoreGauge, AILoader
│   │   ├── pages/           # Dashboard, FirePlanner, TaxWizard, PortfolioXRay,
│   │   │                    # LifeEvents, CouplesPlanner, Login, Register, Onboarding
│   │   ├── store/           # Zustand stores (authStore, financeStore)
│   │   ├── services/        # Axios API client
│   │   └── utils/           # formatINR, score helpers
│   └── package.json
│
├── server/                  # Node.js + Express backend
│   ├── controllers/         # Auth, Score, FIRE, Tax, Portfolio, LifeEvent, Couples
│   ├── models/              # User, FinancialProfile, Goal, Portfolio
│   ├── routes/              # Express route definitions
│   ├── services/            # geminiService, scoreEngine, pdfParser, xirrCalculator
│   ├── middleware/          # auth (JWT), rateLimiter, upload (multer)
│   ├── scripts/             # seedDemo.js
│   ├── .env                 # Environment variables (DO NOT COMMIT)
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+ — [Download](https://nodejs.org/)
- **MongoDB** — installed locally or [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Google Gemini API Key** — [Get one free](https://aistudio.google.com/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/ai-money-mentor.git
cd ai-money-mentor
```

### 2. Setup the Backend

```bash
cd server
npm install
```

Create the environment file:

```bash
# server/.env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai_money_mentor
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

> ⚠️ **Important:** Use `127.0.0.1` instead of `localhost` in the MongoDB URI to avoid IPv6 connection issues on Windows.

Start the backend server:

```bash
npm run dev
```

The server will run on `http://localhost:5000`.

### 3. Setup the Frontend

Open a **new terminal**:

```bash
cd client
npm install
npm run dev
```

The app will open on `http://localhost:5173` (or the next available port).

### 4. Use the App

1. **Register** — Create a new account at `/register`
2. **Onboarding** — Fill the 5-step financial profile form
3. **Dashboard** — View your AI-generated health score
4. **Explore** — Use FIRE, Tax, Portfolio, Life Events, and Couples modules

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 5000) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | No | Token expiry (default: 7d) |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `NODE_ENV` | No | `development` or `production` |

---

## 📋 API Endpoints

### Authentication
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create new user |
| POST | `/api/auth/login` | Login & get JWT |

### Financial Profile & Health Score
| Method | Route | Description |
|---|---|---|
| POST | `/api/score/profile` | Save/update financial profile |
| GET | `/api/score/health` | Get AI health score & insights |

### FIRE Planner
| Method | Route | Description |
|---|---|---|
| GET | `/api/fire/goals` | List all goals |
| POST | `/api/fire/goals` | Create a new goal |
| PUT | `/api/fire/goals/:id` | Update a goal |
| GET | `/api/fire/roadmap` | Generate AI FIRE roadmap |

### Tax Wizard
| Method | Route | Description |
|---|---|---|
| POST | `/api/tax/manual` | Analyze manually entered tax data |
| POST | `/api/tax/form16` | Upload & analyze Form 16 PDF |

### Portfolio X-Ray
| Method | Route | Description |
|---|---|---|
| GET | `/api/portfolio` | Get saved portfolio |
| POST | `/api/portfolio/analyze` | Analyze uploaded CAMS PDF |
| POST | `/api/portfolio/analyze-funds` | Analyze fund names (JSON) |

### Life Events
| Method | Route | Description |
|---|---|---|
| POST | `/api/life-event/analyze` | Simulate a life event |

### Couples Planner
| Method | Route | Description |
|---|---|---|
| POST | `/api/couples/analyze` | Generate joint strategy |

---

## 🎨 Design System

| Token | Value | Usage |
|---|---|---|
| `--surface-950` | `#020B18` | Page background |
| `--surface-900` | `#030E1F` | Section background |
| `--surface-800` | `#071428` | Card background |
| `--primary-500` | `#F5C518` | Electric yellow accent |
| `--accent` | `#1A8CFF` | Electric blue accent |

Typography: **Outfit** (display) + **Inter** (body) from Google Fonts.

---

## 🧪 Troubleshooting

| Issue | Fix |
|---|---|
| MongoDB won't connect | Use `127.0.0.1` instead of `localhost` in URI |
| CORS / Network Error | Ensure backend is running on port 5000 |
| Blank screen after login | Clear browser localStorage and re-login |
| AI not generating results | Complete onboarding first; check `GEMINI_API_KEY` in `.env` |
| Rate limit errors | Wait 1 minute; AI endpoints are rate-limited |

---

## 📄 License

MIT © 2026 AI Money Mentor
