# AI Money Mentor

Your AI-Powered Financial Command Center for 2030 and Beyond.

## Key Features

- **Dashboard**: AI-generated financial health score across 6 dimensions with priority actions.
- **FIRE Planner**: Financial Independence, Retire Early — corpus projections and goal tracking.
- **Tax Wizard**: Old vs New regime comparison, missed deductions finder, and Form 16 support.
- **Portfolio X-Ray**: Mutual fund overlap detection, sector allocation, and rebalancing.
- **Life Events**: Simulate the financial impact of marriage, having a baby, relocation, etc.
- **Couples Planner**: Joint wealth optimization and equitable expense splitting.

## How To Use

To clone and run this application, you'll need [Git](https://git-scm.com) and [Node.js](https://nodejs.org/en/download/) (which comes with npm) installed on your computer.

From your command line:

```bash
# Clone this repository
$ git clone https://github.com/your-username/ai-money-mentor.git

# Go into the repository
$ cd ai-money-mentor

# Setup Backend
$ cd server
$ npm install

# Configure environment variables
# Create a .env file in the server directory and add:
# PORT=5000
# MONGODB_URI=mongodb://127.0.0.1:27017/ai_money_mentor
# JWT_SECRET=your_super_secret_jwt_key
# GEMINI_API_KEY=your_gemini_api_key_here

# Run the backend server
$ npm run dev

# Setup Frontend (Open a new terminal window)
$ cd client
$ npm install

# Run the frontend app
$ npm run dev
```

Once both servers are running, open your browser and navigate to `http://localhost:5173`. Register an account, complete the ONBOARDING profile, and start exploring your AI financial insights!
