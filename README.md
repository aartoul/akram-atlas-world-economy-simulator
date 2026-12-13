# Akram’s Atlas · World Economy Simulator

**[Open the simulator](https://aartoul.github.io/akram-atlas-world-economy-simulator/)** · [Explore nine findings](https://aartoul.github.io/akram-atlas-world-economy-simulator/#moments) · [Download the standalone HTML](https://github.com/aartoul/akram-atlas-world-economy-simulator/raw/refs/heads/main/docs/index.html)

What would one share of SanDisk be worth if a financial crisis hit in the middle of an AI boom?

I built this interactive experiment with Astra 6.3. It follows seven economic regions over 48 quarters, from cloud investment and electricity constraints to the price of flash storage and SanDisk’s free cash flow. You can change the assumptions and run the model in your browser.

[![Akram’s Atlas showing world growth, regional indicators, cloud spending and the SanDisk valuation](docs/dashboard.png)](https://aartoul.github.io/akram-atlas-world-economy-simulator/)

## Two experiments to try

- **[Replay 2008 during an AI boom](https://aartoul.github.io/akram-atlas-world-economy-simulator/#rebound).** Switch between **World GDP** and **SanDisk revenue**. In 2038, the simulated world economy is 5.96% smaller than the base case, while SanDisk revenue is 94.9% higher.
- **[Hold AI storage orders flat](https://aartoul.github.io/akram-atlas-world-economy-simulator/#freeze).** Select **Free cash flow** and replay the timeline. SanDisk starts burning cash in 2031 even though GDP matches the base case throughout.

These results depend on the model’s assumptions. The per-share figure values a stream of cash flows as of **12 December 2026**. Moving the year changes the annual results. Selecting another scenario changes the valuation. This experiment does not provide investment advice.

## Controls

| Key | Action |
| --- | --- |
| L | Compare all 11 scenarios in 2038 |
| K | Browse the findings and inspect the math |
| M | Mix a historical shock with custom demand, power, supply and financing inputs |
| 0–6 | Switch between the main presets |
| Space, ←, → | Play, pause or step through years |
| V, F, I | Watch the 32-second introduction, enter full screen or read the method |
| Esc | Return to the globe |

On a phone, tap **Compare 2038** for the full scenario table. Rotate to landscape for the desktop controls.

## How the model works

Each saved scenario uses 62,500 economic paths with 160 weighted flash-price variations per path. That gives 10 million weighted outcomes per scenario. The custom mixer runs a smaller sample of 800 economies and 128,000 outcomes in a Web Worker. It compares your choices with a base run using the same sample. The seed is `8112026`.

The AI and grid scenarios share the base case’s 107 macroeconomic inputs. Changes in cloud investment can affect regional growth. Compression and flat AI storage act further down the supply chain, so they can affect cash flow without moving GDP. Historical replays replace the first eight quarters of shocks in 2027 and 2028. The globe uses fixed trade relationships and illustrative routes.

**World GDP** starts at 100 in 2026. The engine compounds annual real growth within each economic path, then averages the resulting levels. **GDP growth** shows the rate for one year. A recovery in growth can still leave a lasting gap in output.

## Run locally

Open [`docs/index.html`](docs/index.html) in a modern browser. The file includes the data, WebAssembly engine, globe, fonts and animations. There are no application servers, API keys or analytics. The globe uses WebGL 2 when available.

To rebuild the HTML from the checked-in assets, run `python3 build.py`. The build uses the standard library and checks the saved results. Browser tests also require Node.js 20 or newer.

```sh
npm ci
npx playwright install chromium
npm test
```

To use installed Chrome instead, set `CHROME_PATH` to the browser executable before running the tests.

## Inside the repository

- [Browser source](src/) contains the dashboard, scenario comparisons, charts, key moments and custom mixer.
- [Scenario data](data/) contains annual results, quarterly indicators and the weighted base distribution. See the [data guide](data/README.md).
- [Engine adapter](engine/) connects the browser to the compiled model in [`assets/live.wasm`](assets/live.wasm). The fitted C++ model is a separate input. The included binary runs without it.
- [Tests](tests/) exercise the offline app, 792 annual comparisons, the local mixer, links, chart export and phone layouts.

The model uses a simplified representation of seven economic regions, including a rest-of-world group. The valuation has no independent out-of-sample validation. Open **Method** for assumptions, limits and source links.

## Credits

Night lights from [NASA Earth Observatory, Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/). Coastlines from [Natural Earth](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/). The bundled fonts are [Inter](assets/inter-LICENSE.txt) and [IBM Plex Mono](assets/plex-LICENSE.txt).
