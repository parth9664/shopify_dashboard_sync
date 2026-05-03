# Project Name

## Setup

### Backend
cd server
npm install
cp .env.example .env
npm run dev

### Frontend
cd client
npm install
cp .env.example .env
npm run dev

## Run Project
- frontend: http://localhost:5173
- backend: http://localhost:5000

## Architecture
- Client (React + Vite)
- Server (Node + Express)
- MongoDB
- Webhooks (Shopify)

## Key Features
- Product sync
- Conflict handling
- Webhook processing

## Challenges
- Webhook delay
- Conflict resolution logic
- Data consistency