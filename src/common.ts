// CityHash constants - primes between 2^63 and 2^64
export const k0 = 0xc3a5c85c97cb3127n;
export const k1 = 0xb492b66fbe98f273n;
export const k2 = 0x9ae16a3b2f90404fn;
export const k3 = 0xc949d7c7509e6557n;

// Mask to ensure values stay within 64-bit range
export const mod64 = (n: bigint): bigint => n & 0xffffffffffffffffn;

// Rotate right operation for 64-bit values
export function rot64(val: bigint, shift: bigint): bigint {
  shift = shift & 63n;
  
  if (shift === 0n) return val;
  
  // Rotate right
  const right = val >> shift;
  const left = mod64(val << (64n - shift));
  
  return mod64(right | left);
}

// Shift and mix operation
export function shiftMix(val: bigint): bigint {
  val = mod64(val);
  return mod64(val ^ (val >> 47n));
}

// Hash 128 bits to 64 bits (also known as hash16 in some implementations)
export function hash16(low: bigint, high: bigint): bigint {
  const mul = 0x9ddfea08eb382d69n;
  let a = mod64((low ^ high) * mul);
  a = mod64(a ^ (a >> 47n));
  let b = mod64((high ^ a) * mul);
  b = mod64(b ^ (b >> 47n));
  b = mod64(b * mul);
  
  return b;
}

// Alias for compatibility
export const hash128to64 = hash16;

export interface WeakHashResult {
  Low: bigint;
  High: bigint;
}

// WeakHash32 with seeds
export function weakHash32Seeds(w: bigint, x: bigint, y: bigint, z: bigint, a: bigint, b: bigint): WeakHashResult {
  a = mod64(a + w);
  b = rot64(mod64(b + a + z), 21n);
  const c = a;
  a = mod64(a + x + y);
  b = mod64(b + rot64(a, 44n));
  
  return { Low: mod64(a + z), High: mod64(b + c) };
}

// Fetch 32-bit value from buffer
export const fetch32 = (buf: Buffer, offset: number): bigint => BigInt(buf.readUInt32LE(offset));

// Fetch 64-bit value from buffer
export const fetch64 = (buf: Buffer, offset: number): bigint => buf.readBigUInt64LE(offset);

// WeakHash32 with seeds using buffer
export const weakHash32SeedsByte = (buf: Buffer, offset: number, a: bigint, b: bigint): WeakHashResult =>
  weakHash32Seeds(
    fetch64(buf, offset),
    fetch64(buf, offset + 8),
    fetch64(buf, offset + 16),
    fetch64(buf, offset + 24),
    a,
    b,
  );