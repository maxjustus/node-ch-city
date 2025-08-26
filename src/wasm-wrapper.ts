// TypeScript wrapper for WASM CityHash implementation
// This provides the same API as our pure TypeScript implementation
// but uses WASM for potentially better performance

let wasmModule: any = null;
let wasmInitialized = false;

/**
 * Initialize the WASM module
 * Must be called before using any hash functions
 */
export async function initWasm(): Promise<void> {
  if (wasmInitialized) return;
  
  try {
    // Dynamic import of the WASM module
    // In production, you'd build this with wasm-pack and import the generated module
    wasmModule = await import('../wasm-cityhash/pkg/wasm_cityhash.js');
    
    // Initialize panic hook for better error messages
    if (wasmModule.init_panic_hook) {
      wasmModule.init_panic_hook();
    }
    
    wasmInitialized = true;
  } catch (error) {
    throw new Error(`Failed to initialize WASM module: ${error}`);
  }
}

/**
 * CityHash64 using WASM
 * @param input - String or Buffer to hash
 * @returns BigInt hash value
 */
export function cityHash64Wasm(input: string | Buffer): bigint {
  if (!wasmInitialized) {
    throw new Error('WASM not initialized. Call initWasm() first.');
  }
  
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  
  // Call WASM function - returns [high32, low32]
  const result = wasmModule.city_hash_64(bytes);
  
  // Combine two 32-bit values into a 64-bit BigInt
  const high = BigInt(result[0]) << 32n;
  const low = BigInt(result[1]) & 0xffffffffn;
  
  return high | low;
}

/**
 * CityHash128 using WASM
 * @param input - String or Buffer to hash
 * @returns BigInt hash value (128-bit)
 */
export function cityHash128Wasm(input: string | Buffer): bigint {
  if (!wasmInitialized) {
    throw new Error('WASM not initialized. Call initWasm() first.');
  }
  
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  
  // Call WASM function - returns [bits96-127, bits64-95, bits32-63, bits0-31]
  const result = wasmModule.city_hash_128(bytes);
  
  // Combine four 32-bit values into a 128-bit BigInt
  let hash = 0n;
  hash |= BigInt(result[0]) << 96n;
  hash |= BigInt(result[1]) << 64n;
  hash |= BigInt(result[2]) << 32n;
  hash |= BigInt(result[3]) & 0xffffffffn;
  
  return hash;
}

/**
 * Alternative: Use string-based API for simpler conversion
 */
export function cityHash64WasmString(input: string | Buffer): bigint {
  if (!wasmInitialized) {
    throw new Error('WASM not initialized. Call initWasm() first.');
  }
  
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  const hashStr = wasmModule.city_hash_64_string(bytes);
  return BigInt(hashStr);
}

export function cityHash128WasmString(input: string | Buffer): bigint {
  if (!wasmInitialized) {
    throw new Error('WASM not initialized. Call initWasm() first.');
  }
  
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  const hashStr = wasmModule.city_hash_128_string(bytes);
  return BigInt(hashStr);
}

/**
 * Batch hashing for better performance when hashing many values
 */
export function cityHash64Batch(inputs: (string | Buffer)[]): bigint[] {
  if (!wasmInitialized) {
    throw new Error('WASM not initialized. Call initWasm() first.');
  }
  
  const byteArrays = inputs.map(input => 
    Array.from(Buffer.isBuffer(input) ? input : Buffer.from(input))
  );
  
  const results = wasmModule.city_hash_64_batch(byteArrays);
  const hashes: bigint[] = [];
  
  for (let i = 0; i < results.length; i += 2) {
    const high = BigInt(results[i]) << 32n;
    const low = BigInt(results[i + 1]) & 0xffffffffn;
    hashes.push(high | low);
  }
  
  return hashes;
}

export function cityHash128Batch(inputs: (string | Buffer)[]): bigint[] {
  if (!wasmInitialized) {
    throw new Error('WASM not initialized. Call initWasm() first.');
  }
  
  const byteArrays = inputs.map(input => 
    Array.from(Buffer.isBuffer(input) ? input : Buffer.from(input))
  );
  
  const results = wasmModule.city_hash_128_batch(byteArrays);
  const hashes: bigint[] = [];
  
  for (let i = 0; i < results.length; i += 4) {
    let hash = 0n;
    hash |= BigInt(results[i]) << 96n;
    hash |= BigInt(results[i + 1]) << 64n;
    hash |= BigInt(results[i + 2]) << 32n;
    hash |= BigInt(results[i + 3]) & 0xffffffffn;
    hashes.push(hash);
  }
  
  return hashes;
}