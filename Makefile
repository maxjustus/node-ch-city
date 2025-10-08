.PHONY: build build-wasm build-all test dev clean

build:
	npm run build

build-wasm:
	npm run build:wasm

build-all:
	npm run build:all

test:
	npm test

dev:
	npm run dev

clean:
	npm run clean
