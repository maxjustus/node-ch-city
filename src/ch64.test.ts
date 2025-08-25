import ch64 from "./ch64.js";
import { test, describe } from "node:test";
import assert from "node:assert";
import { execSync } from "node:child_process";

const query = async (sql: string): Promise<Record<string, string>[]> => {
  try {
    const result = execSync("clickhouse local --output-format JSONEachRow", {
      input: sql,
      encoding: "utf8",
      timeout: 30000,
    });

    const lines = result
      .trim()
      .split("\n")
      .filter((line) => line.trim());
    return lines.map((line) => JSON.parse(line));
  } catch (error) {
    throw new Error(`ClickHouse query failed: ${(error as Error).message}`);
  }
};

describe("ch64", () => {
  const getClickHouseHashes = async (keys: string[]): Promise<Record<string, string>> => {
    const columns = keys
      .map((key, i) => `cityHash64('${key}') as key_${i}`)
      .join(", ");
    const queryStr = `SELECT ${columns}`;

    const result = await query(queryStr);
    return result[0];
  };

  const expectEqualHashes = (clickhouseHashLookup: Record<string, string>, testValues: string[]): void => {
    for (const [i, key] of testValues.entries()) {
      const chHash = clickhouseHashLookup[`key_${i}`];
      const jsHash = ch64(key).toString();

      assert.deepStrictEqual(
        {
          key,
          hash: chHash,
        },
        {
          key,
          hash: jsHash,
        },
      );
    }
  };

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

  test("produces correct hash values for randomize test strings", async () => {
    for (let i = 0; i < 10; i++) {
      const randomTestStrings = Array.from({ length: 1000 }, () =>
        generateRandomStringOfLength(i + 1),
      );
      const res = await getClickHouseHashes(randomTestStrings);

      expectEqualHashes(res, randomTestStrings);
    }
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