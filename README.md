# node-ch-city

Fast TypeScript/WASM implementation of ClickHouse's CityHash functions.

## Features

- **CityHash64** and **CityHash128 v1.0.2** 
- Automatic WASM acceleration (4-27x faster for larger inputs)
- TypeScript with full type definitions
- Tested against ClickHouse and cityhash-rs v1.0.1 (Rust implementation)
- Zero runtime dependencies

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

```bash
npm test
```

Tests validate against:
- ClickHouse's cityHash64 implementation  
- cityhash-rs v1.0.1 crate (CityHash128 v1.0.2, matching ClickHouse)

## Performance

The library automatically uses WASM when available for better performance:
- **Small strings**: Pure TypeScript (avoids WASM overhead)
- **Large strings**: WASM (4-27x faster)

## Development

```bash
npm install
npm test
```

To build WASM acceleration (optional):
```bash
cd wasm-cityhash && ./build.sh
```

## Requirements

- Node.js >= 18.0.0

## License

MIT