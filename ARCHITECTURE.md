# Architecture Decisions

## Hybrid WASM/TypeScript Implementation

This package provides both WASM and pure TypeScript implementations with automatic selection based on:

1. **Availability**: WASM module must be built and loadable
2. **Performance characteristics**: 
   - Small inputs (<100 bytes): TypeScript is often faster (no WASM overhead)
   - Large inputs (>1KB): WASM is 4-27x faster

## Why Not WASM-Only?

- **Compatibility**: Works in all Node.js environments, even those without WASM support
- **Zero build dependencies**: Pure TypeScript fallback requires no toolchain
- **Optimal performance**: Avoids WASM overhead for small inputs where JS is faster
- **Progressive enhancement**: Automatically uses WASM when beneficial

## Implementation Details

The hybrid modules (`ch64-hybrid.ts`, `ch128-hybrid.ts`) handle:
- Lazy loading of WASM module
- Automatic fallback on load failure  
- Clean API with no user configuration needed

This follows the "main bundle with inline WASM" pattern recommended for npm packages, providing the best developer experience while maintaining performance.