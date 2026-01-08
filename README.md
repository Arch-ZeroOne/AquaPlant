# 🌱 Aquaplant - Smart Garden Watering System

An automated plant watering system using ESP32 S3, Firebase, and a modern web interface.

## 🏗️ System Architecture

- **ESP32 S3**: Reads soil moisture sensors, controls water pump, communicates with Firebase
- **Firebase Realtime Database**: Real-time data storage and communication
- **Node.js Backend**: Serves the web interface
- **Modern Web Frontend**: Real-time dashboard with sensor data and controls

## 🚀 Features

- 🌱 Real-time soil moisture monitoring
- 💧 Automatic watering when soil is dry
- 📊 Water consumption tracking
- 🎛️ Manual pump control via web interface
- 📱 Modern responsive web dashboard
- 🔄 Real-time data updates
- 📝 Activity logging
- 🌙 Dark/Light theme toggle
- 📶 WiFi signal strength monitoring
- ⏱️ Device uptime tracking

## � Screenshots

### Web Dashboard

![Web Interface](snaps/web.png)

_Modern responsive dashboard showing real-time sensor data, pump controls, and activity logs._

### IoT Hardware Setup

![IoT Setup](snaps/iot.jpg)

_ESP32 S3 with soil moisture sensor and water pump relay connections._

## �📁 Project Structure

```
platformproj/
├── frontend/           # Web interface (already exists)
│   ├── index.html      # Main dashboard
│   ├── assets/
│   │   ├── css/style.css
│   │   └── js/script.js
├── backend/            # Node.js server
│   ├── server.js       # Express server
│   └── package.json
├── backend/esp32/      # ESP32 Arduino code
│   ├── aquaplant_esp32.ino  # Main Arduino sketch
│   ├── config.h        # Configuration header
│   └── libraries.txt   # Required libraries
└── README.md          # This file
```

## 🔧 Hardware Setup

### ESP32 S3 Pin Connections

| Component            | ESP32 Pin     | Description                       |
| -------------------- | ------------- | --------------------------------- |
| Soil Moisture Sensor | GPIO 34 (ADC) | Analog input for moisture reading |
| Water Pump Relay     | GPIO 25       | Digital output for pump control   |
| Power Supply         | 5V/VIN        | ESP32 power input                 |
| GND                  | GND           | Common ground                     |

### Sensor Calibration

1. Place soil moisture sensor in completely dry soil
2. Note the ADC reading (update `MOISTURE_DRY_VALUE` in config.h)
3. Place sensor in water or very wet soil
4. Note the ADC reading (update `MOISTURE_WET_VALUE` in config.h)

## 💻 Software Setup

### 1. Node.js Backend Setup

```bash
cd backend
npm install
npm start
```

**Available Commands:**

- `npm start` - Start with live console monitoring (recommended)
- `npm run start:quiet` - Start with traditional logging
- `npm run dev` - Development mode with live console
- `npm run dev:quiet` - Development mode with traditional logging
- `npm run demo` - Preview the live console display

The web interface will be available at `http://localhost:3000`

**For Frontend Development**: You can also use VS Code's Live Server extension to preview the frontend directly:

1. Install the "Live Server" extension in VS Code
2. Right-click `frontend/index.html` and select "Open with Live Server"
3. The frontend will open at `http://127.0.0.1:5500` (note: data fetching may not work without the backend running)

**Live Console Features:**

- Real-time ESP32 sensor data display
- System status indicators
- WiFi signal quality monitoring
- Automatic screen updates every 2 seconds
- Visual status indicators (🟢🟡🔴)

**Troubleshooting ESP32 Connection:**
If you see "🔴 DISCONNECTED" in the live console:

1. Run `node find-ip.js` to get your computer's IP
2. Update `config.h` with the correct IP address
3. Upload `aquaplant_esp32.ino` to ESP32
4. Run `npm run test-connection` to verify connectivity
5. Check ESP32 Serial Monitor for connection messages

#### API Endpoints

