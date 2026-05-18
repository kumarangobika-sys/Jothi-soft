// ── API BASE CONFIGURATION FOR LOCAL vs DEPLOYED ───────────────────
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3501'
  : '';

// ── SESSION & PROFILE BINDING ─────────────────────────────────────
(function(){
  if(window.location.pathname.includes('dashboard')){
    // Demo login check
    const u = sessionStorage.getItem('js_user');
    if(!u){ window.location.href='index.html'; return; }
    
    // Onboarding Profile Data
    const profileStr = localStorage.getItem('js_profile');
    const profile = profileStr ? JSON.parse(profileStr) : { name: 'பயனர்', mobile: '9876543210' };
    
    const hr = new Date().getHours();
    const greet = hr<12?'🌅 காலை வணக்கம்,':hr<17?'🌞 மதிய வணக்கம்,':'🌙 மாலை வணக்கம்,';
    
    document.getElementById('greet').textContent = greet;
    document.getElementById('userName').textContent = profile.name;
    document.getElementById('userMobile').textContent = '📱 ' + (profile.mobile || '9876543210');
    document.getElementById('planDur').textContent = '3 months';
    document.getElementById('planExp').textContent = '27 Jun 26';
    
    // Modal Profile data
    document.getElementById('pName').textContent = profile.name;
    document.getElementById('pMobile').textContent = profile.mobile || '9876543210';
    document.getElementById('pPlan').textContent = '3 months';
    document.getElementById('pExp').textContent = '27 Jun 26';
  }
})();

// ── LOGOUT ───────────────────────────────────────────────────────
function logout(){
  sessionStorage.clear();
  window.location.href='index.html';
}

// ── LANGUAGE TOGGLE ──────────────────────────────────────────────
let lang = 'ta';
function toggleLang(){
  lang = lang==='ta'?'en':'ta';
  document.getElementById('langLabel').textContent = lang==='ta'?'🌐 தமிழ்':'🌐 English';
}

// ── MODAL ────────────────────────────────────────────────────────
window.openModal = function(id){
  document.getElementById(id).classList.add('open');
  document.body.style.overflow='hidden';
  
  // Auto-fill logic if a profile exists
  const profileStr = localStorage.getItem('js_profile');
  if (profileStr && (id === 'featureModal')) {
    const profile = JSON.parse(profileStr);
    const modal = document.getElementById(id);
    const inputs = modal.querySelectorAll('input[type="text"], input[type="date"], input[type="time"], select');
    
    inputs.forEach(input => {
      if (input.placeholder && input.placeholder.toLowerCase().includes('பெயர்') || input.id.includes('name')) input.value = profile.name;
      if (input.type === 'date') input.value = profile.dob;
      if (input.type === 'time') input.value = profile.time;
      if (input.placeholder && input.placeholder.toLowerCase().includes('இடம்') || input.id.includes('place')) input.value = profile.place;
    });
  }
};
function closeModal(id){
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow='';
}
document.addEventListener('keydown', e=>{
  if(e.key==='Escape'){
    document.querySelectorAll('.modal-overlay.open').forEach(m=>m.classList.remove('open'));
    document.body.style.overflow='';
  }
});

