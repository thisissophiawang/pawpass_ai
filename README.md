# PawPass

An AI-powered pet travel planning web app for helping users prepare to bring dogs from Canada/US back to China.

## Overview

PawPass combines planning tools, real-time flight status tracking, and AI-powered assistance to help pet owners navigate the complex process of international pet travel. The app provides a centralized dashboard for managing documents, tracking progress, and getting personalized guidance throughout the 8-week preparation journey.

## Current Features

### Planning & Organization
- **Document Checklist** - Track required travel documents (rabies vaccination, health certificate, microchip, carrier)
- **Progress Tracker** - Visual timeline showing preparation stages from T-8 weeks to departure
- **Next Step Dashboard** - Displays current stage and AI-recommended next actions with priority indicators
- **Travel Planner** - Form to generate a basic travel plan with pet details and flight information

### Flight Management
- **Flight Status Search** - Real-time flight status lookup using Aviationstack API
- **Flight Information Card** - Store and display flight details including airline, route, dates, and transport type (cabin/checked/cargo)
- **Pet Travel Tips for Flights** - Context-aware tips based on flight duration and airline policies

### Pet & Profile
- **Pet Profile Card** - Create and manage pet profile with avatar, name, breed, age, weight, and microchip number
- **Country Selector** - Toggle between Canada 🇨🇦 and US 🇺🇸 for region-specific guidance

### Resources & Guidance
- **Travel Links** - Categorized links to airlines (Air Canada, WestJet, United), official resources (CFIA, USDA, IATA), and destination authorities (China Customs)
- **Pet Travel Tips** - Essential pre-travel tips covering microchip verification, vaccination timing, crate training, vet checks, feeding schedules, and important warnings

### AI Assistance
- **AI Copilot / AI Agent** - Floating chat assistant with two modes:
  - **Agent Mode** - Task-oriented assistant that can create tasks, track progress, and execute operations via function calling
  - **Q&A Mode** - Simple question-answering for quick information
- **Task Panel** - Dedicated tab to view and manage AI-generated tasks with filtering by category
- **Proactive Suggestions** - AI recommends next steps based on checklist completion and departure date

### Data Persistence
- **localStorage** - All user data (checklist, profile, flight info, chat history) persists across sessions

## Tech Stack

### Frontend
- React 19.2.0
- Vite 7.3.1
- JavaScript (ES modules)

### Backend
- Node.js
- Express 4.21.2
- dotenv for environment configuration

### APIs
- **OpenAI API** - AI chat and agent functionality (gpt-4o-mini model)
- **Aviationstack API** - Real-time flight status information

### Data
- Browser localStorage for client-side persistence

## Project Structure

```
bagel-pet-ai/
├── backend/
│   ├── .env.example      # Environment variables template
│   ├── agent.js          # AI Agent with function calling
│   ├── server.js         # Express server with API endpoints
│   ├── package.json       # Backend dependencies
│   └── node_modules/     # Backend dependencies
├── frontend/
│   ├── .env.example      # Environment variables template
│   ├── src/
│   │   ├── App.jsx       # Main app component with tab navigation
│   │   ├── App.css       # Global styles and component styles
│   │   ├── main.jsx      # React entry point
│   │   ├── design-tokens.css
│   │   ├── index.css
│   │   └── components/
│   │       ├── index.js  # Component exports
│   │       ├── Header.jsx
│   │       ├── TabNavigation.jsx
│   │       ├── DocumentChecklist.jsx
│   │       ├── ProgressTracker.jsx
│   │       ├── NextStepCard.jsx
│   │       ├── TravelPlanner.jsx
│   │       ├── FlightSearchCard.jsx
│   │       ├── FlightInformation.jsx
│   │       ├── PetProfileCard.jsx
│   │       ├── TravelLinks.jsx
│   │       ├── PetTravelTips.jsx
│   │       ├── CenterDashboard.jsx
│   │       ├── ResourcesTab.jsx
│   │       ├── AICopilot.jsx
│   │       └── TaskPanel.jsx
│   ├── package.json       # Frontend dependencies
│   ├── vite.config.js     # Vite configuration
│   └── node_modules/     # Frontend dependencies
├── assets/               # Project assets
├── package.json          # Root package with combined scripts
├── .gitignore            # Git ignore patterns (prevents committing .env files)
└── node_modules/        # Root dependencies (openai, concurrently)
```

## Environment Variables

### Setting Up Environment Variables

To run the app locally, you need to create `.env` files from the provided `.env.example` templates:

```bash
# Create backend environment file
cp backend/.env.example backend/.env

# Create frontend environment file
cp frontend/.env.example frontend/.env
```

