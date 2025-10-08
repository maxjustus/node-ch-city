import { Buffer } from "node:buffer";

export interface HashTestVector<TInput> {
  name: string;
  input: TInput;
  expected: string;
}

export const CH128_TEST_VECTORS: HashTestVector<string | Buffer>[] = [
  { name: "hashes empty string", input: "", expected: "82332263323914296566372529678324145705" },
  { name: "hashes single character", input: "a", expected: "279725777567359144512642526446120103158" },
  { name: "hashes 'test'", input: "test", expected: "332054617384687408575453113243881764681" },
  { name: "hashes 'hello'", input: "hello", expected: "249471739643925123221567547475238368748" },
  { name: "hashes short numeric string", input: "1234567", expected: "189453767501470746278185065078559622459" },
  { name: "hashes eight character numeric string", input: "12345678", expected: "39167272993970107046043868863349946904" },
  { name: "hashes 16 character alphabet string", input: "abcdefghijklmnop", expected: "256199227949637661089365140023585404232" },
  { name: "hashes pangram", input: "The quick brown fox jumps over the lazy dog", expected: "139652706132883619042603969753838334369" },
  { name: "hashes lorem ipsum sentence", input: "Lorem ipsum dolor sit amet, consectetur adipiscing elit", expected: "29543477766319503902895589223251834038" },
  { name: "hashes 200 character string", input: "a".repeat(200), expected: "97733662467679328801633616465578160944" },
  { name: "hashes repeated alphabet string", input: "abcdefghijklmnopqrstuvwxyz".repeat(20), expected: "238878446382697786667930375803632572915" },
  { name: "hashes 127 character string", input: "x".repeat(127), expected: "181225354502838368913096206524110759403" },
  { name: "hashes 128 character string", input: "x".repeat(128), expected: "310600923176488206345237857945989357685" },
  { name: "hashes 129 character string", input: "x".repeat(129), expected: "336236700993842524667691688010938755190" },
  { name: "hashes emoji string", input: "🚀🌟✨", expected: "267862267111814630428870909934882229412" },
  { name: "hashes symbol string", input: "!@#$%^&*()_+-=[]{}|;:,.<>?", expected: "84520728965214241275233893527000969084" },
  { name: "hashes chinese characters", input: "你好世界", expected: "98242919286343598589294027861685036157" },
  { name: "hashes binary buffer", input: Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 255, 254, 253]), expected: "328807592400219556044496313806845551877" },
];

export const CH64_TEST_VECTORS: HashTestVector<string | Buffer>[] = [
  { name: "hashes empty string", input: "", expected: "11160318154034397263" },
  { name: "hashes single character", input: "a", expected: "2603192927274642682" },
  { name: "hashes two character string", input: "ab", expected: "1725057946192985918" },
  { name: "hashes three character string", input: "abc", expected: "4220206313085259313" },
  { name: "hashes 'test'", input: "test", expected: "17703940110308125106" },
  { name: "hashes 'hello'", input: "hello", expected: "2578220239953316063" },
  { name: "hashes pangram", input: "The quick brown fox jumps over the lazy dog", expected: "16697807905646383735" },
  { name: "hashes lorem ipsum sentence", input: "Lorem ipsum dolor sit amet, consectetur adipiscing elit", expected: "6177164844586389926" },
  { name: "hashes unicode string", input: "🎉 Unicode test 测试 тест", expected: "17706793892596166527" },
  { name: "hashes numeric string", input: "0123456789", expected: "12631666426400459317" },
  { name: "hashes repeated numeric string", input: "0123456789".repeat(10), expected: "9488119657355999865" },
  { name: "hashes random string asdf3", input: "asdf3", expected: "14016960382098508583" },
  { name: "hashes random string 4994593", input: "4994593", expected: "4598645670525206072" },
  { name: "hashes binary buffer", input: Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 255, 254, 253]), expected: "4383909138145085858" },
];
