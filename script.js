// -------------------- AI Frontend Integration --------------------
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const sensorGraphEl = document.getElementById("sensorGraph");
const cropsEl = document.getElementById("best-crops");
const tipsEl = document.getElementById("ai-tips");
const alertsList = document.getElementById("alerts-list");
const farmDescEl = document.getElementById("farm-desc");
const healthEl = document.getElementById("plant-health");

// -------------------- Chart Setup --------------------
let sensorChart = new Chart(sensorGraphEl.getContext("2d"), {
  type: "bar",
  data: { labels: [], datasets: [{ label: "Sensor Values", data: [], backgroundColor: "rgba(0, 122, 255, 0.7)" }] },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, ticks: { color: "#00ff00" } },
      x: { ticks: { color: "#00ff00" } }
    },
    plugins: { legend: { labels: { color: "#00ff00" } } }
  }
});

// -------------------- Helpers --------------------
function addChatMessage(sender, text) {
  const div = document.createElement("div");
  div.textContent = `${sender}: ${text}`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// -------------------- AI Update --------------------
async function updateAIData(userQuery = null) {
  try {
    const response = await fetch("http://localhost:3000/api/openrouter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: userQuery || "Generate updated real-time farm JSON data with sensors, crops, tips, and alerts"
      })
    });

    const data = await response.json();
    console.log("✅ Raw AI response:", data.answer_text);

    // -------------------- Safe JSON parsing --------------------
    let aiJSON;
    try {
      const cleanText = data.answer_text
        .trim()
        // Remove extra backticks or markdown fences if any
        .replace(/^```json/, '')
        .replace(/```$/, '')
        .replace(/\n/g, ''); 
      aiJSON = JSON.parse(cleanText);
    } catch (err) {
      console.warn("⚠️ AI returned invalid JSON or undefined, using fallback demo values.");
      aiJSON = {
        sensors: { soilMoisture: 28, pH: 5.9, waterLevel: 15, temperature: 26, sunlight: 75 },
        bestCrops: ["🌽 Corn","🥕 Carrot","🥬 Spinach"],
        aiTips: ["💧 Water early","☀️ Rotate crops","🪱 Use organic fertilizer"],
        plantHealth: "Good",
        farmDesc: "Demo farm description: AI response unavailable.",
        alerts: []
      };
    }

    const { sensors, bestCrops, aiTips, plantHealth, farmDesc, alerts } = aiJSON;

    // -------------------- Update UI --------------------
    // Plant health
    healthEl.textContent = `${plantHealth} ${plantHealth === "Good" ? "✅" : "⚠️"}`;
    healthEl.className = plantHealth.toLowerCase();

    // Chart
    sensorChart.data.labels = Object.keys(sensors);
    sensorChart.data.datasets[0].data = Object.values(sensors);
    sensorChart.update();

    // Best crops
    cropsEl.innerHTML = "";
    bestCrops.forEach(c => {
      const li = document.createElement("li");
      li.textContent = c;
      cropsEl.appendChild(li);
    });

    // AI tips
    tipsEl.innerHTML = "";
    aiTips.forEach(t => {
      const li = document.createElement("li");
      li.textContent = t;
      tipsEl.appendChild(li);
    });

    // Farm description
    farmDescEl.textContent = farmDesc;

    // Alerts
    alertsList.innerHTML = "";
    alerts.forEach(a => {
      const li = document.createElement("li");
      li.textContent = `⚠️ ${a}`;
      alertsList.appendChild(li);
      playAlertSFX();
    });

    console.log("🤖 AI Data successfully applied:", aiJSON);

    // Auto-chat if user triggered
    if (userQuery) addChatMessage("Krishi Chakra", farmDesc);

  } catch (err) {
    console.error("❌ AI update error:", err);
  } finally {
    // Random update interval 10–20s
    const randomInterval = 10000 + Math.floor(Math.random() * 10000);
    setTimeout(updateAIData, randomInterval);
  }
}

// -------------------- User Chat --------------------
sendBtn.onclick = async () => {
  const msg = userInput.value;
  if (!msg) return;
  addChatMessage("You", msg);
  addChatMessage("Krishi Chakra", "Processing...");
  userInput.value = "";
  await updateAIData(msg);
};

// -------------------- Initial Run --------------------
updateAIData();