Then, edit the `.env` files and add your own API keys. Do NOT commit these files to version control.

### Backend (`backend/.env`)

Required for AI chat and flight status features:

```bash
# OpenAI API Configuration
# Get your API key from https://platform.openai.com/api-keys
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini

# Aviationstack API Configuration
# Get your API key from https://aviationstack.com
AVIATIONSTACK_API_KEY=your_aviationstack_api_key_here

# Server Configuration
PORT=3001
```

**Note:** The app will work without API keys using mock responses for testing purposes. Without keys:
- AI responses will use pre-configured mock responses
- Flight status will return mock data

### Frontend (`frontend/.env`)

Points to the backend API:

```bash
# API URL for backend
# Point to your backend server (usually localhost:3001 during development)
VITE_API_URL=http://localhost:3001/api/agent/chat
```

## Installation

1. **Clone or navigate to the project:**
   ```bash
   cd ~/bagel-pet-ai
   ```

2. **Set up environment variables:**
   ```bash
   # Copy the example files to create actual .env files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env

   # Edit backend/.env and add your API keys (optional)
   # The app will work with mock responses if keys are not provided
   ```

3. **Install all dependencies (recommended):**
   ```bash
   npm run install:all
   ```

   This installs root, backend, and frontend dependencies in one command.

   **Or install manually:**
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

## Terminal Commands

### Development

Run both frontend and backend in parallel:
```bash
npm run dev
```

Run frontend only:
```bash
npm run dev:frontend
```

Run backend only:
```bash
npm run dev:backend
```

### Build

Build frontend for production:
```bash
npm run build
```

Preview production build:
```bash
cd frontend && npm run preview
```

### Testing

Test API endpoints with curl:

```bash
# Health check
curl http://localhost:3001/health

# Agent chat
curl -X POST http://localhost:3001/api/agent/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"帮我创建任务清单"}],"appContext":{}}'

# Legacy AI chat
curl -X POST http://localhost:3001/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"从加拿大带狗回国需要哪些证件？"}],"appContext":{}}'

# Flight status (with mock data if no API key)
curl "http://localhost:3001/api/flights/status?flight=AC123"

# Get active tasks
curl http://localhost:3001/api/agent/tasks

# Get task statistics
curl http://localhost:3001/api/agent/tasks/stats
```

## Using Claude Code in this Project

### Getting Started

1. Open Claude Code in the project root:
   ```bash
   cd ~/bagel-pet-ai
   claude
   ```

2. Ask Claude to inspect the codebase:
   - "Read through the project structure and understand the architecture"
   - "Review the existing components and features"
   - "Check the backend server and API endpoints"

3. Make incremental updates:
   - Start with small, focused changes
   - Test after each modification
   - Avoid breaking existing layout and styles

4. Use environment variables instead of hardcoding keys:
   - Check `backend/.env.example` for required variables
   - Never commit real API keys to the repository

### Example Claude Code Prompts

**Add a feature:**
> "Add a new 'Documents' card in the CenterDashboard that displays a list of uploaded pet travel documents. Use localStorage for persistence and match the existing card styling."

**Fix a bug:**
> "The FlightSearchCard shows an error when the flight number contains lowercase letters. Find where the conversion to uppercase happens and fix it so the search works correctly."

**Improve UI incrementally:**
> "Update the DocumentChecklist component to show a success message when all items are completed. Use the same style as the Profile status indicator and animate the transition."

## Running the App

Once the development servers are running:

- **Frontend URL:** http://localhost:5173
- **Backend URL:** http://localhost:3001
- **Health Check:** http://localhost:3001/health
- **Agent Chat:** http://localhost:3001/api/agent/chat
- **Flight Status:** http://localhost:3001/api/flights/status?flight=FLIGHT_NUMBER

### Available Tabs

1. **Checklist** - Document checklist, next steps, and progress tracker
2. **Planner** - Travel planning form and dashboard
3. **Progress** - Progress timeline and tracking
4. **Tasks** - AI-generated task list with filtering
5. **Resources** - Official resource links and travel tips

## Notes / Disclaimer

- **Flight Data:** Flight status information depends on the Aviationstack API. Without an API key, mock data is returned for testing purposes.
- **AI Guidance:** AI-powered recommendations are for reference only and should not replace official guidance.
- **Official Rules:** Always verify information with official sources:
  - Airline pet policies directly with the airline
  - Government requirements with CFIA (Canada) or USDA (US)
  - China entry requirements with China Customs
- **Pet Safety:** Consult with your veterinarian for health requirements specific to your pet.

## License

ISC
