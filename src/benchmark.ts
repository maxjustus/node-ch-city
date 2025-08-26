import { cityHash64, cityHash128 } from './index.js';
import { initWasm, cityHash64Wasm, cityHash128Wasm, cityHash64Batch, cityHash128Batch } from './wasm-wrapper.js';

async function benchmark(name: string, fn: () => void, iterations: number): Promise<void> {
  // Warmup
  for (let i = 0; i < 1000; i++) fn();
  
  const start = performance.now();
  for (let i = 0; i < iterations; i++) {
    fn();
  }
  const end = performance.now();
  
  const duration = end - start;
  const hashesPerSecond = Math.round((iterations * 1000) / duration);
  
  console.log(`${name}:`);
  console.log(`  Duration: ${duration.toFixed(2)}ms`);
  console.log(`  Throughput: ${hashesPerSecond.toLocaleString()} hashes/sec`);
  console.log(`  Speed: ${(iterations / duration).toFixed(2)} ops/ms`);
}

async function runBenchmarks() {
  console.log('CityHash Performance Comparison');
  console.log('================================\n');
  
  // Test strings of various sizes
  const testStrings = [
    'a',                                    // 1 byte
    'test',                                 // 4 bytes
    'Hello, World!',                        // 13 bytes
    'The quick brown fox jumps over the lazy dog', // 43 bytes
    'a'.repeat(100),                        // 100 bytes
    'x'.repeat(256),                        // 256 bytes
    'z'.repeat(1024),                       // 1KB
  ];
  
  const iterations = 100000;
  
  // Initialize WASM
  console.log('Initializing WASM...\n');
  try {
    await initWasm();
  } catch (error) {
    console.log('WASM not available, skipping WASM benchmarks\n');
  }
  
  for (const str of testStrings) {
    console.log(`\nTesting with ${str.length}-byte string:`);
    console.log('-'.repeat(40));
    
    // CityHash64 benchmarks
    await benchmark(
      'CH64 TypeScript',
      () => cityHash64(str),
      iterations
    );
    
    if (typeof cityHash64Wasm !== 'undefined') {
      await benchmark(
        'CH64 WASM      ',
        () => cityHash64Wasm(str),
        iterations
      );
    }
    
    // CityHash128 benchmarks
    await benchmark(
      'CH128 TypeScript',
      () => cityHash128(str),
      iterations
    );
    
    if (typeof cityHash128Wasm !== 'undefined') {
      await benchmark(
        'CH128 WASM      ',
        () => cityHash128Wasm(str),
        iterations
      );
    }
  }
  
  // Batch processing benchmark
  console.log('\n\nBatch Processing (1000 strings):');
  console.log('=================================');
  
  const batchStrings = Array.from({ length: 1000 }, (_, i) => `test_string_${i}`);
  
  await benchmark(
    'CH64 TS (sequential)',
    () => batchStrings.forEach(s => cityHash64(s)),
    100
  );
  
  if (typeof cityHash64Batch !== 'undefined') {
    await benchmark(
      'CH64 WASM (batch)   ',
      () => cityHash64Batch(batchStrings),
      100
    );
  }
  
  await benchmark(
    'CH128 TS (sequential)',
    () => batchStrings.forEach(s => cityHash128(s)),
    100
  );
  
  if (typeof cityHash128Batch !== 'undefined') {
    await benchmark(
      'CH128 WASM (batch)   ',
      () => cityHash128Batch(batchStrings),
      100
    );
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runBenchmarks().catch(console.error);
}