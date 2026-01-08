// Node.js server configuration
const SERVER_URL = "http://localhost:3000"; // Uses same server as frontend

// Firebase SDK imports (currently disabled - using Node.js server for logging)
// To re-enable Firebase logging:
// 1. Update Firebase Database rules to allow writes
// 2. Uncomment the Firebase imports and initialization below
// 3. Replace logToServer calls with logToFirebase calls
// 4. Re-enable initializeLogsListener in startDataFetching
/*
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getDatabase,
    ref,
    push,
    set,
    onValue,
    remove,
    get,
    query,
    orderByChild,
    limitToLast
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyD2BqCmmcsJJ5KYC7jUHTFXLIIAbbzTWrw",
    authDomain: "anne-c0c5b.firebaseapp.com",
    databaseURL: "https://anne-c0c5b-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "anne-c0c5b",
    storageBucket: "anne-c0c5b.firebasestorage.app",
    messagingSenderId: "145159868208",
    appId: "1:145159868208:web:10b3894d63fd8dcf8282f5",
    measurementId: "G-WSXFMEZXER"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
*/

// Grab your HTML elements
const moistureText = document.getElementById("stat-moisture");
const waterStatText = document.getElementById("stat-water");
const levelFill = document.getElementById("level-fill");
const waterLevelFill = document.getElementById("water-level-fill");
const timeline = document.getElementById("activity-timeline");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const clearLogsBtn = document.getElementById("clear-btn");

// IoT Device Specific Elements
const deviceRssiText = document.getElementById("device-rssi");
const deviceUptimeText = document.getElementById("device-uptime");
const deviceStatusBadge = document.getElementById("device-status-badge");

// Elements for System Health
const healthStatusText = document.getElementById("stat-alerts");
const healthDescText = document.getElementById("health-desc");
const healthIconContainer = document.getElementById("health-icon-container");

// Global to track previous health state
let lastHealthState = "";

// Data update interval
let dataUpdateInterval;

// --- LOCALSTORAGE LOGGING ---
// LocalStorage CRUD functions for logs
const LOGS_STORAGE_KEY = 'app_logs';

// Create: Add a new log entry
function createLog(type, message, time) {
  try {
    const logs = getLogs();
    const newLog = {
      id: Date.now().toString(),
      type: type,
      message: message,
      time: time,
      timestamp: Date.now()
    };
    logs.push(newLog);
    // Keep only last 100 logs to prevent storage bloat
    if (logs.length > 100) {
      logs.splice(0, logs.length - 100);
    }
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
    console.log("📝 Log saved to localStorage:", message);
    return newLog;
  } catch (error) {
    console.error("❌ Failed to save log to localStorage:", error);
    return null;
  }
}

// Read: Get all logs
function getLogs() {
  try {
    const logsJson = localStorage.getItem(LOGS_STORAGE_KEY);
    return logsJson ? JSON.parse(logsJson) : [];
  } catch (error) {
    console.error("❌ Failed to read logs from localStorage:", error);
    return [];
  }
}

// Update: Update a specific log entry
function updateLog(id, updates) {
  try {
    const logs = getLogs();
    const logIndex = logs.findIndex(log => log.id === id);
    if (logIndex !== -1) {
      logs[logIndex] = { ...logs[logIndex], ...updates };
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
      console.log("✏️ Log updated in localStorage:", id);
      return true;
    }
    return false;
  } catch (error) {
    console.error("❌ Failed to update log in localStorage:", error);
    return false;
  }
}

// Delete: Remove a specific log entry
function deleteLog(id) {
  try {
    const logs = getLogs();
    const filteredLogs = logs.filter(log => log.id !== id);
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(filteredLogs));
    console.log("🗑️ Log deleted from localStorage:", id);
    return true;
  } catch (error) {
    console.error("❌ Failed to delete log from localStorage:", error);
    return false;
  }
}

// Delete all logs
function clearAllLogs() {
  try {
    localStorage.removeItem(LOGS_STORAGE_KEY);
    console.log("🧹 All logs cleared from localStorage");
    return true;
  } catch (error) {
    console.error("❌ Failed to clear logs from localStorage:", error);
    return false;
  }
}

