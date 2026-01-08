const express = require('express');
const path = require('path');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;

// Enable CORS for all routes
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, etc.)
        if (!origin) return callback(null, true);

        // Allow localhost and local network IPs
        const allowedOrigins = [
            'http://localhost:8080',
            'http://localhost:3000',
            'http://127.0.0.1:8080',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:5500'
        ];

        // Allow any IP in the 192.168.x.x range
        if (origin.match(/^http:\/\/192\.168\.\d+\.\d+:3000$/)) {
            return callback(null, true);
        }
        if (origin.match(/^http:\/\/192\.168\.\d+\.\d+:8080$/)) {
            return callback(null, true);
        }

        // Check if origin is in allowed list
        if (allowedOrigins.indexOf(origin) !== -1) {
            return callback(null, true);
        }

        // Reject other origins
        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    credentials: true
}));

// Check for live console argument
const enableLiveConsole = !process.argv.includes('--no-live');

// Middleware to parse JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '../frontend')));

// Store latest ESP32 data
let latestEsp32Data = {
    moisture: 0,
    water_used: 0,
    rssi: 0,
    uptime: 0,
    timestamp: null,
    lastUpdate: null
};

// Live console display
function startLiveConsole() {
    console.clear();
    console.log('🌱 Aquaplant ESP32 Live Monitor');
    console.log('═'.repeat(50));

    setInterval(() => {
        // Clear previous lines and reprint
        process.stdout.write('\x1B[2J\x1B[0f'); // Clear screen
        console.log('🌱 Aquaplant ESP32 Live Monitor');
        console.log('═'.repeat(50));
        console.log(`📅 Last Update: ${latestEsp32Data.lastUpdate || 'Never'}`);
        console.log(`🔄 Status: ${latestEsp32Data.lastUpdate ? '🟢 CONNECTED' : '🔴 DISCONNECTED'}`);
        console.log('');

        if (latestEsp32Data.lastUpdate) {
            console.log('📊 Current Sensor Data:');
            console.log(`   🌱 Soil Moisture: ${latestEsp32Data.moisture}%`);
            console.log(`   💧 Water Used: ${latestEsp32Data.water_used}L`);
            console.log(`   📶 WiFi Signal: ${latestEsp32Data.rssi} dBm`);
            console.log(`   ⏱️  Device Uptime: ${Math.floor(latestEsp32Data.uptime / 60)}m ${latestEsp32Data.uptime % 60}s`);
            console.log('');

            // Status indicators
            const moistureStatus = latestEsp32Data.moisture < 20 ? '🔴 CRITICAL' :
                                 latestEsp32Data.moisture < 30 ? '🟡 WARNING' : '🟢 HEALTHY';
            console.log(`💡 System Status: ${moistureStatus}`);

            // WiFi signal quality
            const wifiQuality = latestEsp32Data.rssi > -50 ? '🟢 EXCELLENT' :
                              latestEsp32Data.rssi > -60 ? '🟢 GOOD' :
                              latestEsp32Data.rssi > -70 ? '🟡 FAIR' : '🔴 POOR';
            console.log(`📶 WiFi Quality: ${wifiQuality}`);
        } else {
            console.log('⏳ Waiting for ESP32 data...');
            console.log('💡 Make sure ESP32 is configured with correct server IP');
        }

        console.log('');
        console.log('🌐 Server: http://localhost:3000');
        console.log('🔌 ESP32 API: http://localhost:3000/api/esp32-data');
        console.log('═'.repeat(50));
        console.log('Press Ctrl+C to stop');
    }, 2000); // Update every 2 seconds
}

// API endpoint to receive data from ESP32
app.post('/api/esp32-data', (req, res) => {
    try {
        const data = req.body;
        const isFirstData = latestEsp32Data.lastUpdate === null;

        latestEsp32Data = {
            ...data,
            lastUpdate: new Date().toISOString()
        };

        // Visual notification for new data
        if (isFirstData) {
            console.log('\n🎉 ESP32 Connected! Live monitoring started.');
        } else {
            // Quick status update without clearing screen
            console.log(`\n📡 Data Update: ${data.moisture}% moisture, ${data.water_used}L water, ${data.rssi}dBm RSSI`);
        }

        // Include pump control status in response for ESP32
        const pumpControlResponse = {
            status: 'success',
            message: 'Data received from ESP32',
            timestamp: new Date().toISOString(),
            pump: latestEsp32Data.pump || false
        };

        res.json(pumpControlResponse);
    } catch (error) {
        console.error('❌ Error processing ESP32 data:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to process data'
        });
    }
});

// API endpoint to receive logs from ESP32
app.post('/api/log', (req, res) => {
    try {
        const logData = req.body;
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        // Log to console
        console.log(`📝 [${logData.type}] ${logData.message}`);

        res.json({
            status: 'success',
            message: 'Log received'
        });
    } catch (error) {
        console.error('❌ Error processing log:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to process log'
        });
    }
});

// API endpoint to get latest ESP32 data
app.get('/api/esp32-data', (req, res) => {
    res.json({
        status: 'success',
        data: latestEsp32Data,
        timestamp: new Date().toISOString()
    });
});

// API endpoint to check server status
app.get('/api/status', (req, res) => {
    res.json({
        status: 'online',
        timestamp: new Date().toISOString(),
        message: 'Aquaplant server is running',
        esp32_connected: latestEsp32Data.lastUpdate !== null,
        last_esp32_update: latestEsp32Data.lastUpdate
    });
});

// Serve the main HTML file for all routes (SPA fallback)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(port, () => {
    console.log(`🚀 Aquaplant server running on port ${port}`);
    console.log(`🌐 Access at: http://localhost:${port}`);
    console.log(`📊 API status: http://localhost:${port}/api/status`);
    console.log(`🔌 ESP32 data endpoint: http://localhost:${port}/api/esp32-data`);

    if (enableLiveConsole) {
        console.log(`📺 Live console monitoring: ENABLED`);
        console.log(`💡 Use --no-live to disable live console`);
        // Start live console display after a short delay
        setTimeout(startLiveConsole, 1000);
    } else {
        console.log(`📺 Live console monitoring: DISABLED`);
        console.log(`📝 Traditional logging enabled`);
    }
});
