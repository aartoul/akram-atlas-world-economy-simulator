# Browser engine

The app ships with a compiled WebAssembly module. [live.cpp](live.cpp) provides the interface to that module and [output.hpp](output.hpp) accumulates real GDP within each economic history. [The browser worker](../src/mixer.js) passes the selected scenario and interventions into the engine, advances the sample and reads annual and quarterly aggregates.

Running the simulation or rebuilding the HTML only requires the checked-in binary. Recompiling the engine separately requires the original fitted SanDisk valuation model and its headers, which are outside this repository. If you have those sources, point `MODEL_DIR` at the directory containing `valuation.cpp` and set `WASI_SDK_PATH` to an extracted WASI SDK 35 installation. Run `sh engine/compile.sh` followed by `python3 build.py` from the repository root.

Changing the engine does not regenerate the saved runs. A changed calibration needs a corresponding set of scenario data, including the small custom-run baseline.
