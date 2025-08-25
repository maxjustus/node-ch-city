use std::env;
use std::io::{self, Read};
use cityhash_rs::cityhash_102_128;

fn main() {
    let args: Vec<String> = env::args().collect();
    
    let input = if args.len() > 1 {
        // Use command line argument
        args[1].as_bytes().to_vec()
    } else {
        // Read from stdin
        let mut buffer = Vec::new();
        io::stdin().read_to_end(&mut buffer)
            .expect("Failed to read from stdin");
        buffer
    };
    
    let hash = cityhash_102_128(&input);
    println!("{}", hash);
}