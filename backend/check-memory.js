// ESP32 Memory Usage Checker
console.log('🧠 ESP32 Memory Usage Guide');
console.log('═'.repeat(40));

// ESP32-S3 Typical Memory Limits
const ESP32_LIMITS = {
    'Default Partition': {
        program: 1310720, // ~1.25MB
        spiffs: 1470464   // ~1.4MB
    },
    'Minimal SPIFFS': {
        program: 1966080, // ~1.87MB
        spiffs: 1024000   // ~1MB
    },
    'No OTA': {
        program: 2097152, // ~2MB
        spiffs: 1024000   // ~1MB
    }
};

console.log('📊 ESP32-S3 Memory Limits:');
Object.entries(ESP32_LIMITS).forEach(([scheme, limits]) => {
    console.log(`  ${scheme}:`);
    console.log(`    Program: ${(limits.program / 1024).toFixed(1)}KB`);
    console.log(`    SPIFFS: ${(limits.spiffs / 1024).toFixed(1)}KB`);
});

console.log('\n📈 Estimated Library Sizes:');
const librarySizes = {
    'FirebaseESP32': '~35KB',
    'HTTPClient': '~15KB',
    'ArduinoJson': '~10KB',
    'WiFi': '~5KB',
    'FirebaseJson': '~5KB'
};

Object.entries(librarySizes).forEach(([lib, size]) => {
    console.log(`  ${lib}: ${size}`);
});

console.log('\n💡 Solutions for "Sketch too big" error:');
console.log('  1. Use aquaplant_esp32_minimal.ino (removes HTTP)');
console.log('  2. Change Partition Scheme to "Minimal SPIFFS"');
console.log('  3. Set Core Debug Level to "None"');
console.log('  4. Use ESP32 with larger flash memory');
console.log('  5. See backend/esp32/optimize-memory.md for details');

console.log('\n🎯 Quick Fix:');
console.log('  Upload aquaplant_esp32_minimal.ino instead!');
console.log('═'.repeat(40));
