# Stacked Signals Lab: method and data

Scripts and data behind `lab/stacked-signals/index.html` (pulled December 16, 2026).

- `trends.py`: DataForSEO Google Trends / Google Ads fetcher with local caching (reads `DATAFORSEO_LOGIN` / `DATAFORSEO_PASSWORD` from the environment).
- `terms.py`: search pools. Experiment A uses four rings (same aisle, parallel industries, shared lifestyle, long shots); Experiment B uses 70 everyday searches.
- `expA.py`, `expA2.py`: Evolus nowcast, single signal vs. stacked (hide-one-quarter and walk-forward tests, shuffle test).
- `expB.py`, `permB3.py`: 49-state stacking (leave-one-state-out, ridge / elastic net, stability selection, shuffle test).
- `expC.py`, `films.py`: box office pilot (24 releases; opening weekends from public reporting).
- `build_lab.py`, `svgkit.py`: page and chart builder.

CSVs: state search interest (Dec 2025 to Dec 2026), Dune vs. Doomsday by state, monthly search interest for the Evolus pool, and the box office pilot table.
