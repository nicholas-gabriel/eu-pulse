# European Pulse (`eu-pulse`)

A neutral, empirical, bilingual (`EN / FR`) static web dashboard exploring country-level public perceptions and labor-market outcomes across Europe using official institutional datasets.

Built as a lightweight, transparent portfolio project suitable for corporate, banking, HR, and policy review—requiring **no backend server, no database, no build step, and no runtime `node_modules`**.

## What It Shows

1. **Tab 01 — Public Perceptions & Institutional Trust (ESS Round 11)**
   - Weighted country-level indicators across 30 participating countries (trust in parliament, courts, police, politicians, parties, and the European Parliament; satisfaction with the economy, government, democracy, life, happiness, interpersonal trust, education, and health services).
   - Toggle between **Weighted Mean (0–10)** and **% High (7–10)**, with a vertical reference line for the population-weighted 30-country benchmark.
   - Dedicated **100% stacked horizontal bar chart** for household income comfort (`hincfel`).
   - Collapsible, sortable country comparison table with valid sample sizes (`n_valid`) and codebook caveats.

2. **Tab 02 — Employment Rates by Country of Birth (Eurostat `lfsa_ergacob`)**
   - Annual employment rates (1995–2025) across 36 countries plus `EU27` and `EA21` regional aggregates.
   - Filter by **Country/Aggregate**, **Age Band** (`Y20-64` default, `Y15-64`, `Y15-24`, `Y25-54`, `Y55-64`), **Sex** (`T`, `M`, `F`), and optional **TOTAL** reference line.
   - Latest-year KPI cards (`NAT`, `FOR`, and `NAT − FOR` gap in percentage points) with Eurostat quality flags (`b`, `d`, `u`) surfaced directly on numbers, chart markers, and tooltips.
   - Clickable series legend, clear solid/hollow dot key, and non-overlapping vertical markers for major EU-LFS breaks (2005 and 2021).

3. **Tab 03 — Cross-Dataset Analysis (Perceptions vs. Labor)**
   - Country-level scatter plot crossing Eurostat `Y20-64`, `Total` metrics (`TOTAL`, `NAT`, `FOR`, `GAP`, `NON_EU_FOR`) for `2023`, `2024` (default), or `2025` against ESS11 `0–10` weighted means.
   - Strictly excludes `EU27` and `EA21` aggregates from matching and regression; lists excluded ESS11 countries explicitly beneath the chart for full sample-size transparency.
   - Computes Pearson `r`, `R²`, and an OLS linear trendline in browser JavaScript, with an optional highlighted country and collapsible sortable data table.

## Data Sources & Citations

Raw institutional files are **excluded from Git** via `.gitignore` (`data/raw/`) to keep the repository lightweight. To reproduce the processed datasets from scratch, download the original files from their official portals and place them in `data/raw/`:

| Dataset | Local Filename | Official Source / Portal |
| --- | --- | --- |
| **European Social Survey, Round 11** (integrated file, edition 4.3, fieldwork 2023–2024) | `ESS11e04_3.csv` + `ESS11e04_3 codebook.html` | DOI: [`10.21338/ess11e04_3`](https://doi.org/10.21338/ess11e04_3) · [ESS Data Portal](https://ess.sikt.no/) |
| **Eurostat EU-LFS `lfsa_ergacob`** (employment rates by sex, age, and country of birth, 1995–2025) | `lfsa_ergacob_linear.csv` | [`ESTAT:LFSA_ERGACOB(1.0)`](https://ec.europa.eu/eurostat/databrowser/view/lfsa_ergacob/default/table) · linear/tidy CSV export |

## Methodology & Statistical Safeguards

- **ESS11 Weighting:** All country and pooled European averages use `anweight` (`= pspwght × pweight`), cross-checked against all 50,116 rows (max absolute difference `6.12e-07`). The pooled benchmark is therefore population-weighted across all 30 participating countries.
- **Missing-Value Handling:** Strict numeric range filtering retains `0–10` for scale items (excluding `77` Refusal, `88` Don't know, `99` No answer) and `1–4` for `hincfel` (excluding `7`, `8`, `9`). Blank or out-of-range responses are excluded from averages and counted in `n_missing`.
- **Ukraine (`UA`) Caveat:** Per the ESS11 codebook, post-stratification adjustment in `pspwght`/`anweight` is set to `1.00` for all Ukrainian respondents, and `pweight` is based on January 2022 population statistics. Surfaced as a caveat badge and footnote in the UI.
- **Eurostat Quality Flags:** Every observation retains its official Eurostat `OBS_FLAG` (`b` = break in series, notably in **2005** and **2021**; `d` = definition differs; `u` = low reliability). The redundant `EU27 (all)` and `No response` country-of-birth series are excluded from the processed output.
- **Cross-Dataset Interpretation:** Tab 3 displays **ecological correlations across country aggregates only**—patterns do not imply individual-level causation.
- **Neutral Scope:** Country-level aggregates only; no individual-level views, no sub-national mapping, no scoring/gamification, and no third-party tracking.

## Repository Structure

```text
eu-pulse/
├── index.html                        # Static 3-tab dashboard shell (loads Chart.js 4.6.4 via jsDelivr)
├── styles.css                        # Editorial light-mode responsive stylesheet
├── app.js                            # Vanilla JS state, EN/FR i18n, Chart.js plugins, OLS/Pearson stats
├── scripts/
│   └── build_data.py                 # Reproducible Python stdlib ETL (data/raw/ → data/processed/)
├── sql/
│   ├── 01_ess11_country_summary.sql  # DuckDB/PostgreSQL reference query mirroring ESS11 ETL
│   └── 02_lfsa_ergacob_summary.sql   # DuckDB/PostgreSQL reference query mirroring Eurostat ETL
├── data/
│   ├── processed/                    # Pre-aggregated JSON files consumed by frontend (~858 KB total)
│   │   ├── metadata.json
│   │   ├── ess11_country_summary.json
│   │   └── lfsa_ergacob_summary.json
│   └── raw/                          # Ignored via .gitignore (not committed)
├── .gitignore
├── plan_eu_pulse.md
└── README.md
```

## Run Locally

Because the dashboard loads `./data/processed/*.json` via `fetch()`, serve the directory over HTTP rather than opening `index.html` directly via `file://`:

```powershell
python -m http.server 8000
```

Then open **`http://localhost:8000`** in your browser. *(On Windows, if `python` points to the Microsoft Store alias, use `py -m http.server 8000`.)*

## Rebuild Processed Data (Optional)

With the raw CSV files placed in `data/raw/`, regenerate the three JSON summaries using Python's standard library (no external packages required):

```powershell
python scripts/build_data.py
```

The script validates geography mapping (`38` mapped Eurostat geos, `0` unmapped), checks for duplicate keys, verifies `anweight == pspwght × pweight`, and outputs compact JSON files totaling **~858 KB** (well under GitHub Pages static size limits).

## Deployment

This project is ready for direct static deployment on **GitHub Pages** or **Vercel** from the repository root with zero build configuration required.
