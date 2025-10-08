// Example usage of the hybrid CityHash exports.
// Run `npm run build` first so `dist/` is populated, then execute:
//   node examples/example.js

import { cityHash64, cityHash128 } from "../dist/index.js";

const inputs = [
  "",
  "hello",
  "The quick brown fox jumps over the lazy dog",
  "🎉 Unicode test 测试 тест",
];

for (const value of inputs) {
  const hash64 = cityHash64(value).toString();
  const hash128 = cityHash128(value).toString();

  console.log(`input: ${JSON.stringify(value)}`);
  console.log(`  cityHash64 -> ${hash64}`);
  console.log(`  cityHash128 -> ${hash128}`);
  console.log();
}
