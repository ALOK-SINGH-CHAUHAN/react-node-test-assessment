# Realtime Messaging App Assessment

A modern chat application built with React and Express, extended with realtime messaging using Pusher and server-powered message search, styled to match a premium SaaS aesthetic.

## Challenges Completed

### 1. Challenge 1: Real-time Messages with Pusher (Backend + Frontend)
- **Backend:** Conditionally integrated Pusher into the Express backend to trigger events (`new-message`, `message-deleted`) on the `messages` channel.
- **Frontend:** Subscribed to realtime events on the frontend using `pusher-js` to instantly update the feed when messages are sent or deleted.
- **Connection Status Badge:** Monitors WebSocket states, displaying `🟢 Live` when connected, `⚪ Connecting...` when attempting reconnection, and `🔴 Offline` when disconnected.

### 2. Challenge 2: Message Search Endpoint + Realtime Filter (Backend + Frontend)
- **Backend Search:** Added `GET /api/messages/search?q=` route with query validation.
- **Model Sorting:** Updated the database model to return messages newest first (removing reversing).
- **Frontend Search:** Designed a debounced input search in React with `300ms` delay and $\ge 1$ character triggers, displaying custom loading skeletons and empty states.
- **Search Count Banners:** Shows search result statistics (e.g. `Showing X search results`) when querying, and restores the live feed count banner (`Messages: Y total`) upon clearing.

### 3. Bonus: SaaS Overhaul & High-Value Extras
- **Modern SaaS Aesthetics:** Redesigned the UI to match high-fidelity Slack/Linear designs with Inter fonts, soft colors, glassmorphism headers, and custom scrollbars.
- **Letter Avatars:** Added user letter-initial avatars colored dynamically based on username hashes.
- **Toast Alerts:** Integrated notifications (`✓ Message sent`, `✓ Message deleted`, `✓ Message copied`).
- **Drag & Drop Upload:** Dragging an image over the app triggers a centered overlay backdrop; dropping it attaches it to the composer showing file metadata (`📷 filename ✓ Ready to upload`).
- **Auto-Scroll to Top & Unread Banner:** Since messages are sorted newest-first, new messages appearing near the top auto-scroll to the top (`scrollTop = 0`). If the user is scrolled down reading older messages, a floating banner `↑ X New Messages (Click to view)` is rendered at the top of the message list.
- **Typing Shortcuts:** Enter to send, Shift + Enter for newline.
- **Character Count Limit:** Enforced a 500 character limit on the composer with an active character fraction indicator.

---

## Tech Stack
- **Frontend:** React, context providers, CSS Variables
- **Backend:** Express, Node.js
- **Realtime:** Pusher
- **Package Manager:** npm

---

## Quick Start & Running Instructions

### Prerequisites
- Node.js 18+
- npm (installed globally)

### 1. Setup Backend (Port 3001)

```bash
cd api
cp env.example .env
```

Open `api/.env` and enter your Pusher credentials (optional):
```env
PORT=3001
PUSHER_APP_ID=your_pusher_app_id
PUSHER_KEY=your_pusher_key
PUSHER_SECRET=your_pusher_secret
PUSHER_CLUSTER=your_pusher_cluster
```

Install dependencies and start the backend:
```bash
npm install
npm run dev
```

### 2. Setup Frontend (Port 3000)

```bash
cd ../app
cp env.example .env
```

Open `app/.env` and configure credentials matching the backend:
```env
REACT_APP_API_URL=http://localhost:3001
REACT_APP_PUSHER_KEY=your_pusher_key
REACT_APP_PUSHER_CLUSTER=your_pusher_cluster
```

Install dependencies and start the frontend:
```bash
npm install
npm run dev
```
