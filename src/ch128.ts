// CityHash 128-bit v1.0.2 implementation for ClickHouse compatibility
// Based on the Rust implementation translated from ClickHouse

import {
  k0, k1, k2, k3,
  mod64, rot64, shiftMix,
  hash16, weakHash32Seeds,
  fetch32, fetch64,
  type WeakHashResult
} from './common.js';

// Special hash function for 0-16 byte inputs (different from ch64's ch0to16)
function hash103_0to16(s: Buffer, length: number): bigint {
  if (length > 8) {
    const a = fetch64(s, 0);
    const b = fetch64(s, length - 8);
    // First add length to b, then rotate the result
    const rotated = rot64(mod64(b + BigInt(length)), BigInt(length));
    // hash16 result XORed with b
    return mod64(hash16(a, rotated) ^ b);
  }
  if (length >= 4) {
    const a = fetch32(s, 0);
    return hash16(
      mod64(BigInt(length) + (a << 3n)),
      fetch32(s, length - 4)
    );
  }
  if (length > 0) {
    const a = BigInt(s[0]);
    const b = BigInt(s[length >> 1]);
    const c = BigInt(s[length - 1]);
    const y = mod64(a + (b << 8n));
    const z = mod64(BigInt(length) + (c << 2n));
    return mod64(shiftMix(mod64(y * k2) ^ mod64(z * k3)) * k2);
  }
  return k2;
}

// MurmurHash-style mixing for < 128 byte inputs
function cityMurmur(input: Buffer, seed: [bigint, bigint]): bigint {
  let [a, b] = seed;
  let c: bigint;
  let d: bigint;
  
  if (input.length <= 16) {
    a = mod64(shiftMix(mod64(a * k1)) * k1);
    c = mod64(mod64(b * k1) + hash103_0to16(input, input.length));
    d = shiftMix(mod64(a + (input.length >= 8 ? fetch64(input, 0) : c)));
  } else {
    c = hash16(mod64(fetch64(input, input.length - 8) + k1), a);
    d = hash16(
      mod64(b + BigInt(input.length)),
      mod64(c + fetch64(input, input.length - 16))
    );
    a = mod64(a + d);
    
    let offset = 0;
    while (true) {
      a = mod64(a ^ mod64(shiftMix(mod64(fetch64(input, offset) * k1)) * k1));
      a = mod64(a * k1);
      b = mod64(b ^ a);
      c = mod64(c ^ mod64(shiftMix(mod64(fetch64(input, offset + 8) * k1)) * k1));
      c = mod64(c * k1);
      d = mod64(d ^ c);
      offset += 16;
      if (input.length - offset <= 16) {
        break;
      }
    }
  }
  
  a = hash16(a, c);
  b = hash16(d, b);
  d = hash16(b, a);
  a = mod64(a ^ b);
  
  // Return 128-bit result as a single bigint
  // Combine a (high 64 bits) and d (low 64 bits) in big-endian format
  return (a << 64n) | d;
}

