// Demo script to show what the live console looks like
console.clear();
console.log('🌱 Aquaplant ESP32 Live Monitor');
console.log('═'.repeat(50));
console.log('📅 Last Update: 2025-12-30T14:30:15.000Z');
console.log('🔄 Status: 🟢 CONNECTED');
console.log('');

console.log('📊 Current Sensor Data:');
console.log('   🌱 Soil Moisture: 75.2%');
console.log('   💧 Water Used: 2.1L');
console.log('   📶 WiFi Signal: -45 dBm');
console.log('   ⏱️  Device Uptime: 1h 15m 30s');
console.log('');

console.log('💡 System Status: 🟢 HEALTHY');
console.log('📶 WiFi Quality: 🟢 EXCELLENT');
console.log('');

console.log('🌐 Server: http://localhost:3000');
console.log('🔌 ESP32 API: http://localhost:3000/api/esp32-data');
console.log('═'.repeat(50));
console.log('Press Ctrl+C to stop');

// Simulate live updates
let counter = 0;
const moistureValues = [75.2, 74.8, 76.1, 75.5, 74.2, 77.3];
const waterValues = [2.1, 2.1, 2.2, 2.2, 2.2, 2.3];

setInterval(() => {
    counter = (counter + 1) % moistureValues.length;
    const moisture = moistureValues[counter];
    const water = waterValues[counter];

    process.stdout.write('\x1B[2J\x1B[0f'); // Clear screen

    console.log('🌱 Aquaplant ESP32 Live Monitor');
    console.log('═'.repeat(50));
    console.log(`📅 Last Update: ${new Date().toISOString()}`);
    console.log('🔄 Status: 🟢 CONNECTED');
    console.log('');

    console.log('📊 Current Sensor Data:');
    console.log(`   🌱 Soil Moisture: ${moisture}%`);
    console.log(`   💧 Water Used: ${water}L`);
    console.log('   📶 WiFi Signal: -45 dBm');
    console.log('   ⏱️  Device Uptime: 1h 15m 30s');
    console.log('');

    const status = moisture < 30 ? '🔴 CRITICAL' : moisture < 50 ? '🟡 WARNING' : '🟢 HEALTHY';
    console.log(`💡 System Status: ${status}`);
    console.log('📶 WiFi Quality: 🟢 EXCELLENT');
    console.log('');

    console.log('🌐 Server: http://localhost:3000');
    console.log('🔌 ESP32 API: http://localhost:3000/api/esp32-data');
    console.log('═'.repeat(50));
    console.log('Live demo - Ctrl+C to stop');

}, 3000);
