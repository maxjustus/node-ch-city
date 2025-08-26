#!/bin/bash
set -e

# Install wasm-pack if not already installed
if ! command -v wasm-pack &> /dev/null; then
    echo "Installing wasm-pack..."
    curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh
fi

# Build the WASM module
echo "Building WASM module..."
wasm-pack build --target nodejs --out-dir pkg --release

# Post-process to reduce size
if command -v wasm-opt &> /dev/null; then
    echo "Optimizing WASM binary..."
    wasm-opt -Oz pkg/*_bg.wasm -o pkg/*_bg.wasm
fi

echo "Build complete! Output in pkg/"
ls -lh pkg/*.wasm