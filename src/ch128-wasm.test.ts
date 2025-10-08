import { default as ch128Hybrid, forceImplementation } from "./ch128-hybrid.js";
import ch128TypeScript from "./ch128.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { Buffer } from "node:buffer";
import { CH128_TEST_VECTORS } from "./test-vectors.js";

describe("ch128 hybrid implementation", () => {
  const testImplementation = (implName: "wasm" | "typescript") => {
    describe(`${implName} mode`, () => {
      test.beforeEach(() => {
        try {
          forceImplementation(implName);
        } catch (error) {
          if (implName === "wasm") {
            console.warn("WASM not available, skipping WASM-specific tests");
            test.skip();
          } else {
            throw error;
          }
        }
      });

      test("matches reference vectors", () => {
        for (const { input, expected } of CH128_TEST_VECTORS) {
          const result = ch128Hybrid(input).toString();
          assert.strictEqual(
            result,
            expected,
            `Unexpected hash for input ${typeof input === "string" ? `"${input}"` : "Buffer"} using ${implName}`,
          );
        }
      });

      test("handles buffer input consistently", () => {
        const buffer = Buffer.from([1, 3, 5, 7, 9, 11, 13, 15]);
        const hash = ch128Hybrid(buffer).toString();
        const baseline = ch128TypeScript(buffer).toString();
        assert.strictEqual(hash, baseline);
      });

      if (implName === "wasm") {
        test("matches TypeScript implementation for random samples", () => {
          const randomSamples: string[] = [];
          const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

          for (let i = 0; i < 20; i++) {
            let sample = "";
            const length = Math.floor(Math.random() * 100) + 1;
            for (let j = 0; j < length; j++) {
              sample += chars[Math.floor(Math.random() * chars.length)];
            }
            randomSamples.push(sample);
          }

          for (const sample of randomSamples) {
            const wasmHash = ch128Hybrid(sample).toString();
            const tsHash = ch128TypeScript(sample).toString();
            assert.strictEqual(wasmHash, tsHash, `Mismatch for random sample "${sample}"`);
          }
        });
      }
    });
  };

  testImplementation("typescript");
  testImplementation("wasm");

  test.after(() => {
    forceImplementation("auto");
  });
});
