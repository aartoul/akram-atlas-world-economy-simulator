# Reading the simulation data

[scenarios.json](scenarios.json) contains 11 fixed scenarios and `liveBase`, the smaller baseline used for custom runs. Each scenario contains the following fields.

| Field | Meaning |
| --- | --- |
| `price` | Mean equity value per split-adjusted share as of 12 December 2026 |
| `se` | Monte Carlo standard error of the mean per-share estimate |
| `eq`, `shares` | Equity value in billions of USD and diluted shares in billions |
| `start`, `flows`, `tail` | Starting net funds, present value of 2027–38 cash flow and discounted residual value in billions of USD |
| `y` | Annual results for 2027–38 in chronological order |
| `macro` | 48 quarterly rows for each full scenario |

Each annual row includes SanDisk revenue (`sales`) and free cash flow (`cash`), both in billions of nominal USD. The annual `price` is the flash price index. `growth` is spending on cloud expansion in billions of USD. Sum `train`, `local`, `shared` and `context` for AI flash orders in exabytes. `gdp` is annual real GDP growth in percent. `level` is the mean real GDP index with 2026 set to 100.

[columns.json](columns.json) maps annual fields to the engine’s zero-based output columns. The GDP level comes from a separate accumulator. The first 107 entries of each quarterly row follow [indicators.json](indicators.json). The next seven hold regional growth, followed by global growth, a policy rate, a credit measure and quarterly cloud expansion.

[distribution.json](distribution.json) summarizes weighted base-case present values. The last histogram bucket includes every value from $250 up. [trade.json](trade.json) and [coasts.json](coasts.json) supply the fixed trade matrix and simplified coastlines for the globe.

For a quick check, run this from the repository root.

```python
import json
from pathlib import Path

runs = json.loads(Path("data/scenarios.json").read_text())
base = runs["base"]["y"][-1]
crisis_and_boom = runs["rebound"]["y"][-1]
for key in ("level", "sales"):
    print(key, f"{crisis_and_boom[key] / base[key] - 1:+.2%}")
```
