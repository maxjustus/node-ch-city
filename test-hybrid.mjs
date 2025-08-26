import { cityHash128, getImplementation, forceImplementation, cityHash128TypeScript } from './dist/index.js';

console.log('Testing Hybrid CityHash128 Implementation');
console.log('=========================================\n');

// Check what implementation is being used
const impl = getImplementation();
console.log(`Current implementation: ${impl.type}`);
if (impl.error) {
  console.log(`WASM load error: ${impl.error}`);
}
console.log();

// Test strings
const testStrings = [
  'test',
  'Hello, world!',
  'The quick brown fox jumps over the lazy dog',
  'a'.repeat(256),
];

// Test with automatic selection (WASM if available)
console.log('Testing with automatic implementation selection:');
console.log('-'.repeat(50));
for (const str of testStrings) {
  const hash = cityHash128(str);
  console.log(`"${str.substring(0, 30)}${str.length > 30 ? '...' : ''}" => ${hash}`);
}

// Force TypeScript implementation
console.log('\n\nForcing TypeScript implementation:');
console.log('-'.repeat(50));
forceImplementation('typescript');
const implTS = getImplementation();
console.log(`Implementation: ${implTS.type}\n`);

for (const str of testStrings) {
  const hash = cityHash128(str);
  console.log(`"${str.substring(0, 30)}${str.length > 30 ? '...' : ''}" => ${hash}`);
}

// Try to force WASM
console.log('\n\nTrying to force WASM implementation:');
console.log('-'.repeat(50));
try {
  forceImplementation('wasm');
  const implWASM = getImplementation();
  console.log(`Implementation: ${implWASM.type}\n`);
  
  for (const str of testStrings) {
    const hash = cityHash128(str);
    console.log(`"${str.substring(0, 30)}${str.length > 30 ? '...' : ''}" => ${hash}`);
  }
} catch (error) {
  console.log(`Error: ${error.message}`);
}

// Benchmark comparison
console.log('\n\nPerformance Comparison:');
console.log('='.repeat(50));

const testStr = 'x'.repeat(256);
const iterations = 100000;

// Reset to auto
forceImplementation('auto');

// Benchmark with auto selection
const autoStart = performance.now();
for (let i = 0; i < iterations; i++) {
  cityHash128(testStr);
}
const autoEnd = performance.now();
const autoDuration = autoEnd - autoStart;

// Benchmark with forced TypeScript
forceImplementation('typescript');
const tsStart = performance.now();
for (let i = 0; i < iterations; i++) {
  cityHash128(testStr);
}
const tsEnd = performance.now();
const tsDuration = tsEnd - tsStart;

console.log(`Auto selection (${getImplementation().type}): ${autoDuration.toFixed(2)}ms`);
console.log(`TypeScript only: ${tsDuration.toFixed(2)}ms`);

if (autoDuration < tsDuration) {
  const speedup = tsDuration / autoDuration;
  console.log(`\nAuto selection is ${speedup.toFixed(2)}x faster!`);
} else {
  console.log('\nBoth are using TypeScript implementation.');
}