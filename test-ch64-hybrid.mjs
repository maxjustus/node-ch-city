#!/usr/bin/env node

// Test and benchmark CityHash64 hybrid implementation
import CH64 from './dist/ch64-hybrid.js';
import CH64TypeScript from './dist/ch64.js';

const { forceImplementation, getCurrentImplementation, comparePerformance } = await import('./dist/ch64-hybrid.js');

console.log('Testing CityHash64 hybrid implementation...\n');

// Test vectors (verified against ClickHouse implementation)
const testCases = [
  { input: 'asdf3', expected: 14016960382098508583n },
  { input: '4994593', expected: 4598645670525206072n },
  { input: '', expected: 11160318154034397263n },
  { input: 'a', expected: 2603192927274642682n },
  { input: 'ab', expected: 1725057946192985918n },
  { input: 'abc', expected: 4220206313085259313n },
];

// Function to test implementation
function testImplementation(name, forceMode) {
  console.log(`Testing ${name} implementation:`);
  
  if (forceMode) {
    try {
      forceImplementation(forceMode);
    } catch (error) {
      console.log(`  ${name} not available: ${error.message}\n`);
      return false;
    }
  }
  
  console.log(`  Current implementation: ${getCurrentImplementation()}`);
  
  let passed = 0;
  let failed = 0;
  
  for (const { input, expected } of testCases) {
    const result = CH64(input);
    if (result === expected) {
      passed++;
    } else {
      console.log(`  ❌ Failed for "${input}": got ${result}, expected ${expected}`);
      failed++;
    }
  }
  
  console.log(`  ✅ Passed: ${passed}/${testCases.length}`);
  if (failed > 0) {
    console.log(`  ❌ Failed: ${failed}/${testCases.length}`);
  }
  console.log();
  
  return true;
}

// Test both implementations
console.log('=== Testing TypeScript Implementation ===');
testImplementation('TypeScript', 'typescript');

console.log('=== Testing WASM Implementation ===');
const wasmAvailable = testImplementation('WASM', 'wasm');

console.log('=== Testing Auto Mode ===');
testImplementation('Auto', 'auto');

// Verify both implementations produce same results
if (wasmAvailable) {
  console.log('=== Verifying Implementation Consistency ===');
  
  const testStrings = [
    '',
    'a',
    'test',
    'The quick brown fox jumps over the lazy dog',
    '0123456789'.repeat(10),
    Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  ];
  
  let consistent = true;
  
  for (const input of testStrings) {
    forceImplementation('typescript');
    const tsResult = CH64(input);
    
    forceImplementation('wasm');
    const wasmResult = CH64(input);
    
    if (tsResult !== wasmResult) {
      console.log(`❌ Inconsistent results for "${typeof input === 'string' ? input.substring(0, 20) + '...' : 'Buffer'}":`);
      console.log(`   TypeScript: ${tsResult}`);
      console.log(`   WASM:       ${wasmResult}`);
      consistent = false;
    }
  }
  
  if (consistent) {
    console.log('✅ All implementations produce consistent results\n');
  }
}

// Performance comparison
if (wasmAvailable) {
  console.log('=== Performance Comparison ===');
  
  const perfTests = [
    { name: 'Short string (5 chars)', input: 'hello' },
    { name: 'Medium string (50 chars)', input: 'The quick brown fox jumps over the lazy dog!!!!!!!' },
    { name: 'Long string (500 chars)', input: 'Lorem ipsum '.repeat(42) },
  ];
  
  for (const { name, input } of perfTests) {
    console.log(`\n${name}:`);
    const perf = await comparePerformance(input, 100000);
    
    console.log(`  TypeScript: ${perf.typescript}ms`);
    if (perf.wasm !== null) {
      console.log(`  WASM:       ${perf.wasm}ms`);
      console.log(`  Speedup:    ${perf.speedup?.toFixed(2)}x`);
    }
  }
}

console.log('\n✅ All tests completed!');