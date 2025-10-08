import { default as ch64Hybrid, forceImplementation } from "./ch64-hybrid.js";
import ch64TypeScript from "./ch64.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { Buffer } from "node:buffer";
import { CH64_TEST_VECTORS } from "./test-vectors.js";

describe("ch64 hybrid implementation", () => {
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
        for (const { input, expected } of CH64_TEST_VECTORS) {
          const result = ch64Hybrid(input).toString();
          assert.strictEqual(
            result,
            expected,
            `Unexpected hash for input ${typeof input === "string" ? `"${input}"` : "Buffer"} using ${implName}`,
          );
        }
      });

      test("handles buffer input consistently", () => {
        const buffer = Buffer.from([2, 4, 6, 8, 10, 12]);
        const hybrid = ch64Hybrid(buffer).toString();
        const baseline = ch64TypeScript(buffer).toString();
        assert.strictEqual(hybrid, baseline);
      });

      if (implName === "wasm") {
        test("matches TypeScript implementation for random samples", () => {
          const randomSamples: string[] = [];
          const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

          for (let i = 0; i < 20; i++) {
            let sample = "";
            const length = Math.floor(Math.random() * 80) + 1;
            for (let j = 0; j < length; j++) {
              sample += chars[Math.floor(Math.random() * chars.length)];
            }
            randomSamples.push(sample);
          }

          for (const sample of randomSamples) {
            const wasmHash = ch64Hybrid(sample).toString();
            const tsHash = ch64TypeScript(sample).toString();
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