// ── FEATURE DEFINITIONS ──────────────────────────────────────────
const features = {
  panchang:{
    title:'📅 தின பஞ்சாங்கம்',
    html:`<div class="feature-form">
      <label>தேதி</label>
      <input type="date" id="f_date" value="${new Date().toISOString().split('T')[0]}"/>
      <label>இடம் (Place)</label>
      <input type="text" id="f_place" placeholder="Chennai"/>
      <label>Latitude</label>
      <input type="number" id="f_lat" step="0.01" placeholder="13.08"/>
      <label>Longitude</label>
      <input type="number" id="f_lon" step="0.01" placeholder="80.27"/>
      <button class="submit-btn" onclick="calcPanchang()">🔍 கணக்கிட</button>
    </div>
    <div id="panchangResult"></div>`
  },
  jathagam:{
    title:'🌙 ஜாதகம் - Birth Chart',
    html:`<div class="feature-form">
      <label>பெயர் (Name)</label>
      <input type="text" id="j_name" placeholder="உங்கள் பெயர்"/>
      <label>பிறந்த தேதி</label>
      <input type="date" id="j_date"/>
      <label>பிறந்த நேரம்</label>
      <input type="time" id="j_time"/>
      <label>பிறந்த இடம்</label>
      <input type="text" id="j_place" placeholder="Chennai"/>
      <label>பாலினம்</label>
      <select id="j_gender">
        <option value="M">ஆண் (Male)</option>
        <option value="F">பெண் (Female)</option>
      </select>
      <button class="submit-btn" onclick="genJathagam()">🔯 ஜாதகம் உருவாக்கு</button>
    </div>
    <div id="jathagamResult"></div>`
  },
  'star-match':{
    title:'⭐ நட்சத்திர பொருத்தம்',
    html:`<div class="feature-form">
      <label>மணமகன் நட்சத்திரம்</label>
      <select id="sm_boy">${starOptions()}</select>
      <label>மணமகன் பாதம்</label>
      <select id="sm_boy_p"><option>1</option><option>2</option><option>3</option><option>4</option></select>
      <label>மணமகள் நட்சத்திரம்</label>
      <select id="sm_girl">${starOptions()}</select>
      <label>மணமகள் பாதம்</label>
      <select id="sm_girl_p"><option>1</option><option>2</option><option>3</option><option>4</option></select>
      <button class="submit-btn" onclick="calcStarMatch()">💫 பொருத்தம் காண</button>
    </div>
    <div id="starMatchResult"></div>`
  },
  'name-number':{
    title:'🔢 பெயர் எண்',
    html:`<div class="feature-form">
      <label>பெயர் (Name)</label>
      <input type="text" id="nn_name" placeholder="உங்கள் பெயர்"/>
      <button class="submit-btn" onclick="calcNameNumber()">🔢 எண் காண</button>
    </div>
    <div id="nameNumResult"></div>`
  },
  'age-calc':{
    title:'🎂 வயது கணக்கிட',
    html:`<div class="feature-form">
      <label>பிறந்த தேதி</label>
      <input type="date" id="age_dob"/>
      <button class="submit-btn" onclick="calcAge()">🎂 வயது கணக்கிட</button>
    </div>
    <div id="ageResult"></div>`
  },
  'muhurtham':{
    title:'🔔 சுப முகூர்த்தம்',
    html:`<div class="feature-form">
      <label>நட்சத்திரம்</label>
      <select id="muh_star">${starOptions()}</select>
      <label>நோக்கம் (Purpose)</label>
      <select id="muh_purp">
        <option>திருமணம் (Marriage)</option>
        <option>வீடு குடி புகுவு (House Warming)</option>
        <option>கடை திறப்பு (Shop Opening)</option>
        <option>பயணம் (Travel)</option>
        <option>சீமந்தம் (Baby Shower)</option>
      </select>
      <label>மாதம்</label>
      <input type="month" id="muh_month"/>
      <button class="submit-btn" onclick="calcMuhurtham()">✨ முகூர்த்தம் காண</button>
    </div>
    <div id="muhResult"></div>`
  }
};

// Default "coming soon" for unlisted features
function openFeature(key){
  const f = features[key];
  if(f){
    document.getElementById('modalTitle').textContent = f.title;
    document.getElementById('modalBody').innerHTML = f.html;
  } else {
    document.getElementById('modalTitle').textContent = '🔯 அம்சம்';
    document.getElementById('modalBody').innerHTML = `
      <div class="coming-soon">
        <div class="cs-icon">🚀</div>
        <h3>விரைவில் வருகிறது!</h3>
        <p>இந்த அம்சம் Desktop மென்பொருளில் கிடைக்கும்.<br/>📞 9176264555</p>
      </div>`;
  }
  openModal('featureModal');
}

// ── STAR NAMES ──────────────────────────────────────────────────
function starOptions(){
  const stars=['அஸ்வினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிஷம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்தரட்டாதி','ரேவதி'];
  return stars.map((s,i)=>`<option value="${i+1}">${s}</option>`).join('');
}