// Main 128-bit hash with seed support
function cityhash102_128WithSeed(input: Buffer, seed: [bigint, bigint]): bigint {
  if (input.length < 128) {
    return cityMurmur(input, seed);
  }
  
  let x = seed[0];
  let y = seed[1];
  let z = mod64(BigInt(input.length) * k1);
  
  let v: WeakHashResult = { Low: 0n, High: 0n };
  v.Low = mod64(mod64(rot64(mod64(y ^ k1), 49n) * k1) + fetch64(input, 0));
  v.High = mod64(mod64(rot64(v.Low, 42n) * k1) + fetch64(input, 8));
  
  let w: WeakHashResult = { Low: 0n, High: 0n };
  w.Low = mod64(mod64(rot64(mod64(y + z), 35n) * k1) + x);
  w.High = mod64(rot64(mod64(x + fetch64(input, 88)), 53n) * k1);
  
  const originalInput = input;
  let offset = 0;
  
  while (true) {
    // First iteration of the unrolled loop
    x = mod64(rot64(mod64(x + y + v.Low + fetch64(input, offset + 16)), 37n) * k1);
    y = mod64(rot64(mod64(y + v.High + fetch64(input, offset + 48)), 42n) * k1);
    x = mod64(x ^ w.High);
    y = mod64(y ^ v.Low);
    z = rot64(mod64(z ^ w.Low), 33n);
    v = weakHash32Seeds(
      fetch64(input, offset),
      fetch64(input, offset + 8),
      fetch64(input, offset + 16),
      fetch64(input, offset + 24),
      mod64(v.High * k1),
      mod64(x + w.Low)
    );
    w = weakHash32Seeds(
      fetch64(input, offset + 32),
      fetch64(input, offset + 40),
      fetch64(input, offset + 48),
      fetch64(input, offset + 56),
      mod64(z + w.High),
      y
    );
    [z, x] = [x, z]; // swap
    offset += 64;
    
    // Second iteration of the unrolled loop
    x = mod64(rot64(mod64(x + y + v.Low + fetch64(input, offset + 16)), 37n) * k1);
    y = mod64(rot64(mod64(y + v.High + fetch64(input, offset + 48)), 42n) * k1);
    x = mod64(x ^ w.High);
    y = mod64(y ^ v.Low);
    z = rot64(mod64(z ^ w.Low), 33n);
    v = weakHash32Seeds(
      fetch64(input, offset),
      fetch64(input, offset + 8),
      fetch64(input, offset + 16),
      fetch64(input, offset + 24),
      mod64(v.High * k1),
      mod64(x + w.Low)
    );
    w = weakHash32Seeds(
      fetch64(input, offset + 32),
      fetch64(input, offset + 40),
      fetch64(input, offset + 48),
      fetch64(input, offset + 56),
      mod64(z + w.High),
      y
    );
    [z, x] = [x, z]; // swap
    offset += 64;
    
    if (input.length - offset < 128) {
      break;
    }
  }
  
  y = mod64(y + mod64(mod64(rot64(w.Low, 37n) * k0) + z));
  x = mod64(x + mod64(rot64(mod64(v.Low + z), 49n) * k0));
  
  // Process tail
  let tailDone = 0;
  while (tailDone < input.length - offset) {
    tailDone += 32;
    y = mod64(mod64(rot64(mod64(y - x), 42n) * k0) + v.High);
    w.Low = mod64(w.Low + fetch64(originalInput, originalInput.length - tailDone + 16));
    x = mod64(mod64(rot64(x, 49n) * k0) + w.Low);
    w.Low = mod64(w.Low + v.Low);
    v = weakHash32Seeds(
      fetch64(originalInput, originalInput.length - tailDone),
      fetch64(originalInput, originalInput.length - tailDone + 8),
      fetch64(originalInput, originalInput.length - tailDone + 16),
      fetch64(originalInput, originalInput.length - tailDone + 24),
      v.Low,
      v.High
    );
  }
  
  x = hash16(x, v.Low);
  y = hash16(y, w.Low);
  const part1 = mod64(hash16(mod64(x + v.High), w.High) + y);
  const part2 = hash16(mod64(x + w.High), mod64(y + v.High));
  
  // Return 128-bit result as a single bigint
  // Combine part1 (high 64 bits) and part2 (low 64 bits) in big-endian format
  return (part1 << 64n) | part2;
}

// Entry point that generates seeds based on input length
export default function CH128(input: string | Buffer): bigint {
  let buf: Buffer;
  
  if (!Buffer.isBuffer(input)) {
    buf = Buffer.from(input);
  } else {
    buf = input;
  }
  
  if (buf.length >= 16) {
    const seedPart1 = mod64(fetch64(buf, 0) ^ k3);
    const seedPart2 = fetch64(buf, 8);
    return cityhash102_128WithSeed(buf.subarray(16), [seedPart1, seedPart2]);
  } else if (buf.length >= 8) {
    const seedPart1 = mod64(fetch64(buf, 0) ^ mod64(BigInt(buf.length) * k0));
    const seedPart2 = mod64(fetch64(buf, buf.length - 8) ^ k1);
    return cityhash102_128WithSeed(Buffer.alloc(0), [seedPart1, seedPart2]);
  } else {
    return cityhash102_128WithSeed(buf, [k0, k1]);
  }
}