/**
 * Hybrid CityHash64 implementation
 * Uses WASM when available for better performance
 * Falls back to pure TypeScript implementation if WASM unavailable
 */

import CH64TypeScript from './ch64.js';
import { createRequire } from 'module';

// Lazy-loaded WASM module
let wasmModule: any = null;
let wasmLoaded = false;
let wasmLoadError: Error | null = null;
let forceMode: 'auto' | 'wasm' | 'typescript' = 'auto';

// Try to load WASM module
function loadWasmModule(): boolean {
  if (wasmLoaded) return true;
  if (wasmLoadError) return false;
  
  try {
    // Use createRequire to load CommonJS WASM module in ESM context
    const require = createRequire(import.meta.url);
    wasmModule = require('../wasm-cityhash/pkg/wasm_cityhash.cjs');
    
    // Initialize panic hook for better error messages if available
    if (wasmModule && wasmModule.init_panic_hook) {
      wasmModule.init_panic_hook();
    }
    
    wasmLoaded = true;
    return true;
  } catch (error) {
    // WASM not available (not built, wrong platform, etc.)
    // This is fine, we'll fall back to pure TypeScript
    wasmLoadError = error as Error;
    return false;
  }
}

/**
 * CityHash64 with automatic WASM acceleration
 * @param input - String or Buffer to hash
 * @returns BigInt hash value
 */
export default function CH64(input: string | Buffer): bigint {
  // Check if forced to use a specific implementation
  if (forceMode === 'typescript') {
    return CH64TypeScript(input);
  }
  
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  
  // For small inputs, TypeScript is often faster (avoids WASM overhead)
  // Threshold determined by benchmarking
  if (forceMode === 'auto' && bytes.length < 100) {
    return CH64TypeScript(bytes);
  }
  
  if (forceMode === 'wasm' || (forceMode === 'auto' && loadWasmModule() && wasmModule)) {
    try {
      // Use string-based API for simplicity and accuracy
      const hashStr = wasmModule.city_hash_64_string(bytes);
      return BigInt(hashStr);
    } catch (error) {
      if (forceMode === 'wasm') {
        throw error; // If forced to use WASM, don't fall back
      }
      // Fall back to TypeScript if WASM fails
      return CH64TypeScript(bytes);
    }
  }
  
  // Default to TypeScript implementation
  return CH64TypeScript(bytes);
}

/**
 * Force the implementation to use a specific mode
 * @param mode - 'auto' (default), 'wasm', or 'typescript'
 */
export function forceImplementation(mode: 'auto' | 'wasm' | 'typescript'): void {
  forceMode = mode;
  
  if (mode === 'wasm' && !loadWasmModule()) {
    throw new Error('WASM module not available. Build it first with: cd wasm-cityhash && ./build.sh');
  }
}

/**
 * Check which implementation is currently being used
 * @returns 'wasm' if WASM is loaded and being used, 'typescript' otherwise
 */
export function getCurrentImplementation(): 'wasm' | 'typescript' {
  if (forceMode === 'typescript') return 'typescript';
  if (forceMode === 'wasm' && wasmModule) return 'wasm';
  if (forceMode === 'auto' && loadWasmModule() && wasmModule) return 'wasm';
  return 'typescript';
}

/**
 * Get performance comparison between implementations
 */
export async function comparePerformance(input: string | Buffer, iterations: number = 100000): Promise<{
  typescript: number;
  wasm: number | null;
  speedup: number | null;
}> {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  
  // Benchmark TypeScript
  const tsStart = Date.now();
  for (let i = 0; i < iterations; i++) {
    CH64TypeScript(bytes);
  }
  const tsTime = Date.now() - tsStart;
  
  // Try to benchmark WASM
  let wasmTime: number | null = null;
  let speedup: number | null = null;
  
  if (loadWasmModule() && wasmModule) {
    const wasmStart = Date.now();
    for (let i = 0; i < iterations; i++) {
      const hashStr = wasmModule.city_hash_64_string(bytes);
      BigInt(hashStr);
    }
    wasmTime = Date.now() - wasmStart;
    speedup = tsTime / wasmTime;
  }
  
  return {
    typescript: tsTime,
    wasm: wasmTime,
    speedup
  };
}