// Load and display existing logs from localStorage
function loadLogsFromLocalStorage() {
  const logs = getLogs();

  if (logs.length === 0) {
    // No logs to display
    if (timeline) {
      timeline.innerHTML = '<div class="text-center py-10 opacity-30 italic text-sm">No activity yet - logs will appear here</div>';
    }
    return;
  }

  // Sort logs by timestamp (newest first)
  logs.sort((a, b) => b.timestamp - a.timestamp);

  // Clear timeline and add logs
  if (timeline) {
    timeline.innerHTML = '';

    logs.forEach(log => {
      let color = "#10b981"; // Green for info
      if (log.type === "WARNING") color = "#f59e0b"; // Orange
      if (log.type === "ERROR") color = "#ef4444"; // Red
      if (log.type === "ALERT") color = "#ef4444"; // Red for alerts too

      const item = document.createElement("div");
      item.className = "timeline-item";
      item.innerHTML = `
        <div class="timeline-dot" style="border-color: ${color}"></div>
        <div class="flex items-start w-full">
          <span class="w-[20%] text-[9px] font-bold opacity-30 uppercase pt-1">${log.time}</span>
          <div class="w-[25%] flex justify-center">
            <span class="text-[8px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded" style="background: ${color}22; color: ${color}">${log.type}</span>
          </div>
          <div class="w-[55%] pl-4">
            <p class="text-xs font-semibold opacity-80 leading-snug">${log.message}</p>
          </div>
        </div>`;
      timeline.appendChild(item);
    });

    console.log(`📋 Loaded ${logs.length} logs from localStorage`);
  }
}

// Logging function (using localStorage instead of server)
function logToLocalStorage(type, message, time) {
  return createLog(type, message, time);
}


// Clear logs from localStorage and UI
function clearLogs() {
  if (timeline) {
    timeline.innerHTML = '<div class="text-center py-10 opacity-30 italic text-sm">Logs cleared - new activity will appear here</div>';
    console.log("🧹 Local logs display cleared");
  }
  clearAllLogs(); // Clear logs from localStorage
}

// --- SERVER CONNECTIVITY CHECK ---
// Function to update connection status
let lastConnectionStatus = false;

function updateConnectionStatus(isConnected) {
  if (deviceStatusBadge) {
    if (isConnected && !lastConnectionStatus) {
      // Just connected
      deviceStatusBadge.innerText = "Online";
      deviceStatusBadge.className =
        "text-[9px] font-black bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full border border-emerald-500/20 uppercase";
      console.log("ESP32 Connected");
      addStatusToUI("ESP32 device connected", "INFO");
    } else if (!isConnected && lastConnectionStatus) {
      // Just disconnected
      deviceStatusBadge.innerText = "Offline";
      deviceStatusBadge.className =
        "text-[9px] font-black bg-red-500/10 text-red-600 px-3 py-1 rounded-full border border-red-500/20 uppercase";
      console.log("ESP32 Disconnected");
      addStatusToUI("ESP32 device disconnected", "WARNING");
    }
    lastConnectionStatus = isConnected;
  }
}

/**
 * 4. LIVE UPDATE: Fetch sensor data from ESP32 via HTTP
 */
