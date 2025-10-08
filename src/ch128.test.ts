import ch128 from "./ch128.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { Buffer } from "node:buffer";
import { CH128_TEST_VECTORS } from "./test-vectors.js";

describe("ch128", () => {
  for (const { name, input, expected } of CH128_TEST_VECTORS) {
    test(name, () => {
      const hash = ch128(input).toString();
      assert.strictEqual(
        hash,
        expected,
        `Unexpected hash for input ${typeof input === "string" ? `"${input}"` : "Buffer"}`,
      );
    });
  }

  test("treats strings and buffers with identical bytes equally", () => {
    const sample = "buffer-friendly input value";
    const fromString = ch128(sample).toString();
    const fromBuffer = ch128(Buffer.from(sample)).toString();

    assert.strictEqual(fromString, fromBuffer);
  });

  test("is deterministic across multiple invocations", () => {
    const sample = "deterministic check value";
    const first = ch128(sample).toString();
    const second = ch128(sample).toString();
    assert.strictEqual(first, second);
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
