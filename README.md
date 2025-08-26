# node-ch-city

Fast TypeScript implementation of ClickHouse's CityHash functions (64-bit and 128-bit v1.0.2).

## Features

- **CityHash64**: ClickHouse-compatible 64-bit hash function
- **CityHash128 v1.0.2**: ClickHouse-compatible 128-bit hash function
- Written in TypeScript with full type definitions
- Thoroughly tested against reference implementations
- High performance: ~2.5M hashes/sec (64-bit), ~700K hashes/sec (128-bit)
- Zero dependencies in production

## Installation

```bash
npm install node-ch-city
```

## Usage

### ES Modules

```typescript
import { cityHash64, cityHash128 } from 'node-ch-city';

// 64-bit hash (returns bigint)
const hash64 = cityHash64('Hello, world!');
console.log(hash64.toString()); // "2359737134220119454"

// 128-bit hash (returns bigint)
const hash128 = cityHash128('Hello, world!');
console.log(hash128.toString()); // "260690189593135838471880737909418743835"

// Works with buffers too
const buffer = Buffer.from('Hello, world!');
const hashFromBuffer = cityHash64(buffer);
```

### CommonJS

```javascript
const { cityHash64, cityHash128 } = require('node-ch-city');

const hash = cityHash64('Hello, world!');
console.log(hash.toString());
```

## API

### `cityHash64(input: string | Buffer): bigint`

Computes the 64-bit CityHash of the input string or buffer. Returns a bigint.

### `cityHash128(input: string | Buffer): bigint`

Computes the 128-bit CityHash v1.0.2 of the input string or buffer. Returns a bigint representing the full 128-bit value.

## Testing

The implementation is extensively tested:

- Unit tests for various input sizes and edge cases
- Fuzz testing with thousands of random strings
- Validation against ClickHouse's implementation (cityHash64)
- Validation against cityhash-rs v1.0.1 reference (cityHash128)

```bash
npm test
```

## Performance

Benchmarked on Apple M4:

- **CityHash64**: ~2.5 million hashes per second
- **CityHash128**: ~700,000 hashes per second

### WASM Version (Optional)

For potentially better performance, you can compile the Rust implementation to WebAssembly:

```bash
# Prerequisites: Rust and wasm-pack
cd wasm-cityhash
./build.sh

# The WASM module will be in wasm-cityhash/pkg/
```

Expected performance improvements with WASM:
- **Small strings (< 100 bytes)**: TypeScript is often faster (no WASM overhead)
- **Large strings (> 1KB)**: WASM can be 2-5x faster
- **Batch processing**: WASM significantly faster due to reduced JS/WASM boundary crossings

To use WASM version:
```typescript
import { initWasm, cityHash64Wasm, cityHash128Wasm } from 'node-ch-city/wasm-wrapper';

await initWasm();
const hash = cityHash64Wasm('Hello, world!');
```

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run tests
npm test

# Watch mode for development
npm run dev
```

## Compatibility

- Node.js >= 18.0.0 (for native BigInt and built-in test runner)
- Full ESM and CommonJS support
- TypeScript type definitions included

## License

MIT

## Implementation Notes

- Uses native BigInt for accurate 64-bit and 128-bit arithmetic
- Matches ClickHouse's specific CityHash implementation
- CityHash128 implements v1.0.2 as used by ClickHouse
- All operations use unsigned 64-bit arithmetic with proper overflow handling