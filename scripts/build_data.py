"""Reproducible standard-library ETL for the European Pulse dashboard.

Reads raw institutional datasets from data/raw/ (read-only) and writes three
compact, pre-aggregated JSON files to data/processed/:
  - metadata.json
  - ess11_country_summary.json
  - lfsa_ergacob_summary.json

Uses Python's standard library only (no pandas/numpy/duckdb required).
"""

from __future__ import annotations

import csv
import json
import math
import os
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
OUT_DIR = ROOT / "data" / "processed"

ESS_FILE = RAW_DIR / "ESS11e04_3.csv"
LFS_FILE = RAW_DIR / "lfsa_ergacob_linear.csv"

# ESS11 indicators on the 0-10 scale (77=Refusal, 88=Don't know, 99=No answer).
ESS_SCALE_INDICATORS = [
    {
        "key": "trstprl",
        "group": "trust",
        "en": "Trust in parliament",
        "fr": "Confiance dans le parlement",
    },
    {
        "key": "trstlgl",
        "group": "trust",
        "en": "Trust in the legal system",
        "fr": "Confiance dans la justice",
    },
    {
        "key": "trstplc",
        "group": "trust",
        "en": "Trust in the police",
        "fr": "Confiance dans la police",
    },
    {
        "key": "trstplt",
        "group": "trust",
        "en": "Trust in politicians",
        "fr": "Confiance dans les responsables politiques",
    },
    {
        "key": "trstprt",
        "group": "trust",
        "en": "Trust in political parties",
        "fr": "Confiance dans les partis politiques",
    },
    {
        "key": "trstep",
        "group": "trust",
        "en": "Trust in the European Parliament",
        "fr": "Confiance dans le Parlement européen",
    },
    {
        "key": "stfeco",
        "group": "economy_governance",
        "en": "Satisfaction with the economy",
        "fr": "Satisfaction à l'égard de l'économie",
    },
    {
        "key": "stfgov",
        "group": "economy_governance",
        "en": "Satisfaction with national government",
        "fr": "Satisfaction à l'égard du gouvernement",
    },
    {
        "key": "stfdem",
        "group": "economy_governance",
        "en": "Satisfaction with democracy",
        "fr": "Satisfaction à l'égard de la démocratie",
    },
    {
        "key": "stflife",
        "group": "wellbeing_social",
        "en": "Life satisfaction",
        "fr": "Satisfaction dans la vie",
    },
    {
        "key": "happy",
        "group": "wellbeing_social",
        "en": "Subjective happiness",
        "fr": "Bonheur subjectif",
    },
    {
        "key": "ppltrst",
        "group": "wellbeing_social",
        "en": "Interpersonal trust",
        "fr": "Confiance interpersonnelle",
    },
    {
        "key": "stfedu",
        "group": "public_services",
        "en": "State of education",
        "fr": "État de l'éducation",
    },
    {
        "key": "stfhlth",
        "group": "public_services",
        "en": "State of health services",
        "fr": "État des services de santé",
    },
]

ESS_SCALE_KEYS = [item["key"] for item in ESS_SCALE_INDICATORS]

HINCFEL_LABELS = {
    "1": {
        "en": "Living comfortably on present income",
        "fr": "Vit confortablement avec son revenu actuel",
    },
    "2": {
        "en": "Coping on present income",
        "fr": "Se débrouille avec son revenu actuel",
    },
    "3": {
        "en": "Difficult on present income",
        "fr": "Difficile avec son revenu actuel",
    },
    "4": {
        "en": "Very difficult on present income",
        "fr": "Très difficile avec son revenu actuel",
    },
}

