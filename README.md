# React Node Test Assessment

## Completed Challenges

### Challenge 1 – Realtime Messaging

- Integrated Pusher on the backend
- Published `new-message` events
- Published `message-deleted` events
- Subscribed to realtime events on the frontend
- Live message updates without page refresh

###  Challenge 2 – Message Search

- Added `GET /api/messages/search?q=`
- Case-insensitive search
- Results sorted newest first
- Maximum 100 results
- Debounced search (300ms)
- Loading state
- Empty state
- Restores live feed when search is cleared

- ## Additional Improvements

- Responsive UI
- Connection status indicator
- Relative timestamps
- Toast notifications
- Upload preview
- Auto-scroll to latest message
- Disabled Send button for empty messages

- ## Backend

cd api
cp env.example .env
pnpm install
pnpm dev

## Environment Variables

Backend

- PUSHER_APP_ID
- PUSHER_KEY
- PUSHER_SECRET
- PUSHER_CLUSTER

Frontend

- VITE_PUSHER_KEY
- VITE_PUSHER_CLUSTER

- ## Tech Stack

- React
- Express
- Node.js
- Pusher
- pnpm
