# Aria – Aura Skincare AI Voice Customer Support

Aria is an AI-powered voice customer support assistant built for Aura Skincare. It helps customers with their order-related queries through natural voice conversations.

The project supports English, Hindi and Hinglish, making customer support easier and more convenient.

## Features

- Voice-based conversation with Aria.
- Supports English, Hindi and Hinglish.
- Customer verification using Order ID and registered phone number's last 4    digits.
- Check order details and delivery status.
- Cancel orders when their status is Processing.
- Option to request human support (simulated).
- Manager Dashboard to customize conversation settings.
- Live conversation transcript.
- Call history with saved transcripts and timestamps.
- Sample orders for testing.

## Technologies Used

**Frontend**
- React.js
- Vite
- CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Voice AI**
- Vapi AI

## Project Structure

```text
aria-ai-voice-agent/
│
├── client/          # React frontend
│
├── server/          # Express backend
│   ├── config/
│   ├── models/
│   ├── routes/
│   └── server.js
│
├── .gitignore
├── README.md
└── DECISIONS.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/hritikdubey96/aria-ai-voice-agent.git
cd aria-ai-voice-agent
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and add:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_VAPI_PUBLIC_KEY=your_vapi_public_key
VITE_VAPI_ASSISTANT_ID=your_vapi_assistant_id
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## How to Test

1. Open the application.
2. Click on **Start Conversation**.
3. Talk to Aria and ask an order-related question.
4. Provide your Order ID and last 4 registered phone digits when verification is requested.
5. Try checking order details or cancelling an eligible order.
6. Open Manager Dashboard to change conversation settings.
7. Check Call History to view saved conversations.

## Important Notes

- Order cancellation is allowed only for orders with Processing status.
- Customer verification is required before accessing private order details.
- Human handoff is simulated for this project. It does not connect to a real support representative.
- API keys and database credentials should be kept private and must not be uploaded to GitHub.

## Author

**Hritik Dubey**

B.Tech – Computer Science and Engineering