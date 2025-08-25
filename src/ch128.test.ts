import ch128 from "./ch128.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("ch128", () => {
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

  const expectEqualHashes = (input: string, expectedHash?: string) => {
    const jsHash = ch128(input).toString();
    const rustHash = expectedHash || getRustHash(input);

    assert.deepStrictEqual(
      {
        input,
        hash: jsHash,
      },
      {
        input,
        hash: rustHash,
      },
      `Hash mismatch for input: "${input}"`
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
    expectEqualHashes("abcdefghijklmnop");
  });

  test("longer strings (> 16 bytes)", () => {
    expectEqualHashes("The quick brown fox jumps over the lazy dog");
    expectEqualHashes("Lorem ipsum dolor sit amet, consectetur adipiscing elit");
  });

  test("very long strings (> 128 bytes)", () => {
    const longString = "a".repeat(200);
    expectEqualHashes(longString);
    
    const veryLongString = "abcdefghijklmnopqrstuvwxyz".repeat(20);
    expectEqualHashes(veryLongString);
  });

  test("edge cases around 128 byte boundary", () => {
    expectEqualHashes("x".repeat(127));
    expectEqualHashes("x".repeat(128));
    expectEqualHashes("x".repeat(129));
  });

  test("special characters and unicode", () => {
    expectEqualHashes("🚀🌟✨");
    expectEqualHashes("!@#$%^&*()_+-=[]{}|;:,.<>?");
    expectEqualHashes("你好世界");
  });

  test("known test vector", () => {
    // Test against the Rust implementation's output for "test"
    expectEqualHashes("test", "332054617384687408575453113243881764681");
  });

  const generateRandomStringOfLength = (length: number): string => {
    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const charactersLength = characters.length;

    let result = "";

    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }

    return result;
  };

  test("fuzz testing with random strings", () => {
    // Test many random strings of various lengths
    // Focus on boundary conditions but also test many lengths
    const testCases = [
      // Small strings (1-20 bytes): 100 strings each
      ...Array.from({length: 20}, (_, i) => ({length: i + 1, count: 100})),
      // Around 32-byte boundary: 50 strings each
      ...Array.from({length: 5}, (_, i) => ({length: 30 + i, count: 50})),
      // Around 64-byte boundary: 50 strings each  
      ...Array.from({length: 5}, (_, i) => ({length: 62 + i, count: 50})),
      // Around 128-byte boundary: 50 strings each
      ...Array.from({length: 5}, (_, i) => ({length: 126 + i, count: 50})),
      // Larger strings: 20 strings each
      {length: 200, count: 20},
      {length: 256, count: 20},
      {length: 512, count: 20},
      {length: 1024, count: 20}
    ];

    let totalTested = 0;
    for (const {length, count} of testCases) {
      for (let i = 0; i < count; i++) {
        const randomStr = generateRandomStringOfLength(length);
        expectEqualHashes(randomStr);
        totalTested++;
      }
    }
    
    console.log(`Fuzz tested ${totalTested} random strings against Rust reference`);
  });

  test("hash function performance", () => {
    const iterations = 10000;
    const testStrings = [
      "a",
      "test",
      "longer string here",
      "very long string with lots of characters to test performance",
      "x".repeat(200)
    ];

    const start = performance.now();
    for (const str of testStrings) {
      for (let i = 0; i < iterations; i++) {
        ch128(str);
      }
    }
    const end = performance.now();

    const totalHashes = iterations * testStrings.length;
    const duration = end - start;
    const hashesPerSecond = Math.round(totalHashes / (duration / 1000));

    console.log(
      `CH128 performance: ${duration.toFixed(2)}ms for ${totalHashes} hashes`,
    );
    console.log(
      `Throughput: ${hashesPerSecond.toLocaleString()} hashes/second`,
    );
  });
});