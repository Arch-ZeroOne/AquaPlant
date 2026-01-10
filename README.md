# 🌱 Aquaplant - Smart Garden Watering System

An automated plant watering system using ESP32 S3, Firebase, and a modern web interface.

## 🚀 Features

- 🌱 Real-time soil moisture monitoring
- 💧 Automatic watering when soil is dry
- 📊 Water consumption tracking
- 🎛️ Manual pump control via web interface
- 📱 Modern responsive web dashboard
- 🔄 Real-time data updates
- 🌙 Dark/Light theme toggle

## 📸 Screenshots

### Web Dashboard

![Web Interface](snaps/web.png)
_Modern responsive dashboard showing real-time sensor data, pump controls, and activity logs._

### IoT Hardware Setup

![IoT Setup](snaps/iot.jpg)
_ESP32 S3 with soil moisture sensor and water pump relay connections._

## 🔧 Hardware Setup

| Component            | ESP32 Pin     | Description                       |
| -------------------- | ------------- | --------------------------------- |
| Soil Moisture Sensor | GPIO 34 (ADC) | Analog input for moisture reading |
| Water Pump Relay     | GPIO 25       | Digital output for pump control   |
| Power Supply         | 5V/VIN        | ESP32 power input                 |

## 💻 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
npm start
```

Access the dashboard at `http://localhost:3000`

### 2. ESP32 Setup

1. Install **Firebase ESP32 Client by mobizt** library
2. Find your computer's IP: `cd backend && node find-ip.js`
3. Update `config.h` with WiFi credentials and server IP
4. Calibrate moisture sensor values
5. Upload sketch to ESP32

### 3. Firebase Setup

Ensure Firebase Realtime Database rules allow read/write:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

## ⚙️ Configuration

Edit `config.h`:

```cpp
#define WIFI_SSID "Your_WiFi_Name"
#define WIFI_PASSWORD "Your_WiFi_Password"
#define NODEJS_SERVER_IP "192.168.1.100"  // From find-ip.js
#define MOISTURE_THRESHOLD_LOW 20.0       // Start watering below 20%
#define MOISTURE_THRESHOLD_HIGH 70.0      // Stop watering above 70%
```

## 🛠️ Troubleshooting

- **WiFi won't connect**: Check SSID/password in `config.h`
- **Sensor readings incorrect**: Recalibrate moisture values
- **No data appearing**: Verify Firebase URL and ESP32 connection
- **ESP32 can't reach server**: Run `npm run test-connection`

---

**Happy Gardening! 🌱**