- `GET /api/status` - Server status and ESP32 connection info
- `GET /api/esp32-data` - Get latest data from ESP32
- `POST /api/esp32-data` - ESP32 sends sensor data to server
- `POST /api/log` - ESP32 sends activity logs to server

#### CORS Configuration

The server includes CORS (Cross-Origin Resource Sharing) support for:

- `localhost:3000` and `localhost:8080`
- `127.0.0.1:3000` and `127.0.0.1:8080`
- Any IP in the `192.168.x.x` range (for local network access)

### 2. ESP32 Arduino Setup

#### Prerequisites

- Arduino IDE installed
- ESP32 board support installed in Arduino IDE
- ESP32 S3 board
- Your computer's local IP address (for ESP32-to-Node.js communication)

#### Required Libraries

Install these libraries through Arduino IDE Library Manager:

- **Firebase ESP32 Client by mobizt** (for Firebase connectivity)
- WiFi (built-in ESP32 library)
- HTTPClient (built-in ESP32 library)

**Important**: FirebaseESP32 includes FirebaseJson for JSON operations. Do NOT use ArduinoJson - use FirebaseJson instead.

**System Architecture**: ESP32 sends data via HTTP to Node.js server, frontend fetches data via HTTP from same server.

#### Configuration

1. Find your computer's local IP address:

   ```bash
   cd backend
   node find-ip.js
   ```

2. Copy `config.h` to your Arduino sketch folder
3. Update WiFi credentials and server IP:

   ```cpp
   #define WIFI_SSID "Your_WiFi_Name"
   #define WIFI_PASSWORD "Your_WiFi_Password"
   #define NODEJS_SERVER_IP "192.168.1.100"  // Your computer's IP from step 1
   #define NODEJS_SERVER_PORT 3000
   ```

4. Calibrate your soil moisture sensor:

   ```cpp
   #define MOISTURE_DRY_VALUE 3000  // Your dry soil reading
   #define MOISTURE_WET_VALUE 1200  // Your wet soil reading
   ```

5. Adjust watering thresholds if needed:
   ```cpp
   #define MOISTURE_THRESHOLD_LOW 20.0   // Start watering below 20%
   #define MOISTURE_THRESHOLD_HIGH 70.0  // Stop watering above 70%
   ```

#### Upload to ESP32

1. **First, test Firebase connection** (optional but recommended):

   - Open `firebase_test.ino` in Arduino IDE
   - Upload and check serial monitor for connection status
   - Ensure Firebase connectivity before proceeding

2. **Choose your version** (memory constraints):

   - **Ultra Minimal**: `aquaplant_esp32_ultra_minimal.ino` (smallest, HTTP only, no Firebase)
   - **Minimal**: `aquaplant_esp32_minimal.ino` (small, Firebase only)
   - **Optimized**: `aquaplant_esp32_optimized.ino` (medium, Firebase + HTTP)
   - **Full**: `aquaplant_esp32.ino` (largest, all features)

3. **Optimize Arduino IDE settings**:

   - Tools → Partition Scheme → "Minimal SPIFFS" (more program space)
   - Tools → Core Debug Level → "None" (reduces binary size)
   - Tools → Upload Speed → 921600

4. **Main program**:
   - Open your chosen `.ino` file in Arduino IDE
   - Select your ESP32 S3 board
   - Upload the sketch

**Note**: If you get "Sketch too big" error, use the minimal version or change partition scheme. See `backend/esp32/optimize-memory.md` for detailed optimization tips.

### 3. Firebase Setup

The system uses your existing Firebase project with **Realtime Database**. The ESP32 will automatically connect and start sending data using the FirebaseESP32 library.

**Realtime Database Security Rules**:
Ensure your Firebase Realtime Database rules allow read/write access:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

**Important Notes**:

- The system uses Firebase Realtime Database's JSON tree structure
- Data is stored as: `/stats`, `/logs`, `/controls/pump`
- FirebaseESP32 library provides reliable connectivity for ESP32
- **Use FirebaseJson for JSON operations, NOT ArduinoJson**

