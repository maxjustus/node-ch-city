import ch64 from "./ch64.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { Buffer } from "node:buffer";
import { CH64_TEST_VECTORS } from "./test-vectors.js";

describe("ch64", () => {
  for (const { name, input, expected } of CH64_TEST_VECTORS) {
    test(name, () => {
      const hash = ch64(input).toString();
      assert.strictEqual(
        hash,
        expected,
        `Unexpected hash for input ${typeof input === "string" ? `"${input}"` : "Buffer"}`,
      );
    });
  }

  test("treats strings and buffers with identical bytes equally", () => {
    const sample = "buffer-friendly input value";
    const fromString = ch64(sample).toString();
    const fromBuffer = ch64(Buffer.from(sample)).toString();

    assert.strictEqual(fromString, fromBuffer);
  });

  test("is deterministic across multiple invocations", () => {
    const sample = "deterministic check value";
    const first = ch64(sample).toString();
    const second = ch64(sample).toString();
    assert.strictEqual(first, second);
  });

  test("hash function performance", () => {
    const iterations = 100000;
    const testStrings = [
      "a",
      "test",
      "longer string here",
      "very long string with lots of characters to test performance",
    ];

    const start = performance.now();
    for (const str of testStrings) {
      for (let i = 0; i < iterations; i++) {
        ch64(str);
      }
    }
    const end = performance.now();

    const totalHashes = iterations * testStrings.length;
    const duration = end - start;
    const hashesPerSecond = Math.round(totalHashes / (duration / 1000));

    console.log(
      `Pure hash performance: ${duration.toFixed(2)}ms for ${totalHashes} hashes`,
    );
    console.log(
      `Throughput: ${hashesPerSecond.toLocaleString()} hashes/second`,
    );
  });
});