// ── PANCHANG CALC ──────────────────────────────────────────────
async function calcPanchang(){
  const date=document.getElementById('f_date').value;
  const place=document.getElementById('f_place').value||'Chennai';
  if(!date){alert('தேதி தேர்வு செய்க'); return;}
  
  const resDiv = document.getElementById('panchangResult');
  resDiv.innerHTML = '<div style="text-align:center;padding:20px;color:var(--gold)">⏳ கணக்கிடப்படுகிறது...</div>';
  
  try {
    const response = await fetch(`${API_BASE}/api/panchang`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, place })
    });
    const data = await response.json();
    
    if (data.errors) throw new Error(data.errors[0].detail);
    
    const p = data.data.panchang;
    const tithi = p.tithi[0].name;
    const nak = p.nakshatra[0].name;
    const yoga = p.yoga[0].name;
    const sunrise = new Date(p.sunrise).toLocaleTimeString('ta-IN', {hour: '2-digit', minute:'2-digit'});
    const sunset = new Date(p.sunset).toLocaleTimeString('ta-IN', {hour: '2-digit', minute:'2-digit'});
    
    resDiv.innerHTML=`
      <div class="result-card">
        <h3>📅 ${place} - ${date} பஞ்சாங்கம்</h3>
        <div class="result-row"><span class="label">திதி</span><span class="value">${tithi}</span></div>
        <div class="result-row"><span class="label">நட்சத்திரம்</span><span class="value">${nak}</span></div>
        <div class="result-row"><span class="label">யோகம்</span><span class="value">${yoga}</span></div>
        <div class="result-row"><span class="label">சூரிய உதயம்</span><span class="value">${sunrise}</span></div>
        <div class="result-row"><span class="label">சூரிய அஸ்தமனம்</span><span class="value">${sunset}</span></div>
      </div>`;
  } catch(e) {
    resDiv.innerHTML = `<div class="result-card" style="color:var(--pink)">❌ பிழை: ${e.message||'தரவை பெற முடியவில்லை'}</div>`;
  }
}

// ── JATHAGAM GEN ──────────────────────────────────────────────
async function genJathagam(){
  const name=document.getElementById('j_name').value||'உங்களுக்கு';
  const date=document.getElementById('j_date').value;
  const time=document.getElementById('j_time').value;
  const place=document.getElementById('j_place').value||'Chennai';
  if(!date||!time){alert('தேதி மற்றும் நேரம் உள்ளிடவும்'); return;}
  
  const resDiv = document.getElementById('jathagamResult');
  resDiv.innerHTML = '<div style="text-align:center;padding:20px;color:var(--gold)">⏳ கணக்கிடப்படுகிறது...</div>';

  try {
    const response = await fetch(`${API_BASE}/api/jathagam`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, time, place })
    });
    const data = await response.json();
    
    if (data.errors) throw new Error(data.errors[0].detail);
    
    const planets = data.data;
    
    let html = `
      <div class="result-card">
        <h3>🔯 ${name} - ஜாதகம் (கிரக நிலைகள்)</h3>
        <div class="result-row"><span class="label">பிறப்பு</span><span class="value">${date} ${time}</span></div>
    `;
    
    planets.forEach(p => {
      html += `<div class="result-row"><span class="label">${p.name}</span><span class="value">${p.position} - ${p.degree.toFixed(2)}°</span></div>`;
    });
    
    html += `</div>`;
    resDiv.innerHTML = html;
  } catch(e) {
    resDiv.innerHTML = `<div class="result-card" style="color:var(--pink)">❌ பிழை: ${e.message||'தரவை பெற முடியவில்லை'}</div>`;
  }
}

// ── STAR MATCH ────────────────────────────────────────────────
async function calcStarMatch(){
  const boyStar=document.getElementById('sm_boy').value;
  const boyPada=document.getElementById('sm_boy_p').value;
  const girlStar=document.getElementById('sm_girl').value;
  const girlPada=document.getElementById('sm_girl_p').value;
  
  const resDiv = document.getElementById('starMatchResult');
  resDiv.innerHTML = '<div style="text-align:center;padding:20px;color:var(--gold)">⏳ பொருத்தம் சரிபார்க்கப்படுகிறது...</div>';
  
  try {
    const response = await fetch(`${API_BASE}/api/matching`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ boyStar, boyPada, girlStar, girlPada })
    });
    const data = await response.json();
    
    if (data.errors) throw new Error(data.errors[0].detail);
    
    const m = data.data.match_result;
    const status = data.data.message;
    
    resDiv.innerHTML=`
      <div class="result-card">
        <h3>💫 பொருத்தம்: ${m.total_points}/36 — ${status}</h3>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px">${data.data.description}</p>
        <div class="result-row"><span class="label">தினப் பொருத்தம்</span><span class="value">${m.dina.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">கணப் பொருத்தம்</span><span class="value">${m.gana.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">மகேந்திரப் பொருத்தம்</span><span class="value">${m.mahendra.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">ஸ்திரி தீர்க்கம்</span><span class="value">${m.stree_deergha.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">யோனி பொருத்தம்</span><span class="value">${m.yoni.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">ராசி பொருத்தம்</span><span class="value">${m.rasi.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">ராசியாதிபதி பொருத்தம்</span><span class="value">${m.rasi_adhipathi.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">வசியப் பொருத்தம்</span><span class="value">${m.vasya.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">ரஜ்ஜு பொருத்தம்</span><span class="value">${m.rajju.has_match?'✅':'❌'}</span></div>
        <div class="result-row"><span class="label">வேதைப் பொருத்தம்</span><span class="value">${m.vedha.has_match?'✅':'❌'}</span></div>
      </div>`;
  } catch(e) {
    resDiv.innerHTML = `<div class="result-card" style="color:var(--pink)">❌ பிழை: ${e.message||'பொருத்தம் கணக்கிட முடியவில்லை'}</div>`;
  }
}

