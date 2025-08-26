use wasm_bindgen::prelude::*;
use cityhash_rs::cityhash_102_128;
use ch_cityhash102::cityhash64;

// For error handling in WASM
#[wasm_bindgen]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

// CityHash64 - using the ClickHouse-specific implementation
#[wasm_bindgen]
pub fn city_hash_64(input: &[u8]) -> Vec<u32> {
    let hash = cityhash64(input);
    vec![
        (hash >> 32) as u32,  // bits 32-63
        hash as u32,           // bits 0-31
    ]
}

// Alternative: Return CityHash64 as BigInt-compatible string
#[wasm_bindgen]
pub fn city_hash_64_string(input: &[u8]) -> String {
    cityhash64(input).to_string()
}

// CityHash128 - returns as four u32s (128 bits total)
#[wasm_bindgen]
pub fn city_hash_128(input: &[u8]) -> Vec<u32> {
    let hash = cityhash_102_128(input);
    vec![
        (hash >> 96) as u32,  // bits 96-127
        (hash >> 64) as u32,  // bits 64-95
        (hash >> 32) as u32,  // bits 32-63
        hash as u32,          // bits 0-31
    ]
}

// Alternative: Return as BigInt-compatible strings
#[wasm_bindgen]
pub fn city_hash_128_string(input: &[u8]) -> String {
    cityhash_102_128(input).to_string()
}

// For batch processing, use js_sys::Array instead of Vec<Vec<u8>>
#[wasm_bindgen]
pub fn city_hash_128_batch_size(input: &[u8], chunk_size: usize) -> Vec<u32> {
    let mut results = Vec::new();
    
    for chunk in input.chunks(chunk_size) {
        let hash = cityhash_102_128(chunk);
        results.push((hash >> 96) as u32);
        results.push((hash >> 64) as u32);
        results.push((hash >> 32) as u32);
        results.push(hash as u32);
    }
    
    results
}

// Simple performance test function
#[wasm_bindgen]
pub fn city_hash_128_benchmark(input: &[u8], iterations: u32) -> f64 {
    let start = instant::now();
    
    for _ in 0..iterations {
        let _ = cityhash_102_128(input);
    }
    
    let duration = instant::now() - start;
    duration * 1000.0 // Return milliseconds
}