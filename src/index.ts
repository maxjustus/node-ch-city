export { default as cityHash64 } from './ch64.js';

// Use hybrid implementation by default (WASM when available, TypeScript fallback)
export { default as cityHash128 } from './ch128-hybrid.js';

// Also export pure TypeScript implementations explicitly
export { default as cityHash128TypeScript } from './ch128.js';
export { default as cityHash64TypeScript } from './ch64.js';

// Export implementation utilities
export { getImplementation, forceImplementation, CH128Wasm } from './ch128-hybrid.js';

// Re-export common utilities if needed
export * from './common.js';