// ── NAME NUMBER ──────────────────────────────────────────────
function calcNameNumber(){
  const name=document.getElementById('nn_name').value.trim();
  if(!name){alert('பெயர் உள்ளிடவும்'); return;}
  const map={a:1,b:2,c:3,d:4,e:5,f:8,g:3,h:5,i:1,j:1,k:2,l:3,m:4,n:5,o:7,p:8,q:1,r:2,s:3,t:4,u:6,v:6,w:6,x:5,y:1,z:7};
  let sum=0;
  name.toLowerCase().split('').forEach(c=>{if(map[c])sum+=map[c];});
  while(sum>9&&sum!==11&&sum!==22){let s=0;String(sum).split('').forEach(d=>s+=parseInt(d));sum=s;}
  const meanings={1:'தலைமை, சுதந்திரம்',2:'ஒத்துழைப்பு, சமநிலை',3:'படைப்பாற்றல், மகிழ்ச்சி',4:'உழைப்பு, நிலைத்தன்மை',5:'சுதந்திரம், மாற்றம்',6:'பொறுப்பு, அன்பு',7:'ஞானம், ஆன்மீகம்',8:'வெற்றி, செல்வம்',9:'மனித நேயம், முழுமை',11:'ஆன்மீக ஞானம்',22:'மாஸ்டர் பில்டர்'};
  document.getElementById('nameNumResult').innerHTML=`
    <div class="result-card">
      <h3>🔢 ${name} - எண்கணிதம்</h3>
      <div class="result-row"><span class="label">பெயர் எண்</span><span class="value" style="color:var(--gold);font-size:24px;font-weight:800">${sum}</span></div>
      <div class="result-row"><span class="label">பலன்</span><span class="value">${meanings[sum]||'சிறப்பான எண்'}</span></div>
      <div class="result-row"><span class="label">அதிர்ஷ்ட நிறம்</span><span class="value">${['சிவப்பு','வெண்மை','மஞ்சள்','பச்சை','சாம்பல்','நீலம்','ஊதா','கறுப்பு','தங்கம்'][sum%9]}</span></div>
      <div class="result-row"><span class="label">அதிர்ஷ்ட தினம்</span><span class="value">${['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி','ஞாயிறு','திங்கள்'][sum%7]}</span></div>
    </div>`;
}

// ── AGE CALC ──────────────────────────────────────────────────
function calcAge(){
  const dob=document.getElementById('age_dob').value;
  if(!dob){alert('பிறந்த தேதி தேர்வு செய்க'); return;}
  const b=new Date(dob), t=new Date();
  let y=t.getFullYear()-b.getFullYear();
  let m=t.getMonth()-b.getMonth();
  let d=t.getDate()-b.getDate();
  if(d<0){m--;d+=30;}
  if(m<0){y--;m+=12;}
  const totalDays=Math.floor((t-b)/86400000);
  document.getElementById('ageResult').innerHTML=`
    <div class="result-card">
      <h3>🎂 வயது கணக்கு</h3>
      <div class="result-row"><span class="label">வயது</span><span class="value" style="color:var(--gold);font-size:22px;font-weight:800">${y} வருடம் ${m} மாதம் ${d} நாள்</span></div>
      <div class="result-row"><span class="label">மொத்த நாட்கள்</span><span class="value">${totalDays.toLocaleString()} நாட்கள்</span></div>
      <div class="result-row"><span class="label">மொத்த மாதங்கள்</span><span class="value">${(y*12+m)} மாதங்கள்</span></div>
      <div class="result-row"><span class="label">அடுத்த பிறந்தநாள்</span><span class="value">${m===0&&d===0?'இன்றே! 🎉':m+' மாதம் '+d+' நாளில்'}</span></div>
    </div>`;
}

