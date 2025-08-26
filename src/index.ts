// Use hybrid implementations by default (WASM when available, TypeScript fallback)
export { default as cityHash64 } from './ch64-hybrid.js';
export { default as cityHash128 } from './ch128-hybrid.js';

// Also export pure TypeScript implementations explicitly
export { default as cityHash128TypeScript } from './ch128.js';
export { default as cityHash64TypeScript } from './ch64.js';

// Export implementation utilities for CH128
export { getImplementation as getImplementation128, forceImplementation as forceImplementation128, CH128Wasm } from './ch128-hybrid.js';

// Export implementation utilities for CH64
export { getCurrentImplementation as getImplementation64, forceImplementation as forceImplementation64 } from './ch64-hybrid.js';

// Re-export common utilities if needed
export * from './common.js';