**FirebaseJson Usage**:

```cpp
FirebaseJson json;
json.set("key", "value");
json.set("number", 123);
Firebase.setJSON(firebaseData, "/path", json);
```

## ⚙️ Configuration Options

### ESP32 Configuration (`config.h`)

| Setting                   | Description                  | Default |
| ------------------------- | ---------------------------- | ------- |
| `WIFI_SSID`               | Your WiFi network name       | -       |
| `WIFI_PASSWORD`           | Your WiFi password           | -       |
| `SOIL_MOISTURE_PIN`       | GPIO pin for moisture sensor | 34      |
| `PUMP_PIN`                | GPIO pin for pump relay      | 25      |
| `MOISTURE_DRY_VALUE`      | ADC value for dry soil       | 3000    |
| `MOISTURE_WET_VALUE`      | ADC value for wet soil       | 1200    |
| `MOISTURE_THRESHOLD_LOW`  | Start watering below this %  | 20.0    |
| `MOISTURE_THRESHOLD_HIGH` | Stop watering above this %   | 70.0    |

### Timing Configuration (in Arduino code)

| Interval                   | Description                       | Default |
| -------------------------- | --------------------------------- | ------- |
| `SENSOR_READ_INTERVAL`     | How often to read sensors         | 5000ms  |
| `FIREBASE_UPDATE_INTERVAL` | How often to update Firebase      | 10000ms |
| `WATERING_CHECK_INTERVAL`  | How often to check watering logic | 30000ms |

## 🔄 System Operation

### Automatic Mode

- ESP32 continuously monitors soil moisture every 5 seconds
- When moisture drops below threshold, pump activates automatically
- When moisture reaches upper threshold, pump stops
- All activities are logged to Firebase in real-time

### Manual Control

- Use web interface to manually control pump
- Manual control overrides automatic mode
- Status updates appear immediately on dashboard

### Data Flow

```
ESP32 Sensors → Firebase → Web Frontend
Web Controls → Firebase → ESP32 Pump Control
Activity Logs → Firebase → Web Dashboard
```

## � How to Use the Project

### Step-by-Step Usage Guide

1. **Initial Setup**:

   - Follow the Hardware Setup section to connect your ESP32, sensor, and pump
   - Complete the Software Setup for backend and ESP32
   - Upload the Arduino sketch to your ESP32

2. **Starting the System**:

   - Run `cd backend && npm start` to launch the Node.js server
   - Open your browser to `http://localhost:3000` to access the dashboard
   - The ESP32 will automatically connect and start monitoring

3. **Monitoring Your Plants**:

   - View real-time soil moisture levels on the dashboard
   - Monitor water consumption and device status
   - Check the activity log for system events

4. **Manual Control**:

   - Use the pump control buttons on the web interface to manually water your plants
   - Override automatic mode when needed

5. **Maintenance**:
   - Regularly calibrate the soil moisture sensor
   - Clean sensor probes and check pump functionality
   - Monitor WiFi connection and Firebase data flow

### Development Workflow

- For backend changes: Edit files in `backend/`, restart the server
- For frontend changes: Edit files in `frontend/`, refresh the browser (or use Live Server for faster preview)
- For ESP32 changes: Modify `.ino` files, re-upload via Arduino IDE

## �📊 Monitoring

### Web Dashboard Shows:

- 📏 Current soil moisture percentage
- 💧 Daily water consumption (liters)
- ❤️ System health status (Healthy/Warning/Critical)
- 🚰 Pump status and manual control
- 📋 Recent activity log (last 12 entries)
- 📶 Device connection status and WiFi signal
- ⏱️ Device uptime

### Firebase Data Structure:

```
/stats: Sensor data
├── moisture: float (soil moisture %)
├── water_used: float (liters consumed)
├── rssi: int (WiFi signal strength dBm)
└── uptime: int (device uptime in seconds)

/controls/pump: Manual pump control (boolean)

/logs: Activity log entries (auto-generated keys)
├── type: string ("SYSTEM", "AUTO", "USER", "ALERT")
├── message: string (activity description)
├── time: string (HH:MM format)
└── timestamp: auto-generated
```

