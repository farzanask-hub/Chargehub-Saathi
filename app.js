/* ChargeHub Saathi — interactive prototype using transparent sample data. */
const stations = [
  {id:1,name:"GreenVolt Charging Hub",area:"Benz Circle · Vijayawada",distance:4.2,price:18,connector:"CCS2",speed:"60 kW",status:"Sample: reported available",available:true,compatibility:true},
  {id:2,name:"ChargePoint City Station",area:"MG Road · Vijayawada",distance:6.8,price:16,connector:"CCS2",speed:"30 kW",status:"Sample: status unverified",available:null,compatibility:true},
  {id:3,name:"Electra Fast Charge",area:"Enikepadu · Vijayawada",distance:9.1,price:22,connector:"CCS2",speed:"120 kW",status:"Sample: reported available",available:true,compatibility:true},
  {id:4,name:"Urban Plug Station",area:"Auto Nagar · Vijayawada",distance:11.4,price:14,connector:"Type 2",speed:"22 kW",status:"Sample: status unverified",available:null,compatibility:false}
];
const $ = selector => document.querySelector(selector);
const stationList = $("#stationList");
let currentStations = [...stations];
let battery = 25;
let destination = "";
let listening = false;
let recognition = null;
let toastTimer;

function confidenceScore(station) {
  // Illustrative weighted score. It is not a real-world availability guarantee.
  const compatibility = station.compatibility ? 35 : 0;
  const distance = Math.max(0, 25 - station.distance * 1.5);
  const availability = station.available === true ? 20 : station.available === false ? 0 : 10;
  const affordability = Math.max(0, 20 - station.price * 0.45);
  return Math.round(compatibility + distance + availability + affordability);
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}
function addMessage(text, role = "bot") {
  const row = document.createElement("div");
  row.className = `chat-row ${role}`;
  if (role === "bot") {
    const avatar = document.createElement("span");
    avatar.className = "chat-avatar";
    avatar.textContent = "⚡";
    row.appendChild(avatar);
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);
  $("#conversation").appendChild(row);
  $("#conversation").scrollTop = $("#conversation").scrollHeight;
}
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.rate = 0.94;
  window.speechSynthesis.speak(utterance);
}
function renderStations(list = currentStations) {
  stationList.replaceChildren();
  const sorted = [...list].sort((a,b) => confidenceScore(b) - confidenceScore(a));
  $("#stationCount").textContent = sorted.length;
  $("#compatibleCount").textContent = `${sorted.filter(s => s.compatibility).length} stations`;
  sorted.forEach((station,index) => {
    const score = confidenceScore(station);
    const card = document.createElement("article");
    card.className = `station-card ${index === 0 ? "best" : ""}`;
    card.innerHTML = `
      <div class="station-card-head">
        <div>${index === 0 ? '<div class="best-label">✦ TOP RECOMMENDATION</div>' : ""}
          <h3 class="station-name"></h3><div class="station-sub"></div>
        </div>
        <div class="score"><strong>${score}</strong><small>CONFIDENCE</small></div>
      </div>
      <div class="station-details">
        <div class="detail"><strong>${station.distance} km</strong><small>Distance</small></div>
        <div class="detail"><strong>₹${station.price}/kWh</strong><small>Sample price</small></div>
        <div class="detail"><strong>${station.connector}</strong><small>Connector</small></div>
        <div class="detail"><strong>${station.speed}</strong><small>Peak speed</small></div>
      </div>
      <div class="station-bottom"><span class="availability"></span><div class="station-actions">
        <button class="mini-button" data-action="report" data-id="${station.id}">Report issue</button>
        <button class="mini-button primary" data-action="navigate" data-id="${station.id}">Route preview ↗</button>
      </div></div>`;
    card.querySelector(".station-name").textContent = station.name;
    card.querySelector(".station-sub").textContent = station.area;
    card.querySelector(".availability").textContent = station.status;
    stationList.appendChild(card);
  });
}
function updateBattery(value) {
  battery = Math.min(100,Math.max(0,Number(value)));
  $("#batteryValue").textContent = `${battery}%`;
}
function handleRequest(raw) {
  const text = raw.trim();
  if (!text) return;
  addMessage(text,"user");
  const lower = text.toLowerCase();
  const batteryMatch = lower.match(/(\d{1,3})\s*%/);
  if (batteryMatch) updateBattery(batteryMatch[1]);
  const destinationMatch = text.match(/\bto\s+([A-Za-z][A-Za-z\s]{1,35})/i);
  if (destinationMatch && !/a compatible|a faster|a charger|a station/i.test(destinationMatch[1])) {
    destination = destinationMatch[1].trim().replace(/[?.!,]+$/,"");
    $("#destinationLabel").textContent = destination;
  }
  if (lower.includes("backup")) {
    const backup = [...currentStations].sort((a,b)=>confidenceScore(b)-confidenceScore(a))[1];
    const response = backup ? `Your backup is ${backup.name}, about ${backup.distance} kilometres away. Its station information is sample data.` : "I don't have a backup station in this sample.";
    addMessage(response); speak(response); return;
  }
  if (lower.includes("compare") || lower.includes("price")) {
    const sorted = [...currentStations].sort((a,b)=>a.price-b.price);
    const response = `Sample prices: ${sorted.slice(0,3).map(s=>`${s.name}, ₹${s.price} per kWh`).join("; ")}. Please verify prices before travelling.`;
    addMessage(response); speak(response); return;
  }
  if (lower.includes("faster") || lower.includes("speed")) {
    currentStations = [...stations].filter(s=>s.compatibility).sort((a,b)=>parseInt(b.speed)-parseInt(a.speed));
    renderStations();
    const response = "I sorted compatible sample stations by charging speed. The fastest listed demo option is shown first.";
    addMessage(response); speak(response); return;
  }
  if (lower.includes("not working") || lower.includes("report") || lower.includes("fault")) {
    const response = "Demo report received. In a live product, this would be shared with the station community after confirmation.";
    addMessage(response); speak(response); showToast("Demo issue report recorded locally."); return;
  }
  if (lower.includes("navigate") || lower.includes("map")) {
    openMap();
    const response = "Opening a map search demonstration. Live route guidance is not connected.";
    addMessage(response); speak(response); return;
  }
  currentStations = [...stations].filter(s=>s.compatibility).sort((a,b)=>confidenceScore(b)-confidenceScore(a));
  renderStations();
  const response = `I found ${currentStations.length} compatible sample charging stations. My top demo recommendation is ${currentStations[0].name}, ${currentStations[0].distance} kilometres away, with a sample price of ₹${currentStations[0].price} per kWh. I have also displayed a backup. Availability is not verified.`;
  addMessage(response); speak(response);
}
function openMap() {
  const query = encodeURIComponent(`${currentStations[0]?.name || "EV charging stations"} Vijayawada`);
  window.open(`https://www.google.com/maps/search/?api=1&query=${query}`,"_blank","noopener");
}
$("#messageForm").addEventListener("submit",event=>{
  event.preventDefault();
  handleRequest($("#messageInput").value);
  $("#messageInput").value="";
});
document.querySelectorAll(".suggestion").forEach(button=>{
  button.addEventListener("click",()=>handleRequest(button.dataset.query));
});
$("#stationList").addEventListener("click",event=>{
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const station = stations.find(item=>item.id===Number(button.dataset.id));
  if (button.dataset.action==="report") {
    addMessage(`Report issue: ${station.name} — sample report recorded locally.`,"user");
    handleRequest("This charger is not working");
  } else {
    addMessage(`Navigate to ${station.name}`,"user");
    openMap();
    showToast("Opening external map search. Route is a demo.");
  }
});
$("#compareButton").addEventListener("click",()=>handleRequest("Compare prices"));
$("#navigateButton").addEventListener("click",()=>handleRequest("Navigate there"));
$("#themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $("#voiceStatus").textContent = "Voice recognition is not supported here. Please type your request.";
    $("#micButton").disabled = true;
    $("#micButton").style.opacity = ".55";
    return;
  }
  recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    listening = true;
    $("#micButton").classList.add("listening");
    $("#voiceStatus").textContent = "Listening… Speak naturally";
  };
  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript;
    $("#voiceStatus").textContent = `Heard: “${transcript}”`;
    handleRequest(transcript);
  };
  recognition.onerror = event => {
    const message = event.error === "no-speech" ? "No speech detected. Please try again." : "Sorry, I couldn't understand that. Please type or repeat.";
    $("#voiceStatus").textContent = message;
    addMessage(message);
  };
  recognition.onend = () => {
    listening = false;
    $("#micButton").classList.remove("listening");
    if ($("#voiceStatus").textContent === "Listening… Speak naturally") $("#voiceStatus").textContent = "Tap the mic or type your request";
  };
}
$("#micButton").addEventListener("click",()=>{
  if (!recognition) {
    showToast("Voice recognition unavailable. Use the text box.");
    return;
  }
  try { if (listening) recognition.stop(); else recognition.start(); }
  catch { showToast("Microphone is busy. Please try again."); }
});
setupSpeechRecognition();
renderStations();
