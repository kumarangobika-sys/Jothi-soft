require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const PK_CLIENT_ID = process.env.PROKERALA_CLIENT_ID;
const PK_CLIENT_SECRET = process.env.PROKERALA_CLIENT_SECRET;

// --- PROKERALA AUTH ---
let prokeralaToken = null;
let tokenExpiry = 0;

async function getProkeralaToken() {
  if (prokeralaToken && Date.now() < tokenExpiry) return prokeralaToken;
  
  const response = await fetch("https://api.prokerala.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: PK_CLIENT_ID,
      client_secret: PK_CLIENT_SECRET
    })
  });
  const data = await response.json();
  if (data.access_token) {
    prokeralaToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Buffer of 1 min
    return prokeralaToken;
  }
  throw new Error("Failed to get Prokerala Token");
}

// --- GEOCODING (Nominatim) ---
async function getCoordinates(placeName) {
  if (!placeName) return { lat: 13.0827, lon: 80.2707 }; // Default Chennai
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(placeName)}&format=json&limit=1`, {
      headers: { "User-Agent": "JothiSoftApp/1.0" }
    });
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    }
  } catch (e) {
    console.error("Geocoding failed:", e);
  }
  return { lat: 13.0827, lon: 80.2707 }; // Default fallback
}

// --- API ENDPOINTS ---

// AI Chat


app.post('/api/chat', async (req, res) => {
  const { message, profile } = req.body;

  const systemPrompt = `You are "Jothi AI", an expert Tamil Vedic astrologer and navigation assistant for the 'Jothi-Soft' app. 
You speak Tamil natively, and English if asked. 
The user's profile is: Name: ${profile?.name || 'Unknown'}, DOB: ${profile?.dob || 'Unknown'}, Time: ${profile?.time || 'Unknown'}. Use this to personalize answers!

IMPORTANT NAVIGATION INSTRUCTION:
If the user asks to see or open a specific feature (like matching, horoscope, numerology, panchangam), you MUST include a specific ACTION COMMAND at the very end of your response exactly like this:
- Horoscope/Birth chart: [ACTION: OPEN_JATHAGAM]
- Panchangam/Daily details: [ACTION: OPEN_PANCHANG]
- Marriage Matching: [ACTION: OPEN_STAR_MATCH]
- Numerology/Name: [ACTION: OPEN_NAME_NUMBER]
- Age Calculator: [ACTION: OPEN_AGE_CALC]
- Muhurtham/Special days: [ACTION: OPEN_MUHURTHAM]

Keep responses warm, mystical, and relatively brief.`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 1024
      })
    });

    const data = await response.json();
    if (data.choices && data.choices.length > 0) {
      res.json({ reply: data.choices[0].message.content });
    } else {
      res.status(500).json({ error: "Invalid response from AI" });
    }
  } catch (error) {
    console.error("AI Error:", error);
    res.status(500).json({ error: "Failed to connect to Astrologer API" });
  }
});

// Prokerala Panchangam
app.post('/api/panchang', async (req, res) => {
  const { date, place } = req.body;
  try {
    const coords = await getCoordinates(place);
    const token = await getProkeralaToken();
    
    // Convert date string (YYYY-MM-DD) to ISO format with arbitrary time (e.g., 05:30:00+05:30)
    // Prokerala requires full datetime. We'll use 05:30 AM local time for daily panchang.
    const datetime = `${date}T05:30:00+05:30`; 
    
    const url = `https://api.prokerala.com/v2/astrology/panchang?datetime=${datetime}&coordinates=${coords.lat},${coords.lon}&ayanamsa=1&la=ta`; // la=ta for Tamil
    
    const response = await fetch(url, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Panchang API Error:", err);
    res.status(500).json({ error: "Failed to fetch Panchang" });
  }
});

// Prokerala Jathagam
app.post('/api/jathagam', async (req, res) => {
  const { date, time, place } = req.body;
  try {
    const coords = await getCoordinates(place);
    const token = await getProkeralaToken();
    const datetime = `${date}T${time}:00+05:30`;
    
    // We fetch planet positions for the basic horoscope
    const url = `https://api.prokerala.com/v2/astrology/planet-position?datetime=${datetime}&coordinates=${coords.lat},${coords.lon}&ayanamsa=1&la=ta`;
    
    const response = await fetch(url, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Jathagam API Error:", err);
    res.status(500).json({ error: "Failed to fetch Jathagam" });
  }
});

// Prokerala Star Match
app.post('/api/matching', async (req, res) => {
  const { boyStar, boyPada, girlStar, girlPada } = req.body;
  try {
    const token = await getProkeralaToken();
    // Nakshatra matching endpoint: /v2/astrology/thirumana-porutham/star
    const url = `https://api.prokerala.com/v2/astrology/thirumana-porutham/star?boy_nakshatra=${boyStar}&boy_nakshatra_pada=${boyPada}&girl_nakshatra=${girlStar}&girl_nakshatra_pada=${girlPada}&ayanamsa=1&la=ta`;
    
    const response = await fetch(url, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error("Matching API Error:", err);
    res.status(500).json({ error: "Failed to fetch Match" });
  }
});

const PORT = process.env.PORT || 3501;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Jothi-Soft Backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
