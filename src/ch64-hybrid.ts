import CH64TypeScript from './ch64.js';
import { createRequire } from 'module';

let wasmModule: any = null;
let wasmLoaded = false;
let wasmLoadError: Error | null = null;
let forceMode: 'auto' | 'wasm' | 'typescript' = 'auto';

function loadWasmModule(): boolean {
  if (wasmLoaded) return true;
  if (wasmLoadError) return false;
  
  try {
    const require = createRequire(import.meta.url);
    wasmModule = require('../wasm-cityhash/pkg/wasm_cityhash.cjs');
    if (wasmModule?.init_panic_hook) {
      wasmModule.init_panic_hook();
    }
    wasmLoaded = true;
    return true;
  } catch (error) {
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
  
  // Try WASM first (it's faster for nearly all real-world inputs)
  if (forceMode === 'wasm' || (forceMode === 'auto' && loadWasmModule() && wasmModule)) {
    try {
      const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
      const hashStr = wasmModule.city_hash_64_string(bytes);
      return BigInt(hashStr);
    } catch (error) {
      if (forceMode === 'wasm') {
        throw error; // If forced to use WASM, don't fall back
      }
      // Fall back to TypeScript if WASM fails
      return CH64TypeScript(input);
    }
  }
  
  // Default to TypeScript implementation if WASM unavailable
  return CH64TypeScript(input);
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

