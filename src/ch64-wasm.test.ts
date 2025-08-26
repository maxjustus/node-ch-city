import { default as ch64Hybrid, forceImplementation } from "./ch64-hybrid.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { execSync } from "node:child_process";

describe("ch64 WASM vs ClickHouse", () => {
  const getClickHouseHash = async (input: string): Promise<string> => {
    try {
      // Escape single quotes for SQL
      const escaped = input.replace(/'/g, "''");
      const sql = `SELECT cityHash64('${escaped}') as hash`;
      const result = execSync("clickhouse local --output-format JSONEachRow", {
        input: sql,
        encoding: "utf8",
        timeout: 30000,
      });
      const json = JSON.parse(result.trim());
      return json.hash;
    } catch (error) {
      throw new Error(`ClickHouse query failed: ${(error as Error).message}`);
    }
  };

  const getClickHouseHashes = async (keys: string[]): Promise<Record<string, string>> => {
    const columns = keys
      .map((key, i) => {
        const escaped = key.replace(/'/g, "''");
        return `cityHash64('${escaped}') as key_${i}`;
      })
      .join(", ");
    const queryStr = `SELECT ${columns}`;
    
    const result = execSync("clickhouse local --output-format JSONEachRow", {
      input: queryStr,
      encoding: "utf8",
      timeout: 30000,
    });
    
    return JSON.parse(result.trim());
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

      test("known test vectors", async () => {
        const testCases = [
          { input: 'asdf3', expected: '14016960382098508583' },
          { input: '4994593', expected: '4598645670525206072' },
          { input: '', expected: '11160318154034397263' },
          { input: 'a', expected: '2603192927274642682' },
          { input: 'ab', expected: '1725057946192985918' },
          { input: 'abc', expected: '4220206313085259313' },
        ];

        for (const { input, expected } of testCases) {
          const jsHash = ch64Hybrid(input).toString();
          assert.strictEqual(
            jsHash,
            expected,
            `Hash mismatch for "${input}" using ${implName}: got ${jsHash}, expected ${expected}`
          );
        }
      });

      test("batch test against ClickHouse", async () => {
        const testValues = [
          "",
          "test",
          "hello world",
          "The quick brown fox jumps over the lazy dog",
          "0123456789".repeat(10),
          "🎉 Unicode test 测试 тест",
        ];

        const clickhouseHashes = await getClickHouseHashes(testValues);

        for (const [i, input] of testValues.entries()) {
          const jsHash = ch64Hybrid(input).toString();
          const chHash = clickhouseHashes[`key_${i}`];
          
          assert.strictEqual(
            jsHash,
            chHash,
            `Hash mismatch for "${input}" using ${implName}: got ${jsHash}, expected ${chHash}`
          );
        }
      });

      test("random strings", async () => {
        const randomStrings: string[] = [];
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        
        for (let i = 0; i < 10; i++) {
          let str = "";
          const len = Math.floor(Math.random() * 50) + 1;
          for (let j = 0; j < len; j++) {
            str += chars[Math.floor(Math.random() * chars.length)];
          }
          randomStrings.push(str);
        }

        const clickhouseHashes = await getClickHouseHashes(randomStrings);

        for (const [i, input] of randomStrings.entries()) {
          const jsHash = ch64Hybrid(input).toString();
          const chHash = clickhouseHashes[`key_${i}`];
          
          assert.strictEqual(
            jsHash,
            chHash,
            `Hash mismatch for random string using ${implName}`
          );
        }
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