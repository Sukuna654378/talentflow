# TalentFlow HR SaaS

Modular, API-first, event-driven HR platform.

## Architecture
- **Frontend**: React + Vite + Tailwind CSS (Premium Glassmorphism Design)
- **Backend**: Node.js/Express (Modular Service Architecture)
- **Database**: PostgreSQL (via Prisma ORM)
- **Cache/Queue**: Redis + BullMQ
- **Real-time**: Socket.io
- **AI Layer**: Claude API (Optional/Toggleable with Mock fallback)

## Getting Started

### Prerequisites
- Node.js v18 (see `.nvmrc`)
- Docker & Docker Compose (for DB/Redis)

### Installation
1. Clone the repo
2. **Setup Backend**:
   ```bash
   cd server
   npm install
   # Configure .env
   docker-compose up -d
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```
3. **Setup Frontend**:
   ```bash
   cd client
   npm install
   npm run dev
   ```

### AI Toggle
In `server/.env`, set `AI_ENABLED=true` and provide `CLAUDE_API_KEY` to use real AI processing. Otherwise, it defaults to high-quality mock simulations.

### Real-time Notifications
The app uses Socket.io. You'll see a 'LIVE' status indicator in the dashboard header when connected to the backend.
