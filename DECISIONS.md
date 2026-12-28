# Project Decisions – Aria

## 1. Project Overview

Aria is a voice-based AI customer support assistant developed for Aura Skincare. The main goal is to make order-related customer support simple and convenient.

## 2. Technology Choices

- **React:** Used to build the frontend and user interface.
- **Node.js and Express:** Used to handle backend APIs.
- **MongoDB:** Used to store customer orders and call history.
- **Vapi AI:** Used for voice conversations with the assistant.

## 3. Customer Verification

Customers need to provide their Order ID and the last four digits of their registered phone number before accessing private order information.

## 4. Order Cancellation

Orders can only be cancelled when their current status is Processing. This rule is checked by the backend.

## 5. Voice Settings

The Manager Dashboard provides options to customize conversation tone, language, reply length, voice and speed.

Tone, language, reply length and custom instructions are passed to the assistant when a new conversation starts. Voice and speed preferences are currently saved in the dashboard, but actual voice and speed switching are not fully integrated.

## 6. Call History

Call details and conversation transcripts are stored in MongoDB. Each transcript message includes a timestamp.

Audio recording is not included in this project.

## 7. Human Handoff

The human handoff feature is simulated. It records the handoff request but does not connect to a real support representative.

## 8. Security

API keys and database credentials are stored in environment variables. They should never be shared publicly or committed to GitHub.