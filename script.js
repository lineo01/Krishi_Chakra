const chatBox = document.getElementById("chat-box");
const input = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

const sensorData = document.getElementById("sensor-data");
const notifications = document.getElementById("notifications");
const bestCrops = document.getElementById("best-crops");
const generalQA = document.getElementById("general-qa");
const currentSeason = document.getElementById("current-season");

// Demo data
let demoSensors = {soilMoisture:28, pH:5.9, waterLevel:15};
let demoNotifications = ["Warning: Soil moisture dropped below 30%. Irrigation recommended!"];
let demoBestCrops = ["Rice","Fish","Duck","Tomato","Spinach"];
let demoGeneralQA = [
  {q:"When to irrigate?", a:"When soil moisture < 30%"},
  {q:"Best fertilizer?", a:"Organic compost and cow urine"},
  {q:"How to plant multi-crops?", a:"Use companion planting layout"},
  {q:"Pest control?", a:"Natural repellents only"},
  {q:"Estimated yield?", a:"0.6 ton/ha (approx.)"}
];

// Update Panels
function updateAllPanels() {
  sensorData.innerHTML = `
    <li style="color:${demoSensors.soilMoisture<30?'#E53935':'#43A047'}">Soil Moisture: ${demoSensors.soilMoisture}%</li>
    <li style="color:${demoSensors.pH<6?'#FFB300':'#43A047'}">pH Level: ${demoSensors.pH}</li>
    <li>Water Level: ${demoSensors.waterLevel} cm</li>
  `;

  notifications.innerHTML = '';
  demoNotifications.forEach(msg => {
    let li = document.createElement('li');
    li.textContent = msg;
    notifications.appendChild(li);
  });

  bestCrops.innerHTML = '';
  demoBestCrops.forEach(crop => {
    let li = document.createElement('li');
    li.textContent = crop;
    bestCrops.appendChild(li);
  });

  generalQA.innerHTML = '';
  demoGeneralQA.forEach(item => {
    let li = document.createElement('li');
    li.innerHTML = `<strong>Q:</strong> ${item.q}<br><strong>A:</strong> ${item.a}`;
    generalQA.appendChild(li);
  });
}

// Reset demo data
document.getElementById('reset-demo').addEventListener('click', () => {
  demoSensors = {soilMoisture:28, pH:5.9, waterLevel:15};
  demoNotifications = ["Warning: Soil moisture dropped below 30%. Irrigation recommended!"];
  demoBestCrops = ["Rice","Fish","Duck","Tomato","Spinach"];
  updateAllPanels();
});

// Chart.js graph
const ctx = document.getElementById('farm-graph').getContext('2d');
const farmGraph = new Chart(ctx, {
  type: 'line',
  data: {
    labels: ['6am','8am','10am','12pm','2pm','4pm'],
    datasets: [{
      label: 'Soil Moisture (%)',
      data: [28,30,27,29,28,31],
      borderColor: '#2E7D32',
      backgroundColor: 'rgba(46,125,50,0.2)',
      fill: true,
      tension: 0.3
    }]
  },
  options: {
    responsive:true,
    plugins:{legend:{display:false}}
  }
});

// Chat feature with OpenRouter API
sendBtn.addEventListener('click', async () => {
  const message = input.value;
  if(!message) return;
  addMessage(message,'user');
  input.value='';

  try {
    const res = await fetch('http://localhost:3000/api/openrouter', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: message, sensors: demoSensors })
})
    const data = await res.json();
    addMessage(data.answer_text,'ai');
  } catch(e){
    addMessage("AI server error","ai");
  }
});

function addMessage(msg, sender){
  const div = document.createElement('div');
  div.classList.add('message', sender);
  div.textContent = msg;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Initial load
updateAllPanels();