# Exact Eurostat geo labels mapped to ESS-aligned ISO2 codes (plus EU27 / EA21).
LFS_GEO_TO_CODE = {
    "Austria": "AT",
    "Belgium": "BE",
    "Bosnia and Herzegovina": "BA",
    "Bulgaria": "BG",
    "Croatia": "HR",
    "Cyprus": "CY",
    "Czechia": "CZ",
    "Denmark": "DK",
    "Estonia": "EE",
    "Euro area \u2013 21 countries (from 2026)": "EA21",
    "European Union - 27 countries (from 2020)": "EU27",
    "Finland": "FI",
    "France": "FR",
    "Germany": "DE",
    "Greece": "GR",
    "Hungary": "HU",
    "Iceland": "IS",
    "Ireland": "IE",
    "Italy": "IT",
    "Latvia": "LV",
    "Lithuania": "LT",
    "Luxembourg": "LU",
    "Malta": "MT",
    "Montenegro": "ME",
    "Netherlands": "NL",
    "North Macedonia": "MK",
    "Norway": "NO",
    "Poland": "PL",
    "Portugal": "PT",
    "Romania": "RO",
    "Serbia": "RS",
    "Slovakia": "SK",
    "Slovenia": "SI",
    "Spain": "ES",
    "Sweden": "SE",
    "Switzerland": "CH",
    "T\u00fcrkiye": "TR",
    "United Kingdom": "GB",
}

COUNTRY_LABELS = {
    "AT": ("Austria", "Autriche"),
    "BA": ("Bosnia and Herzegovina", "Bosnie-Herzégovine"),
    "BE": ("Belgium", "Belgique"),
    "BG": ("Bulgaria", "Bulgarie"),
    "CH": ("Switzerland", "Suisse"),
    "CY": ("Cyprus", "Chypre"),
    "CZ": ("Czechia", "Tchéquie"),
    "DE": ("Germany", "Allemagne"),
    "DK": ("Denmark", "Danemark"),
    "EA21": ("Euro area (21)", "Zone euro (21)"),
    "EE": ("Estonia", "Estonie"),
    "ES": ("Spain", "Espagne"),
    "EU27": ("European Union (27)", "Union européenne (27)"),
    "FI": ("Finland", "Finlande"),
    "FR": ("France", "France"),
    "GB": ("United Kingdom", "Royaume-Uni"),
    "GR": ("Greece", "Grèce"),
    "HR": ("Croatia", "Croatie"),
    "HU": ("Hungary", "Hongrie"),
    "IE": ("Ireland", "Irlande"),
    "IL": ("Israel", "Israël"),
    "IS": ("Iceland", "Islande"),
    "IT": ("Italy", "Italie"),
    "LT": ("Lithuania", "Lituanie"),
    "LU": ("Luxembourg", "Luxembourg"),
    "LV": ("Latvia", "Lettonie"),
    "ME": ("Montenegro", "Monténégro"),
    "MK": ("North Macedonia", "Macédoine du Nord"),
    "MT": ("Malta", "Malte"),
    "NL": ("Netherlands", "Pays-Bas"),
    "NO": ("Norway", "Norvège"),
    "PL": ("Poland", "Pologne"),
    "PT": ("Portugal", "Portugal"),
    "RO": ("Romania", "Roumanie"),
    "RS": ("Serbia", "Serbie"),
    "SE": ("Sweden", "Suède"),
    "SI": ("Slovenia", "Slovénie"),
    "SK": ("Slovakia", "Slovaquie"),
    "TR": ("Türkiye", "Turquie"),
    "UA": ("Ukraine", "Ukraine"),
}

LFS_AGE_MAP = {
    "From 20 to 64 years": "Y20-64",
    "From 15 to 64 years": "Y15-64",
    "From 15 to 24 years": "Y15-24",
    "From 25 to 54 years": "Y25-54",
    "From 55 to 64 years": "Y55-64",
}

LFS_SEX_MAP = {
    "Total": "T",
    "Males": "M",
    "Females": "F",
}

LFS_CBIRTH_MAP = {
    "Total": "TOTAL",
    "Reporting country": "NAT",
    "Foreign country": "FOR",
    "EU27 countries (from 2020) except reporting country": "EU_FOR",
    "Non-EU27 countries (from 2020) nor reporting country": "NON_EU_FOR",
}


