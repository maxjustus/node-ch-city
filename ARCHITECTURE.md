# Architecture Decisions

## Hybrid WASM/TypeScript Implementation

This package provides both WASM and pure TypeScript implementations with automatic selection:

1. **Primary**: Use WASM when available (faster for almost all inputs)
2. **Fallback**: TypeScript implementation when WASM unavailable
3. **Performance**: WASM is 2-23x faster for typical inputs

## Why Not WASM-Only?

- **Compatibility**: Works in all Node.js environments, even those without WASM support
- **Zero build dependencies**: Pure TypeScript fallback requires no toolchain
- **Progressive enhancement**: Automatically uses WASM when available

## Implementation Details

The hybrid modules (`ch64-hybrid.ts`, `ch128-hybrid.ts`) handle:
- Lazy loading of WASM module
- Automatic fallback on load failure  
- Clean API with no user configuration needed

This follows the "main bundle with inline WASM" pattern recommended for npm packages, providing the best developer experience while maintaining performance.