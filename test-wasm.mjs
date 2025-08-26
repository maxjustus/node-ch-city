import { cityHash128 } from './dist/index.js';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const wasmModule = require('./wasm-cityhash/pkg/wasm_cityhash.cjs');

// Test strings
const testStrings = [
  'test',
  'Hello, world!',
  'The quick brown fox jumps over the lazy dog',
  'a'.repeat(100),
  'x'.repeat(256),
];

console.log('Testing WASM CityHash implementation\n');
console.log('Comparing TypeScript vs WASM results:');
console.log('=' .repeat(50));

for (const str of testStrings) {
  const buf = Buffer.from(str);
  
  // TypeScript implementation
  const tsHash = cityHash128(str);
  
  // WASM implementation (returns as string)
  const wasmHashStr = wasmModule.city_hash_128_string(buf);
  const wasmHash = BigInt(wasmHashStr);
  
  console.log(`\nInput: "${str.substring(0, 30)}${str.length > 30 ? '...' : ''}" (${str.length} bytes)`);
  console.log(`  TS:   ${tsHash}`);
  console.log(`  WASM: ${wasmHash}`);
  console.log(`  Match: ${tsHash === wasmHash ? '✓' : '✗'}`);
}

// Performance comparison
console.log('\n\nPerformance Comparison:');
console.log('=' .repeat(50));

const iterations = 100000;
const perfTestStrings = [
  { name: 'Small (4 bytes)', str: 'test' },
  { name: 'Medium (43 bytes)', str: 'The quick brown fox jumps over the lazy dog' },
  { name: 'Large (256 bytes)', str: 'x'.repeat(256) },
  { name: 'XLarge (1024 bytes)', str: 'z'.repeat(1024) },
];

for (const { name, str } of perfTestStrings) {
  const buf = Buffer.from(str);
  
  // Warmup
  for (let i = 0; i < 1000; i++) {
    cityHash128(str);
    wasmModule.city_hash_128_string(buf);
  }
  
  // TypeScript benchmark
  const tsStart = performance.now();
  for (let i = 0; i < iterations; i++) {
    cityHash128(str);
  }
  const tsEnd = performance.now();
  const tsDuration = tsEnd - tsStart;
  
  // WASM benchmark
  const wasmStart = performance.now();
  for (let i = 0; i < iterations; i++) {
    wasmModule.city_hash_128_string(buf);
  }
  const wasmEnd = performance.now();
  const wasmDuration = wasmEnd - wasmStart;
  
  console.log(`\n${name}:`);
  console.log(`  TypeScript: ${tsDuration.toFixed(2)}ms (${Math.round(iterations * 1000 / tsDuration).toLocaleString()} hashes/sec)`);
  console.log(`  WASM:       ${wasmDuration.toFixed(2)}ms (${Math.round(iterations * 1000 / wasmDuration).toLocaleString()} hashes/sec)`);
  
  const speedup = tsDuration / wasmDuration;
  const faster = speedup > 1 ? 'WASM' : 'TS';
  const ratio = speedup > 1 ? speedup : (1 / speedup);
  console.log(`  Speedup:    ${ratio.toFixed(2)}x (${faster} faster)`);
}

// Test the built-in benchmark function
console.log('\n\nWASM Native Benchmark (10000 iterations of 256-byte string):');
const testBuf = Buffer.from('x'.repeat(256));
const benchTime = wasmModule.city_hash_128_benchmark(testBuf, 10000);
console.log(`  Time: ${benchTime.toFixed(2)}ms`);
console.log(`  Throughput: ${Math.round(10000 * 1000 / benchTime).toLocaleString()} hashes/sec`);