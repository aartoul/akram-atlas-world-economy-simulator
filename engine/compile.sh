#!/bin/sh
# Optional rebuild for owners of the original fitted C++ model.
set -eu
cd "$(dirname "$0")/.."
: "${WASI_SDK_PATH:?Set WASI_SDK_PATH to the extracted WASI SDK 35 directory}"
: "${MODEL_DIR:?Set MODEL_DIR to the folder containing valuation.cpp and its fitted headers}"
test -f "$MODEL_DIR/valuation.cpp"
"$WASI_SDK_PATH/bin/clang++" -I"$MODEL_DIR" -std=c++17 -O3 \
  -fno-exceptions -fno-rtti -fno-math-errno -mexec-model=reactor \
  -Wl,-z,stack-size=4194304 -Wl,--strip-all \
  -Wl,--export=reset,--export=advance,--export=result,--export=annual,--export=sampling_error,--export=series,--export=output_index \
  engine/live.cpp -o assets/live.wasm