def parse_int_in_range(raw: str, low: int, high: int) -> int | None:
    """Parse an integer string strictly within [low, high]; return None otherwise."""
    text = raw.strip()
    if not text:
        return None
    try:
        num = float(text)
    except ValueError:
        return None
    if not math.isfinite(num) or not num.is_integer():
        return None
    ival = int(num)
    if low <= ival <= high:
        return ival
    return None


def new_ess_bucket() -> dict:
    return {
        "n_total": 0,
        "min_date": None,
        "max_date": None,
        "scale": {
            key: {
                "w_sum": 0.0,
                "w_val_sum": 0.0,
                "w_high_sum": 0.0,
                "n_valid": 0,
                "n_missing": 0,
            }
            for key in ESS_SCALE_KEYS
        },
        "hincfel": {
            "w_counts": {"1": 0.0, "2": 0.0, "3": 0.0, "4": 0.0},
            "w_sum": 0.0,
            "n_valid": 0,
            "n_missing": 0,
        },
    }


def update_ess_bucket(bucket: dict, row: dict[str, str], weight: float) -> None:
    bucket["n_total"] += 1

    for dcol in ("inwds", "inwde"):
        dval = row.get(dcol, "").strip()[:10]
        if len(dval) == 10 and dval[4] == "-" and dval[7] == "-":
            if bucket["min_date"] is None or dval < bucket["min_date"]:
                bucket["min_date"] = dval
            if bucket["max_date"] is None or dval > bucket["max_date"]:
                bucket["max_date"] = dval

    for key in ESS_SCALE_KEYS:
        acc = bucket["scale"][key]
        val = parse_int_in_range(row[key], 0, 10)
        if val is None:
            acc["n_missing"] += 1
        else:
            acc["w_sum"] += weight
            acc["w_val_sum"] += weight * val
            if val >= 7:
                acc["w_high_sum"] += weight
            acc["n_valid"] += 1

    hacc = bucket["hincfel"]
    hval = parse_int_in_range(row["hincfel"], 1, 4)
    if hval is None:
        hacc["n_missing"] += 1
    else:
        hacc["w_counts"][str(hval)] += weight
        hacc["w_sum"] += weight
        hacc["n_valid"] += 1


def finalize_ess_bucket(bucket: dict) -> dict:
    means = {}
    for key in ESS_SCALE_KEYS:
        acc = bucket["scale"][key]
        if acc["w_sum"] > 0:
            mean_val = round(acc["w_val_sum"] / acc["w_sum"], 2)
            pct_high = round(100.0 * acc["w_high_sum"] / acc["w_sum"], 1)
        else:
            mean_val = None
            pct_high = None
        means[key] = {
            "mean": mean_val,
            "n_valid": acc["n_valid"],
            "n_missing": acc["n_missing"],
            "pct_high": pct_high,
        }

    hacc = bucket["hincfel"]
    hincfel_shares = {
        cat: (
            round(100.0 * hacc["w_counts"][cat] / hacc["w_sum"], 1)
            if hacc["w_sum"] > 0
            else None
        )
        for cat in ("1", "2", "3", "4")
    }
    hincfel_shares["n_valid"] = hacc["n_valid"]
    hincfel_shares["n_missing"] = hacc["n_missing"]

    return {
        "n_total": bucket["n_total"],
        "fieldwork": [bucket["min_date"], bucket["max_date"]],
        "means": means,
        "hincfel_shares": hincfel_shares,
    }


