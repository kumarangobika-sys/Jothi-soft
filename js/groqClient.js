// JS file to handle AI Chat Interaction via Backend
async function askAstrologer(message) {
  try {
    // Get user profile for context
    const profileStr = localStorage.getItem('js_profile');
    const profile = profileStr ? JSON.parse(profileStr) : null;

    const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'http://localhost:3501'
      : '';
    const response = await fetch(`${API_BASE}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message, profile })
    });
    
    const data = await response.json();
    if(data.error) throw new Error(data.error);
    return data.reply;
  } catch (error) {
    console.error("Backend AI Error:", error);
    return "மன்னிக்கவும், தற்போது ஜோதிடரைத் தொடர்பு கொள்ள முடியவில்லை.";
  }
}

window.askAstrologer = askAstrologer;
