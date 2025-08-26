import { default as ch128Hybrid, forceImplementation } from "./ch128-hybrid.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("ch128 WASM vs Rust CLI", () => {
  const getRustHash = (input: string | Buffer): string => {
    const rustBinary = path.join(__dirname, "..", "rust-ch128_v1_0_2-cli", "target", "release", "ch128-cli");
    const inputBuffer = Buffer.isBuffer(input) ? input : Buffer.from(input);
    const result = execSync(rustBinary, {
      input: inputBuffer,
      encoding: "utf8",
      timeout: 5000,
    });
    return result.trim();
  };

  const testImplementation = (implName: 'wasm' | 'typescript') => {
    describe(`${implName} implementation`, () => {
      // Force the implementation
      test.beforeEach(() => {
        try {
          forceImplementation(implName);
        } catch (e) {
          // WASM might not be available
          if (implName === 'wasm') {
            console.log('WASM not available, skipping WASM tests');
            test.skip();
          }
        }
      });

      const expectEqualHashes = (input: string, expectedHash?: string) => {
        const jsHash = ch128Hybrid(input).toString();
        const rustHash = expectedHash || getRustHash(input);

        assert.deepStrictEqual(
          {
            input,
            implementation: implName,
            hash: jsHash,
          },
          {
            input,
            implementation: implName,
            hash: rustHash,
          },
          `Hash mismatch for input: "${input}" using ${implName}`
        );
      };

      test("empty string", () => {
        expectEqualHashes("");
      });

      test("single character", () => {
        expectEqualHashes("a");
      });

      test("short strings (< 8 bytes)", () => {
        expectEqualHashes("test");
        expectEqualHashes("hello");
        expectEqualHashes("1234567");
      });

      test("medium strings (8-16 bytes)", () => {
        expectEqualHashes("12345678");
        expectEqualHashes("1234567890123456");
      });

      test("longer strings (> 16 bytes)", () => {
        expectEqualHashes("The quick brown fox jumps over the lazy dog");
        expectEqualHashes("abcdefghijklmnopqrstuvwxyz");
      });

      test("very long strings (> 128 bytes)", () => {
        expectEqualHashes("x".repeat(200));
        expectEqualHashes("Lorem ipsum ".repeat(50));
      });

      test("binary data", () => {
        const binaryInput = Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 255, 254, 253]);
        const jsHash = ch128Hybrid(binaryInput).toString();
        const rustHash = getRustHash(binaryInput);
        assert.strictEqual(jsHash, rustHash);
      });
    });
  };

  // Test both implementations
  testImplementation('typescript');
  testImplementation('wasm');

  // Reset to auto mode after tests
  test.after(() => {
    forceImplementation('auto');
  });
});