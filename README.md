# Jothi-Soft Astrology Web App

Welcome to the Jothi-Soft repository! This is a modern, responsive web application built for Vedic astrology. It features a completely dynamic UI, an AI astrologer assistant powered by Llama 3, and real-time astrological calculations using the Prokerala API.

## What is this?
Jothi-Soft is an installable PWA (Progressive Web App) that provides users with highly accurate astrology readings in Tamil. Instead of just static data, the app relies on a Node.js backend to securely fetch real-time Panchangam, Horoscope (Jathagam), and Marriage Matching (Porutham) data.

It also features "Jothi AI", a smart assistant that you can chat with. The AI knows who you are based on your profile, gives personalized advice, and can even automatically open different pages in the app for you based on what you ask.

## Features
* **Real-time Astrology API:** Connected to Prokerala for accurate planetary positions and matching scores.
* **Jothi AI Assistant:** An intuitive chat interface using Groq's lightning-fast Llama 3.1 model.
* **Auto Geocoding:** Type a city name, and the backend automatically converts it to coordinates for exact calculations.
* **Smart Forms:** The app saves your birth details during the onboarding process and auto-fills them whenever you want to check your horoscope or panchangam.
* **Beautiful Cosmic UI:** Features a dark, premium aesthetic with animated starfields, glassmorphism cards, and smooth scrolling tabs.

## Tech Stack
* **Frontend:** Vanilla HTML, CSS, and JavaScript. No bulky frameworks, meaning it loads incredibly fast.
* **Backend:** Node.js with Express.
* **APIs Used:** Prokerala (Astrology Data), Groq (AI Chat), OpenStreetMap Nominatim (Geocoding).

## How to run it locally
Since this app uses a secure backend to hide API keys, you need to run both the server and the frontend.

1. Open your terminal in the project folder.
2. Install the backend dependencies:
   `npm install`
3. Create a `.env` file in the root folder and add your keys (see below).
4. Start the backend server:
   `node server.js`
5. Open a new terminal window and start the frontend:
   `npx serve . -p 3500`
6. Open your browser and go to `http://localhost:3500`.

## Environment Variables
Create a file named `.env` and add the following:
```
PORT=3501
GROQ_API_KEY=your_groq_key
PROKERALA_CLIENT_ID=your_prokerala_id
PROKERALA_CLIENT_SECRET=your_prokerala_secret
```

## Demo Login
If you want to test the app flow, you can log in with:
* Mobile: 9876543210
* Password: 12345678