def process_ess() -> tuple[dict, set[str], dict]:
    """Aggregate ESS11 microdata to country-level weighted indicators."""
    pooled = new_ess_bucket()
    countries: dict[str, dict] = {}
    meta = {"dataset": None, "round": None, "edition": None, "proddate": None}
    max_weight_diff = 0.0

    with open(ESS_FILE, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if meta["dataset"] is None:
                meta["dataset"] = row["name"].strip()
                meta["round"] = int(row["essround"].strip())
                meta["edition"] = row["edition"].strip()
                meta["proddate"] = row["proddate"].strip()

            weight = float(row["anweight"])
            if not math.isfinite(weight) or weight <= 0:
                raise ValueError(f"Invalid anweight={row['anweight']!r} for idno={row['idno']}")

            # Cross-check anweight == pspwght * pweight from codebook.
            check = float(row["pspwght"]) * float(row["pweight"])
            max_weight_diff = max(max_weight_diff, abs(weight - check))

            code = row["cntry"].strip().upper()
            if code not in countries:
                countries[code] = new_ess_bucket()

            update_ess_bucket(pooled, row, weight)
            update_ess_bucket(countries[code], row, weight)

    pooled_out = finalize_ess_bucket(pooled)
    countries_out = []
    for code in sorted(countries.keys()):
        entry = {"code": code}
        entry.update(finalize_ess_bucket(countries[code]))
        countries_out.append(entry)

    meta["fieldwork"] = pooled_out["fieldwork"]
    meta["max_anweight_product_diff"] = float(f"{max_weight_diff:.2e}")

    payload = {
        "weight_variable": "anweight",
        "pooled": pooled_out,
        "countries": countries_out,
    }
    return payload, set(countries.keys()), meta


def process_lfs() -> tuple[dict, set[str], dict]:
    """Extract curated Eurostat lfsa_ergacob employment rate time series."""
    unmapped_geos: set[str] = set()
    mapped_codes: set[str] = set()
    dataflow = None
    last_update = None
    all_years: set[int] = set()

    # Temporary map: (code, age_code, sex_code, cbirth_code, year) -> (val, flag)
    points: dict[tuple[str, str, str, str, int], tuple[float | None, str]] = {}

    with open(LFS_FILE, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if dataflow is None:
                dataflow = row["DATAFLOW"].strip()
                last_update = row["LAST UPDATE"].strip()

            geo_raw = row["geo"].strip()
            code = LFS_GEO_TO_CODE.get(geo_raw)
            if code is None:
                unmapped_geos.add(geo_raw)
                continue
            mapped_codes.add(code)

            age_code = LFS_AGE_MAP.get(row["age"].strip())
            sex_code = LFS_SEX_MAP.get(row["sex"].strip())
            cbirth_code = LFS_CBIRTH_MAP.get(row["c_birth"].strip())
            if age_code is None or sex_code is None or cbirth_code is None:
                continue

            year = int(row["TIME_PERIOD"].strip())
            all_years.add(year)

            obs_raw = row["OBS_VALUE"].strip()
            obs_val: float | None
            if obs_raw == "":
                obs_val = None
            else:
                obs_val = round(float(obs_raw), 1)
            obs_flag = row["OBS_FLAG"].strip()

            key = (code, age_code, sex_code, cbirth_code, year)
            if key in points:
                raise ValueError(f"Duplicate Eurostat observation for key={key}")
            points[key] = (obs_val, obs_flag)

    if unmapped_geos:
        raise ValueError(f"Unmapped Eurostat geographies found: {sorted(unmapped_geos)}")

    years = sorted(all_years)
    year_idx = {y: i for i, y in enumerate(years)}
    n_years = len(years)

    ages_order = ["Y20-64", "Y15-64", "Y15-24", "Y25-54", "Y55-64"]
    sexes_order = ["T", "M", "F"]
    cbirth_order = ["TOTAL", "NAT", "FOR", "EU_FOR", "NON_EU_FOR"]

    series: dict[str, dict] = {}
    for code in sorted(mapped_codes):
        series[code] = {}
        for age_code in ages_order:
            series[code][age_code] = {}
            for sex_code in sexes_order:
                series[code][age_code][sex_code] = {}
                for cbirth_code in cbirth_order:
                    vals: list[float | None] = [None] * n_years
                    flags: list[str] = [""] * n_years
                    for y in years:
                        item = points.get((code, age_code, sex_code, cbirth_code, y))
                        if item is not None:
                            vals[year_idx[y]] = item[0]
                            flags[year_idx[y]] = item[1]
                    series[code][age_code][sex_code][cbirth_code] = {
                        "v": vals,
                        "f": flags,
                    }

    meta = {
        "dataflow": dataflow,
        "last_update": last_update,
        "years": [years[0], years[-1]],
        "unmapped_geos": 0,
        "geo_count": len(mapped_codes),
    }

    payload = {
        "years": years,
        "ages": ages_order,
        "sexes": sexes_order,
        "c_birth": cbirth_order,
        "series": series,
    }
    return payload, mapped_codes, meta


def build_metadata(
    ess_codes: set[str],
    lfs_codes: set[str],
    ess_meta: dict,
    lfs_meta: dict,
) -> dict:
    all_codes = sorted(ess_codes | lfs_codes)
    countries = {}
    for code in all_codes:
        if code not in COUNTRY_LABELS:
            raise ValueError(f"Missing EN/FR label for country code: {code}")
        en, fr = COUNTRY_LABELS[code]
        countries[code] = {
            "en": en,
            "fr": fr,
            "in_ess": code in ess_codes,
            "in_lfs": code in lfs_codes,
            "is_aggregate": code in {"EU27", "EA21"},
        }

    ess_indicators = [
        {
            "key": item["key"],
            "group": item["group"],
            "scale": [0, 10],
            "missing": [77, 88, 99],
            "en": item["en"],
            "fr": item["fr"],
        }
        for item in ESS_SCALE_INDICATORS
    ]
    ess_indicators.append(
        {
            "key": "hincfel",
            "group": "economy_governance",
            "scale": [1, 4],
            "missing": [7, 8, 9],
            "en": "Feeling about household income",
            "fr": "Perception du revenu du ménage",
            "categories": HINCFEL_LABELS,
        }
    )

    return {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "sources": {
            "ess11": {
                "dataset": ess_meta["dataset"],
                "round": ess_meta["round"],
                "edition": ess_meta["edition"],
                "proddate": ess_meta["proddate"],
                "fieldwork": ess_meta["fieldwork"],
                "doi": "10.21338/ess11e04_3",
                "weight": "anweight",
                "weight_note": (
                    "Single-country, cross-country, and pooled European averages use "
                    "anweight (= pspwght * pweight). The pooled object is therefore "
                    "population-weighted across all 30 participating ESS11 countries."
                ),
                "pct_high_definition": (
                    "Weighted percentage of valid respondents selecting 7–10 on the "
                    "0–10 scale."
                ),
                "missing_value_policy": (
                    "Strict numeric range filtering: 0 <= value <= 10 for 0–10 items "
                    "(excludes 77 Refusal, 88 Don't know, 99 No answer) and "
                    "1 <= value <= 4 for hincfel (excludes 7, 8, 9). All blank or "
                    "out-of-range responses are counted in n_missing."
                ),
                "caveats": {
                    "UA": (
                        "Post-stratification adjustment in pspwght/anweight is set to "
                        "1.00 for all cases; pweight is based on January 2022 population "
                        "statistics."
                    )
                },
            },
            "lfs": {
                "dataflow": lfs_meta["dataflow"],
                "last_update": lfs_meta["last_update"],
                "years": lfs_meta["years"],
                "unit": "Percentage",
                "freq": "Annual",
                "geo_count": lfs_meta["geo_count"],
                "unmapped_geos": lfs_meta["unmapped_geos"],
                "flags": {
                    "b": {
                        "en": "Break in time series",
                        "fr": "Rupture de série",
                    },
                    "u": {
                        "en": "Low reliability",
                        "fr": "Faible fiabilité",
                    },
                    "d": {
                        "en": "Definition differs",
                        "fr": "Définition différente",
                    },
                },
                "dimensions": {
                    "ages": {
                        "Y20-64": {"en": "20–64 years", "fr": "20–64 ans"},
                        "Y15-64": {"en": "15–64 years", "fr": "15–64 ans"},
                        "Y15-24": {"en": "15–24 years", "fr": "15–24 ans"},
                        "Y25-54": {"en": "25–54 years", "fr": "25–54 ans"},
                        "Y55-64": {"en": "55–64 years", "fr": "55–64 ans"},
                    },
                    "sexes": {
                        "T": {"en": "Total", "fr": "Total"},
                        "M": {"en": "Males", "fr": "Hommes"},
                        "F": {"en": "Females", "fr": "Femmes"},
                    },
                    "c_birth": {
                        "TOTAL": {"en": "Total population", "fr": "Population totale"},
                        "NAT": {"en": "Native-born (reporting country)", "fr": "Nés dans le pays"},
                        "FOR": {"en": "Foreign-born (all)", "fr": "Nés à l'étranger (tous)"},
                        "EU_FOR": {"en": "EU-born (other EU27)", "fr": "Nés dans l'UE (autre État)"},
                        "NON_EU_FOR": {"en": "Non-EU-born", "fr": "Nés hors UE27"},
                    },
                },
                "note": (
                    "Excludes 'No response' and the redundant 'EU27 (all)' country-of-birth "
                    "series to keep outputs focused on native vs. foreign-born comparisons. "
                    "Major break-in-series ('b') transitions occur in 2005 and 2021."
                ),
            },
        },
        "countries": countries,
        "ess_indicators": ess_indicators,
    }


def write_json(path: Path, data: dict, compact: bool = False) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        if compact:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        else:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
    return path.stat().st_size


def main() -> None:
    if not ESS_FILE.exists():
        raise FileNotFoundError(f"Missing raw file: {ESS_FILE}")
    if not LFS_FILE.exists():
        raise FileNotFoundError(f"Missing raw file: {LFS_FILE}")

    ess_payload, ess_codes, ess_meta = process_ess()
    lfs_payload, lfs_codes, lfs_meta = process_lfs()
    metadata = build_metadata(ess_codes, lfs_codes, ess_meta, lfs_meta)

    meta_size = write_json(OUT_DIR / "metadata.json", metadata, compact=False)
    ess_size = write_json(
        OUT_DIR / "ess11_country_summary.json", ess_payload, compact=False
    )
    lfs_size = write_json(
        OUT_DIR / "lfsa_ergacob_summary.json", lfs_payload, compact=True
    )

    total_kb = (meta_size + ess_size + lfs_size) / 1024.0
    print(f"Generated metadata.json:              {meta_size:>10,} bytes ({meta_size/1024:.1f} KB)")
    print(f"Generated ess11_country_summary.json: {ess_size:>10,} bytes ({ess_size/1024:.1f} KB)")
    print(f"Generated lfsa_ergacob_summary.json:  {lfs_size:>10,} bytes ({lfs_size/1024:.1f} KB)")
    print(f"Total processed size:                 {total_kb:.1f} KB")
    print(f"ESS max |anweight - pspwght*pweight|: {ess_meta['max_anweight_product_diff']}")
    print(f"Eurostat mapped geos: {lfs_meta['geo_count']}, unmapped: {lfs_meta['unmapped_geos']}")

    # Spot-check FR, DE, SE
    print("\n--- Spot-Check: ESS11 (anweight) ---")
    by_code = {c["code"]: c for c in ess_payload["countries"]}
    for code in ("FR", "DE", "SE"):
        row = by_code[code]
        trst = row["means"]["trstprl"]
        stf = row["means"]["stfeco"]
        print(
            f"  {code}: trstprl mean={trst['mean']:.2f} (n_valid={trst['n_valid']}, pct_high={trst['pct_high']}%), "
            f"stfeco mean={stf['mean']:.2f} (n_valid={stf['n_valid']}, pct_high={stf['pct_high']}%)"
        )

    print("\n--- Spot-Check: Eurostat lfsa_ergacob (Y20-64, Total) ---")
    years = lfs_payload["years"]
    for code in ("FR", "DE", "SE"):
        print(f"  {code}:")
        for cb in ("NAT", "FOR"):
            s = lfs_payload["series"][code]["Y20-64"]["T"][cb]
            latest_idx = None
            for idx in range(len(years) - 1, -1, -1):
                if s["v"][idx] is not None:
                    latest_idx = idx
                    break
            if latest_idx is not None:
                print(
                    f"    {cb}: year={years[latest_idx]}, value={s['v'][latest_idx]}%, "
                    f"flag={s['f'][latest_idx]!r}"
                )
            else:
                print(f"    {cb}: no non-null values")


if __name__ == "__main__":
    main()