## 🛠️ Troubleshooting

### ESP32 Issues

- **WiFi won't connect**: Check SSID/password in `config.h`
- **Sensor readings incorrect**: Recalibrate `MOISTURE_DRY_VALUE` and `MOISTURE_WET_VALUE`
- **Pump not working**: Check GPIO pin connections and relay module
- **Firebase connection fails**: Verify Firebase URL and check network connectivity

### Firebase Issues

- **No data appearing**: Check Firebase URL in ESP32 config
- **Permission errors**: Verify Firebase Realtime Database rules allow read/write
- **Data not updating**: Check ESP32 WiFi connection and Firebase library version

### Web Interface Issues

- **Page not loading**: Ensure Node.js server is running (`npm start`)
- **No data updates**: Check Firebase connection and ESP32 status
- **Manual control not working**: Verify Firebase write permissions

### ESP32-to-Node.js Connection Issues

- **Live console shows "DISCONNECTED"**: Run `node find-ip.js` to get your IP, update `config.h`
- **ESP32 can't reach server**: Run `npm run test-connection` to verify connectivity
- **Wrong IP address**: ESP32 and computer must be on same WiFi network
- **Firewall blocking**: Ensure port 3000 is open for local connections
- **Server not receiving data**: Check ESP32 Serial Monitor for HTTP POST messages

## 🔄 Updates and Maintenance

### Regular Maintenance

- Clean soil moisture sensor probes regularly
- Check water pump and tubing for clogs
- Monitor water consumption patterns
- Update ESP32 firmware as needed

### System Updates

1. **ESP32 Firmware**: Upload new sketch via Arduino IDE
2. **Web Interface**: Replace files in `frontend/` folder
3. **Backend**: Update `backend/` files and restart server

### Performance Tuning

- Adjust watering thresholds based on plant types
- Modify timing intervals for different monitoring frequencies
- Calibrate sensor values for accurate moisture readings

## 🔧 Development

### Adding New Features

1. **ESP32**: Modify `aquaplant_esp32.ino` and update Firebase data structure
2. **Frontend**: Update `frontend/assets/js/script.js` to handle new data
3. **Backend**: Add new API endpoints in `backend/server.js` if needed

### Custom Sensors

To add new sensors:

1. Add pin definition in `config.h`
2. Add reading logic in `readSensors()` function
3. Update `updateFirebase()` to include new data
4. Update frontend JavaScript to display new data

### Pump Control Expansion

To control multiple pumps/zones:

1. Add additional pump pins in `config.h`
2. Modify pump control functions
3. Update Firebase structure for multiple controls
4. Update web interface for multi-zone control

## 📝 Activity Log Types

| Type     | Description                    | Example                                            |
| -------- | ------------------------------ | -------------------------------------------------- |
| `SYSTEM` | Device startup/shutdown events | "ESP32 device started"                             |
| `AUTO`   | Automatic watering events      | "Soil moisture 15.2%, starting automatic watering" |
| `USER`   | Manual user actions            | "Pump manually turned ON"                          |
| `ALERT`  | System warnings/errors         | Generated by frontend based on sensor data         |

## 🚀 Quick Start

1. **Hardware**: Connect ESP32, sensor, and pump according to pinout
2. **Web Server**: `cd backend && npm install && npm start`
3. **ESP32 Config**: Update WiFi credentials in `config.h`
4. **Upload**: Flash Arduino sketch to ESP32
5. **Monitor**: Open `http://localhost:3000` in your browser
6. **Calibrate**: Adjust moisture sensor values for your setup

## 📞 Support

If you encounter issues:

1. Check the troubleshooting section above
2. Verify all connections and configurations
3. Check Arduino IDE serial monitor for ESP32 debug messages
4. Verify Firebase console for data flow
5. Check browser console for frontend errors

---

**Happy Gardening! 🌱**

_Built with ❤️ for smart plant care_
