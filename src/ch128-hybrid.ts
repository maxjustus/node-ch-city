/**
 * Hybrid CityHash128 implementation
 * Uses WASM when available for ~5-28x performance improvement
 * Falls back to pure TypeScript implementation if WASM unavailable
 */

import CH128TypeScript from './ch128.js';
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
 * CityHash128 with automatic WASM acceleration
 * @param input - String or Buffer to hash
 * @returns 128-bit hash as BigInt
 */
export default function CH128(input: string | Buffer): bigint {
  // Check if we're forcing a specific implementation
  if (forceMode === 'typescript') {
    return CH128TypeScript(input);
  }
  
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  
  // For small inputs, TypeScript is often faster (avoids WASM overhead)
  // Threshold determined by benchmarking
  if (forceMode === 'auto' && buf.length < 100) {
    return CH128TypeScript(buf);
  }
  
  // Try to use WASM for better performance
  if (forceMode === 'wasm' || (forceMode === 'auto' && loadWasmModule() && wasmModule)) {
    try {
      const hashStr = wasmModule.city_hash_128_string(buf);
      return BigInt(hashStr);
    } catch (error) {
      // If WASM fails for any reason, fall back to TypeScript (unless forced)
      if (forceMode === 'wasm') {
        throw error;
      }
      wasmLoadError = error as Error;
      wasmLoaded = false;
      return CH128TypeScript(buf);
    }
  }
  
  // Fall back to pure TypeScript implementation
  return CH128TypeScript(buf);
}

/**
 * Get implementation info for debugging/monitoring
 */
export function getImplementation(): { type: string; available: boolean; error?: string } {
  if (forceMode === 'typescript') {
    return { type: 'TypeScript', available: true };
  }
  if (forceMode === 'wasm' || (loadWasmModule() && wasmModule)) {
    return { type: 'WASM', available: true };
  }
  return { 
    type: 'TypeScript', 
    available: true,
    error: wasmLoadError?.message 
  };
}

/**
 * Force a specific implementation (for testing/benchmarking)
 */
export function forceImplementation(type: 'wasm' | 'typescript' | 'auto') {
  forceMode = type;
  if (type === 'wasm' && !loadWasmModule()) {
    throw new Error('WASM module not available');
  }
}

// Also export pure implementations for explicit use
export { default as CH128TypeScript } from './ch128.js';

// Export WASM-only version (throws if not available)
export function CH128Wasm(input: string | Buffer): bigint {
  if (!loadWasmModule() || !wasmModule) {
    throw new Error('WASM module not available. Build with: cd wasm-cityhash && ./build.sh');
  }
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  const hashStr = wasmModule.city_hash_128_string(buf);
  return BigInt(hashStr);
}