// ── MUHURTHAM ────────────────────────────────────────────────
function calcMuhurtham(){
  const star=document.getElementById('muh_star').selectedOptions[0].text;
  const purp=document.getElementById('muh_purp').value;
  const month=document.getElementById('muh_month').value;
  if(!month){alert('மாதம் தேர்வு செய்க'); return;}
  const dates=['3','7','11','15','19','23'].map(d=>{
    const dt=new Date(month+'-'+d.padStart(2,'0'));
    const days=['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி'];
    return {date:d, day:days[dt.getDay()]};
  });
  document.getElementById('muhResult').innerHTML=`
    <div class="result-card">
      <h3>✨ ${purp} - முகூர்த்த நாட்கள்</h3>
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:10px">நட்சத்திரம்: ${star}</p>
      ${dates.map(d=>`<div class="result-row"><span class="label">${month}-${d.date} (${d.day})</span><span class="value">✅ சுப நாள்</span></div>`).join('')}
    </div>`;
}

// ── SCROLL TAB ACTIVE & AUTO-SCROLL ─────────────────────────────
const scrollTabsContainer = document.querySelector('.scroll-tabs');
if (scrollTabsContainer) {
  // Active state toggle
  document.querySelectorAll('.scroll-tab').forEach(tab=>{
    tab.addEventListener('click',function(){
      document.querySelectorAll('.scroll-tab').forEach(t=>t.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // Smooth continuous auto-scroll
  let scrollPos = 0;
  let scrollDir = 1; // 1 for right, -1 for left
  setInterval(() => {
    // Pause if user is interacting with it
    if(scrollTabsContainer.matches(':hover') || scrollTabsContainer.matches(':active')) return;
    
    scrollPos += scrollDir * 0.5; // Scroll speed (pixels per frame)
    
    // Reverse direction at edges
    if(scrollPos >= (scrollTabsContainer.scrollWidth - scrollTabsContainer.clientWidth - 1)) {
      scrollDir = -1;
    } else if (scrollPos <= 0) {
      scrollDir = 1;
    }
    
    scrollTabsContainer.scrollLeft = scrollPos;
  }, 20); // ~50fps for smooth scrolling
}

// ── BOTTOM NAV ACTIVE ─────────────────────────────────────────
document.querySelectorAll('.bnav-btn').forEach(btn=>{
  btn.addEventListener('click',function(){
    document.querySelectorAll('.bnav-btn').forEach(b=>b.classList.remove('active'));
    this.classList.add('active');
  });
});

// ── PWA ───────────────────────────────────────────────────────
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/sw.js').catch(()=>{});
}

// ── CHATBOT LOGIC ─────────────────────────────────────────────
window.sendChat = async function() {
  const input = document.getElementById('chatInput');
  const body = document.getElementById('chatBody');
  const msg = input.value.trim();
  
  if (!msg) return;
  
  // User bubble
  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble user';
  userBubble.textContent = msg;
  body.appendChild(userBubble);
  
  input.value = '';
  body.scrollTop = body.scrollHeight;
  
  // Loading bubble
  const loadBubble = document.createElement('div');
  loadBubble.className = 'chat-bubble ai';
  loadBubble.innerHTML = '<i>சிந்திக்கிறேன்... (Thinking...)</i>';
  body.appendChild(loadBubble);
  body.scrollTop = body.scrollHeight;
  
  // Call Groq API (via Backend)
  if (window.askAstrologer) {
    let response = await window.askAstrologer(msg);
    
    // Parse for navigation actions
    const actionMatch = response.match(/\[ACTION:\s*([^\]]+)\]/);
    if (actionMatch) {
      const action = actionMatch[1].trim();
      response = response.replace(actionMatch[0], '').trim(); // Remove the action tag from chat bubble
      
      // Execute Navigation
      setTimeout(() => {
        closeModal('chatModal');
        if (action === 'OPEN_JATHAGAM') openFeature('jathagam');
        else if (action === 'OPEN_PANCHANG') openFeature('panchang');
        else if (action === 'OPEN_STAR_MATCH') openFeature('star-match');
        else if (action === 'OPEN_NAME_NUMBER') openFeature('name-number');
        else if (action === 'OPEN_AGE_CALC') openFeature('age-calc');
        else if (action === 'OPEN_MUHURTHAM') openFeature('muhurtham');
      }, 1500); // Wait a little so user reads the chat response before navigating
    }

    loadBubble.innerHTML = response.replace(/\n/g, '<br>');
  } else {
    loadBubble.innerHTML = "API Connection Failed.";
  }
  
  body.scrollTop = body.scrollHeight;
};