async function fetchSensorData() {
  try {
    console.log("Fetching from:", `${SERVER_URL}/api/esp32-data`);
    const response = await fetch(`${SERVER_URL}/api/esp32-data`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log("Received data:", result);

    if (result.status === "success" && result.data) {
      const data = result.data;
      console.log("✅ Data received successfully from ESP32");

      // --- SENSOR DATA ---
      const mVal = Number(data.moisture || 0);
      console.log(`🌱 Soil Moisture Level: ${mVal}% (raw: ${data.moisture})`);
      if (moistureText) moistureText.innerText = mVal.toFixed(1);
      if (levelFill)
        levelFill.style.height = `${Math.min(Math.max(mVal, 0), 100)}%`;

      const wVal = Number(data.water_used || 0);
      console.log(`💧 Water Consumption: ${wVal}L (raw: ${data.water_used})`);
      if (waterStatText) waterStatText.innerText = wVal.toFixed(1);
      if (waterLevelFill)
        waterLevelFill.style.height = `${Math.min((wVal / 30) * 100, 100)}%`;

      // --- IOT DEVICE DIAGNOSTICS ---
      if (deviceRssiText && data.rssi !== undefined) {
        console.log(`📶 Device RSSI: ${data.rssi} dBm`);
        deviceRssiText.innerText = `${data.rssi} dBm`;
      }
      if (deviceUptimeText && data.uptime !== undefined) {
        console.log(`⏱️ Device Uptime: ${data.uptime} seconds`);
        deviceUptimeText.innerText = `${data.uptime}s`;
      }

      console.log("🔄 Updating connection status: CONNECTED");
      updateConnectionStatus(true);
      updateSystemHealth(mVal);
    } else {
      console.log("❌ No valid data received from ESP32 (status:", result.status, ")");
      console.log("🔄 Updating connection status: DISCONNECTED");
      updateConnectionStatus(false);
      if (moistureText) moistureText.innerText = "--";
      if (waterStatText) waterStatText.innerText = "--";
      if (healthStatusText) healthStatusText.innerText = "OFFLINE";
      if (healthDescText)
        healthDescText.innerText = "No data received from ESP32";
    }
  } catch (error) {
    console.error("HTTP Error:", error);

    // Try to get response text for debugging
    try {
      const response = await fetch(`${SERVER_URL}/api/esp32-data`);
      const text = await response.text();
      console.error("Response received:", text.substring(0, 200) + "...");
    } catch (e) {
      console.error("Could not get response text:", e);
    }

    updateConnectionStatus(false);
    if (moistureText) moistureText.innerText = "--";
    if (waterStatText) waterStatText.innerText = "--";
    if (healthStatusText) healthStatusText.innerText = "ERROR";
    if (healthDescText) healthDescText.innerText = "Connection failed";
  }
}

/**
 * Helper to update Health UI based on Moisture levels
 */
async function updateSystemHealth(moisture) {
  console.log(`🏥 Evaluating system health with moisture level: ${moisture}%`);
  let currentState = "";
  let message = "";
  let type = "HEALTH";

  if (moisture < 20) {
    currentState = "CRITICAL";
    message = "Soil is too dry! Needs water.";
    console.log("🚨 CRITICAL: Soil moisture below 20% - needs watering!");
    if (healthStatusText)
      healthStatusText.className =
        "text-2xl sm:text-3xl font-black tracking-tighter uppercase leading-none text-red-500";
    if (healthIconContainer)
      healthIconContainer.className =
        "relative w-16 h-16 sm:w-20 sm:h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 pulse-active";
    type = "ALERT";
  } else if (moisture > 90) {
    currentState = "WARNING";
    message = "Soil is oversaturated.";
    console.log("⚠️ WARNING: Soil moisture above 90% - oversaturated!");
    if (healthStatusText)
      healthStatusText.className =
        "text-2xl sm:text-3xl font-black tracking-tighter uppercase leading-none text-amber-500";
    if (healthIconContainer)
      healthIconContainer.className =
        "relative w-16 h-16 sm:w-20 sm:h-20 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-500 pulse-active";
    type = "ALERT";
  } else {
    currentState = "HEALTHY";
    message = "All systems operational";
    console.log("✅ HEALTHY: Soil moisture in optimal range (20%-90%)");
    if (healthStatusText)
      healthStatusText.className =
        "text-2xl sm:text-3xl font-black tracking-tighter uppercase leading-none text-emerald-500";
    if (healthIconContainer)
      healthIconContainer.className =
        "relative w-16 h-16 sm:w-20 sm:h-20 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 pulse-active";
  }

  if (healthStatusText) healthStatusText.innerText = currentState;
  if (healthDescText) healthDescText.innerText = message;

  if (currentState !== lastHealthState && currentState !== "") {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    logToLocalStorage(
      type,
      `System status changed to ${currentState}: ${message}`,
      time
    );
    lastHealthState = currentState;
  }
}

// 5. LIVE UPDATE: Fetch logs from server

// CLEAR LOGS
if (clearLogsBtn) {
  clearLogsBtn.addEventListener("click", () => {
    clearLogs();
  });
}

// Pump control removed - ESP32 handles automatic watering

// 6. START DATA FETCHING
function startDataFetching() {
  console.log("🚀 Starting sensor data fetching cycle...");
  // Initial sensor data fetch
  fetchSensorData();

  // Set up periodic sensor data fetching
  dataUpdateInterval = setInterval(() => {
    console.log("🔄 Periodic data fetch (every 5 seconds)");
    fetchSensorData();
  }, 5000); // Update every 5 seconds
}

// Start fetching when page loads
document.addEventListener("DOMContentLoaded", () => {
  loadLogsFromLocalStorage(); // Load existing logs from localStorage
  startDataFetching();
});

// 7. THEME TOGGLE
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    if (themeIcon) {
      themeIcon.innerHTML = isDark
        ? `<path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />`
        : `<path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 5a7 7 0 100 14 7 7 0 000-14z" />`;
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
}

// Function to add status messages to UI (simplified)
function addStatusToUI(message, type = "INFO") {
  if (!timeline) return;

  let color = "#10b981"; // Green for info
  if (type === "WARNING") color = "#f59e0b"; // Orange
  if (type === "ERROR") color = "#ef4444"; // Red

  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Log to localStorage
  logToLocalStorage(type, message, time);

  const item = document.createElement("div");
  item.className = "timeline-item";
  item.innerHTML = `
      <div class="timeline-dot" style="border-color: ${color}"></div>
      <div class="flex items-start w-full">
        <span class="w-[20%] text-[9px] font-bold opacity-30 uppercase pt-1">${time}</span>
        <div class="w-[25%] flex justify-center">
          <span class="text-[8px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded" style="background: ${color}22; color: ${color}">${type}</span>
        </div>
        <div class="w-[55%] pl-4">
          <p class="text-xs font-semibold opacity-80 leading-snug">${message}</p>
        </div>
      </div>`;
  timeline.appendChild(item);
}
