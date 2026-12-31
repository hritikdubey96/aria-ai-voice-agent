# Aria – Aura Skincare AI Voice Customer Support

Aria is an AI-powered voice customer support assistant built for Aura Skincare. It helps customers resolve order-related queries through natural, real-time voice conversations.

Aria supports English, Hindi and Hinglish, making customer support more accessible and convenient.

## Live Demo

**Live Application:** [Open Aria AI Voice Agent](Although the live voice demo is currently unavailable due to limited API credits)

**GitHub Repository:** [aria-ai-voice-agent](https://github.com/hritikdubey96/aria-ai-voice-agent)

## Features

- Natural voice-based conversations with Aria.
- Supports English, Hindi and Hinglish.
- Customer verification using Order ID and the last 4 digits of the registered phone number.
- Check order details and delivery status.
- Cancel orders only when their status is Processing.
- Simulated human support handoff.
- Manager Dashboard to customize conversation settings.
- Voice settings include speed, tone, voice, language and reply length.
- Custom instructions for conversation behaviour.
- Live conversation transcript.
- Call history with saved transcripts and timestamps.
- Sample orders for testing.

## Technologies Used

### Frontend
- React.js
- Vite
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Voice AI
- Vapi AI

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB Atlas – Database

## System Architecture

```text
              Customer
                 |
                 v
         React Frontend
             (Vercel)
                 |
                 v
             Vapi AI
          Voice Assistant
                 |
                 v
         Express Backend
             (Render)
                 |
                 v
           MongoDB Atlas
             Database
```

## Project Structure

```text
aria-ai-voice-agent/
│
├── client/                 # React frontend
│
├── server/                 # Express backend
│   ├── config/             # Database configuration
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   └── server.js           # Backend entry point
│
├── .env.example            # Environment variable template
├── .gitignore
├── README.md
└── DECISIONS.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Vapi AI account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/hritikdubey96/aria-ai-voice-agent.git

cd aria-ai-voice-agent
```

### 2. Setup Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Setup Frontend

Open another terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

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

1. Open the application in your browser.
2. Click on **Start Conversation**.
3. Allow microphone access.
4. Talk to Aria and ask an order-related question.
5. Provide your Order ID and the last 4 registered phone digits when verification is requested.
6. Ask Aria to check your order details.
7. Test order cancellation with an eligible Processing order.
8. Try requesting human support.
9. Open the Manager Dashboard to customize conversation settings.
10. Open Call History to view saved conversations and transcripts.

### Sample Test Orders

| Order ID | Phone Last 4 | Status |
|---|---|---|
| ORD-101 | 4321 | Out for Delivery |
| ORD-102 | 8890 | Delivered |
| ORD-103 | 1177 | Cancelled |
| ORD-104 | 5602 | Delivered |
| ORD-105 | 7345 | Shipped |
| ORD-106 | 2468 | Delivered |

Note: ORD-103 was used for cancellation testing and is currently Cancelled.

## Business Policies

Aria follows the Aura Skincare business policies:

- Free shipping on orders of ₹499 or above.
- ₹50 shipping charges on orders below ₹499.
- Delivery usually takes 3–5 business days.
- Returns are accepted within 7 days for unopened and unused products in original packaging.
- Damaged products must be reported within 48 hours with photos.
- Cancellation is allowed only while an order is in Processing.
- COD is available for orders up to ₹2,500.
- Aria does not provide medical advice.

## Important Notes and Limitations

- Customer verification is required before accessing private order details.
- Order cancellation is restricted to orders with Processing status at the backend level.
- Human handoff is simulated and does not connect to a real support representative.
- Voice and speed preferences are available in the Manager Dashboard, but actual live voice switching and speed adjustment are not fully integrated with the voice provider.
- Some settings are applied from the next call.
- Call transcripts and structured call records are saved, but audio recordings are not stored.
- The application uses sample customer and order data for demonstration purposes.
- API keys and database credentials must remain private and should never be uploaded to GitHub.

## Author

**Hritik Dubey**

B.Tech – Computer Science and Engineering

GitHub: [hritikdubey96](https://github.com/hritikdubey96)
