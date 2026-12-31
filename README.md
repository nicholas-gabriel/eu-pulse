# European Pulse (`eu-pulse`)

A neutral, empirical, bilingual (`EN / FR`) static web dashboard exploring country-level public perceptions, labor-market and living-condition outcomes by country of birth, and macro socio-economic context across Europe using official institutional datasets.

Built as a transparent portfolio project suitable for corporate, banking, HR, and policy review—requiring **no backend server, no database, no build step, and no runtime `node_modules`**.

## What It Shows

1. **Tab 01 — Public Perceptions & Institutional Trust (ESS Round 11)**
   - Weighted country-level indicators across 30 participating countries (trust in parliament, courts, police, politicians, parties, and the European Parliament; satisfaction with the economy, government, democracy, life, happiness, interpersonal trust, education, and health services).
   - Toggle between **Weighted Mean (0–10)** and **% High (7–10)** with a vertical reference line for the population-weighted 30-country benchmark, plus a **100% stacked bar chart** for household income comfort (`hincfel`).
   - Collapsible, sortable country comparison table with valid sample sizes (`n_valid`) and codebook caveats.

2. **Tab 02 — Outcomes by Origin (Eurostat EU-LFS & EU-SILC)**
   - Switch between **Employment rate** (`lfsa_ergacob`, 1995–2025) and four adult (18+, Total) EU-SILC living-condition indicators: **At risk of poverty or social exclusion** (`ilc_peps06n`), **At-risk-of-poverty rate** (`ilc_li32`), **Median equivalised income in PPS** (`ilc_di16`), and **In-work poverty rate** (`ilc_iw16`).
   - Native-born vs. foreign-born KPI cards and gap (`pp` for percentages, `PPS`/`SPA` for income) with dynamic control scoping (`Adults 18+ · Total` badge for EU-SILC), clickable series legend, solid/hollow quality-note markers, and vertical guides for major EU-LFS breaks (2005 and 2021).
   - Collapsible annual time-series table.

3. **Tab 03 — Perceptions vs. Macro Context (ESS11 vs. Eurostat)**
   - Country-level scatter plot crossing ESS11 `0–10` weighted means against grouped **Macro & Social Context** indicators (`tec00114`, `tps00098`, `ilc_di12`, `edat_lfse_03`) and **Labor Market & Origin Gaps** (`lfsa_ergacob`, `ilc_peps06n` gap, `ilc_di16` income gap).
   - Defaults to **2024** (aligning with ESS11 2023–2024 fieldwork and `tps00098`'s latest release), with automatic graceful fallback to 2024 if 2025 is chosen for `tps00098`.
   - Strictly excludes `EU27` and `EA21` aggregates from matching and OLS regression; lists excluded ESS11 countries explicitly beneath the chart for full sample-size transparency.

## Data Sources & Citations

Raw institutional files are **excluded from Git** via `.gitignore` (`data/raw/`). To reproduce the processed datasets, download the official exports into `data/raw/`:

| Domain | Dataset Code | Local File | Official Source |
| --- | --- | --- | --- |
| Public perceptions | `ESS11e04_3` (ed. 4.3, 2023–2024) | `ESS11e04_3.csv` + `codebook.html` | DOI: [`10.21338/ess11e04_3`](https://doi.org/10.21338/ess11e04_3) · [ESS Data Portal](https://ess.sikt.no/) |
| Employment by origin | `lfsa_ergacob` (1995–2025) | `lfsa_ergacob_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/lfsa_ergacob/default/table) |
| GDP per capita (PPS) | `tec00114` (2014–2025) | `tec00114_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/tec00114/default/table) |
| Social protection (% GDP) | `tps00098` (2013–2024) | `tps00098_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/tps00098/default/table) |
| Income inequality (Gini) | `ilc_di12` (2003–2025) | `ilc_di12_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/ilc_di12/default/table) |
| Tertiary attainment (25–64) | `edat_lfse_03` (1992–2025) | `edat_lfse_03_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/edat_lfse_03/default/table) |
| Poverty/exclusion (AROPE) | `ilc_peps06n` (2015–2025) | `ilc_peps06n_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/ilc_peps06n/default/table) |
| At-risk-of-poverty (AROP) | `ilc_li32` (2015–2025) | `ilc_li32_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/ilc_li32/default/table) |
| Median income (PPS) | `ilc_di16` (2003–2025) | `ilc_di16_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/ilc_di16/default/table) |
| In-work poverty | `ilc_iw16` (2003–2025) | `ilc_iw16_linear.csv` | [Eurostat Data Browser](https://ec.europa.eu/eurostat/databrowser/view/ilc_iw16/default/table) |

## Methodology & Safeguards

- **ESS11 Weighting & Missing Codes:** Uses `anweight` (`= pspwght × pweight`, verified max diff `6.12e-07` across 50,116 rows). Strict numeric range filtering retains `0–10` (excluding `77`, `88`, `99`) and `1–4` for `hincfel` (excluding `7`, `8`, `9`). *% High* = weighted share selecting `7–10`.
- **Ukraine (`UA`) Caveat:** Per the ESS11 codebook, post-stratification adjustment is set to `1.00` for all cases and `pweight` uses January 2022 population statistics.
- **Eurostat Quality Notes:** All official flags are preserved and visually marked: `b` (break in series, notably EU-LFS 2005 and 2021), `d` (definition differs), `e` (estimated), `p` (provisional), and `u` (low reliability). Historical rolling EU/EA aggregates and `EU28`/`EU27(2007–2013)` origin splits are excluded to avoid duplication.
- **Cross-Dataset & Fiscal Scope:** Tab 3 reports **ecological correlations across countries only** (not individual-level causation). National social protection expenditure (`tps00098`) is a macro country-level aggregate and does **not** measure individual or origin-group net fiscal contributions.
- **Neutrality:** Country-level aggregates only; no individual records, no sub-national mapping, no scoring/gamification, and no tracking.

## Repository Structure

```text
eu-pulse/
├── index.html                        # Static 3-tab dashboard (Chart.js 4.6.4 via jsDelivr)
├── styles.css                        # Editorial light-mode responsive stylesheet
├── app.js                            # Vanilla JS, EN/FR i18n, locale-aware axes, OLS/Pearson stats
├── scripts/
│   └── build_data.py                 # Reproducible Python stdlib ETL (data/raw/ → data/processed/)
├── sql/
│   ├── 01_ess11_country_summary.sql  # DuckDB/PostgreSQL mirror query for ESS11
│   ├── 02_lfsa_ergacob_summary.sql   # DuckDB/PostgreSQL mirror query for EU-LFS employment
│   └── 03_eurostat_macro_and_silc.sql# DuckDB/PostgreSQL mirror query for Macro & EU-SILC origin
├── data/
│   ├── processed/                    # Pre-aggregated JSON payloads (~991 KB total)
│   │   ├── metadata.json
│   │   ├── ess11_country_summary.json
│   │   ├── lfsa_ergacob_summary.json
│   │   ├── eurostat_macro_summary.json
│   │   └── eurostat_silc_origin_summary.json
│   └── raw/                          # Ignored via .gitignore (not committed)
├── .gitignore
└── README.md
```

## Run Locally & Rebuild Data

```powershell
# Preview locally (use `py -m http.server 8000` if `python` points to the Store alias)
python -m http.server 8000

# Rebuild all 5 JSON summaries from data/raw/ (stdlib only, no pip packages required)
python scripts/build_data.py
```

Open **`http://localhost:8000`** in your browser. Ready for direct static deployment on **GitHub Pages** or **Vercel** with zero build configuration.
