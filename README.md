cd backend-node && npm run dev (needs MongoDB)
cd microservice-fastapi && uvicorn app.main:app --reload (needs HuggingFace token in .env)
cd frontend-react && npm run dev






# 🧠 MindfulChat — Mental Health Companion for Students

A production-ready, full-stack Mental Health Companion Chatbot built with a calming, accessible interface designed specifically for students. Powered by Meta's Llama 3 via HuggingFace and LangChain.

---

## Architecture

```
┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│   frontend-react     │     │    backend-node      │     │  microservice-fastapi │
│   Vite + React 19    │────▶│  Express + MongoDB   │────▶│  FastAPI + LangChain  │
│   Tailwind CSS v4    │     │  JWT Auth + Gateway  │     │  HuggingFace LLM     │
│   Port: 5173         │     │  Port: 5000          │     │  Port: 8000          │
└──────────────────────┘     └──────────────────────┘     └──────────────────────┘
```

## Features

- 💬 **AI-Powered Chat** — Empathetic conversations powered by Llama 3 8B Instruct
- 🛡️ **Sentiment Guardrails** — Crisis detection with immediate safety responses
- 🌬️ **Breathing Exercise** — Guided 4-7-8 breathing animation for instant calm
- 📊 **Mood Tracker** — Daily mood logging with visual history
- 🆘 **Crisis Resources** — Always-visible emergency help button with hotline numbers
- 🔐 **Secure Auth** — JWT-based authentication with bcrypt password hashing
- 🎨 **Calming Design** — Soft dark mode with sage green and lavender accents
- ⚡ **Zero-Lag UI** — Virtualized chat lists and optimistic updates

## Prerequisites

- **Node.js** 18+ (for backend and frontend)
- **Python** 3.10+ (for FastAPI microservice)
- **MongoDB** 7+ (local or Atlas)
- **HuggingFace API Token** with access to `meta-llama/Meta-Llama-3-8B-Instruct`

## Quick Start

### 1. Clone and Setup Environment

```bash
# Copy environment files
cp backend-node/.env.example backend-node/.env
cp microservice-fastapi/.env.example microservice-fastapi/.env
```

Edit both `.env` files with your credentials (MongoDB URI, HuggingFace token, JWT secret).

### 2. Start FastAPI Microservice (Port 8000)

```bash
cd microservice-fastapi
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Start Node.js Backend (Port 5000)

```bash
cd backend-node
npm install
npm run dev
```

### 4. Start React Frontend (Port 5173)

```bash
cd frontend-react
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Testing

```bash
# FastAPI tests
cd microservice-fastapi && python -m pytest tests/ -v --asyncio-mode=auto

# Node.js tests
cd backend-node && npm test

# React tests
cd frontend-react && npm test
```

## Crisis Resources

If you or someone you know is in crisis:
- **988 Suicide & Crisis Lifeline**: Call or text **988** (US)
- **Crisis Text Line**: Text **HOME** to **741741**
- **International Association for Suicide Prevention**: https://www.iasp.info/resources/Crisis_Centres/

---

> ⚠️ **Disclaimer**: This chatbot is NOT a substitute for professional mental health care. It is designed as a supportive companion tool. If you are experiencing a mental health emergency, please contact a crisis helpline or go to your nearest emergency room.
