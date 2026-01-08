const http = require('http');

// Test script to check if ESP32 can reach the Node.js server
const serverIP = '192.168.100.10'; // Change this to your computer's IP
const serverPort = 3000;

console.log('🔍 Testing ESP32 → Node.js Connection');
console.log('═'.repeat(40));

// Test 1: Check if server is running
console.log('1️⃣ Checking if Node.js server is running...');
const req = http.request({
    hostname: 'localhost',
    port: serverPort,
    path: '/api/status',
    method: 'GET'
}, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        try {
            const status = JSON.parse(data);
            console.log('✅ Server is running!');
            console.log(`   Status: ${status.message}`);
            console.log(`   ESP32 Connected: ${status.esp32_connected ? 'Yes' : 'No'}`);
        } catch (e) {
            console.log('❌ Server response error');
        }
    });
});

req.on('error', (err) => {
    console.log('❌ Server is NOT running!');
    console.log('   Start it with: npm start');
});

req.setTimeout(5000, () => {
    console.log('❌ Server connection timeout');
    req.destroy();
});

req.end();

// Test 2: Simulate ESP32 data send
setTimeout(() => {
    console.log('\n2️⃣ Testing ESP32 data transmission...');

    const testData = {
        moisture: 75.5,
        water_used: 2.1,
        rssi: -45,
        uptime: 3600
    };

    const postData = JSON.stringify(testData);

    const req2 = http.request({
        hostname: 'localhost',
        port: serverPort,
        path: '/api/esp32-data',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    }, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
            console.log('✅ Data transmission test successful!');
            console.log(`   Response: ${data}`);
        });
    });

    req2.on('error', (err) => {
        console.log('❌ Data transmission failed!');
        console.log(`   Error: ${err.message}`);
    });

    req2.write(postData);
    req2.end();

}, 1000);

// Test 3: Network configuration check
setTimeout(() => {
    console.log('\n3️⃣ Network Configuration:');
    console.log(`   Server IP: ${serverIP}`);
    console.log(`   Server Port: ${serverPort}`);
    console.log('   Make sure ESP32 config.h has these values!');
    console.log('   ESP32 should be on the same WiFi network.');

    console.log('\n🔧 Troubleshooting Steps:');
    console.log('   1. Run: node find-ip.js (to get your IP)');
    console.log('   2. Update config.h with correct IP');
    console.log('   3. Upload aquaplant_esp32.ino to ESP32');
    console.log('   4. Check ESP32 Serial Monitor for connection messages');

}, 2000);
