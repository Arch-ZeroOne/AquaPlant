const os = require('os');

// Function to get local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return '127.0.0.1'; // Fallback to localhost
}

const localIP = getLocalIP();
console.log('🌐 Your Computer\'s Local IP Address:');
console.log('📍 IP:', localIP);
console.log('🌍 Full URL:', `http://${localIP}:3000`);
console.log('');
console.log('📝 Update this in your ESP32 config.h:');
console.log(`#define NODEJS_SERVER_IP "${localIP}"`);
console.log('');
console.log('🔍 Make sure your ESP32 is on the same WiFi network!');
