-- =============================================================================
-- 03_eurostat_macro_and_silc.sql
-- Reference queries (DuckDB / PostgreSQL compatible) mirroring the v2 Eurostat
-- macro context and EU-SILC origin-split extraction in scripts/build_data.py.
--
-- Geography harmonization:
--   * Reuses ESS-aligned ISO2 codes (GR, GB, TR, UA, plus EU27 / EA21).
--   * Historical rolling Euro area / EU aggregates (EA18, EA19, EA20, EU28,
--     EU27 2007-2013, rolling EA/EU labels) are excluded to avoid duplication.
-- Time window:
--   * TIME_PERIOD >= 2010 across all v2 series for compact, consistent panels.
-- Eurostat quality flags preserved in OBS_FLAG:
--   * b = break in series, d = definition differs, e = estimated,
--     p = provisional, u = low reliability.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- PART A: Macro Context Indicators (eurostat_macro_summary.json)
-- -----------------------------------------------------------------------------
-- In DuckDB, register views directly with read_csv_auto(..., header = true).

WITH geo_map(geo_raw, geo_code) AS (
    VALUES
        ('Albania', 'AL'), ('Austria', 'AT'), ('Belgium', 'BE'),
        ('Bosnia and Herzegovina', 'BA'), ('Bulgaria', 'BG'), ('Croatia', 'HR'),
        ('Cyprus', 'CY'), ('Czechia', 'CZ'), ('Denmark', 'DK'), ('Estonia', 'EE'),
        ('Euro area – 21 countries (from 2026)', 'EA21'),
        ('European Union - 27 countries (from 2020)', 'EU27'),
        ('Finland', 'FI'), ('France', 'FR'), ('Georgia', 'GE'), ('Germany', 'DE'),
        ('Greece', 'GR'), ('Hungary', 'HU'), ('Iceland', 'IS'), ('Ireland', 'IE'),
        ('Italy', 'IT'), ('Japan', 'JP'), ('Kosovo*', 'XK'), ('Latvia', 'LV'),
        ('Lithuania', 'LT'), ('Luxembourg', 'LU'), ('Malta', 'MT'), ('Moldova', 'MD'),
        ('Montenegro', 'ME'), ('Netherlands', 'NL'), ('North Macedonia', 'MK'),
        ('Norway', 'NO'), ('Poland', 'PL'), ('Portugal', 'PT'), ('Romania', 'RO'),
        ('Serbia', 'RS'), ('Slovakia', 'SK'), ('Slovenia', 'SI'), ('Spain', 'ES'),
        ('Sweden', 'SE'), ('Switzerland', 'CH'), ('Türkiye', 'TR'), ('Ukraine', 'UA'),
        ('United Kingdom', 'GB'), ('United States', 'US')
),

macro_union AS (
    -- 1. GDP per capita in PPS (EU27_2020 = 100)
    SELECT m.geo_code, 'tec00114' AS indicator, CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM tec00114 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    WHERE TRIM(t.indic_ppp) = 'Volume indices of real expenditure per capita (in PPS_EU27_2020=100)'
      AND TRIM(t.ppp_cat18) = 'Gross domestic product'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010

    UNION ALL

    -- 2. Social protection expenditure (% of GDP)
    SELECT m.geo_code, 'tps00098' AS indicator, CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 2) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM tps00098 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    WHERE TRIM(t.unit) = 'Percentage of gross domestic product (GDP)'
      AND TRIM(t.spdeps) = 'Total'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010

    UNION ALL

    -- 3. Gini coefficient of equivalised disposable income (0–100)
    SELECT m.geo_code, 'ilc_di12' AS indicator, CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM ilc_di12 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    WHERE TRIM(t.age) = 'Total'
      AND TRIM(t.statinfo) = 'Gini coefficient (scale from 0 to 100)'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010

    UNION ALL

    -- 4. Tertiary educational attainment (25–64, Total, ISCED 5–8, %)
    SELECT m.geo_code, 'edat_lfse_03' AS indicator, CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM edat_lfse_03 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    WHERE TRIM(t.isced11) = 'Tertiary education (levels 5-8)'
      AND TRIM(t.age) = 'From 25 to 64 years'
      AND TRIM(t.sex) = 'Total'
      AND TRIM(t.unit) = 'Percentage'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010
)

SELECT geo_code, indicator, year, value, obs_flag
FROM macro_union
ORDER BY geo_code, indicator, year;


-- -----------------------------------------------------------------------------
-- PART B: EU-SILC Origin-Split Indicators (eurostat_silc_origin_summary.json)
-- Headline slice: age = '18 years or over' (Y_GE18), sex = 'Total' (T)
-- Canonical origin codes: NAT, FOR, EU_FOR, NON_EU_FOR (EU27-2020 definitions)
-- -----------------------------------------------------------------------------

WITH geo_map(geo_raw, geo_code) AS (
    VALUES
        ('Albania', 'AL'), ('Austria', 'AT'), ('Belgium', 'BE'),
        ('Bosnia and Herzegovina', 'BA'), ('Bulgaria', 'BG'), ('Croatia', 'HR'),
        ('Cyprus', 'CY'), ('Czechia', 'CZ'), ('Denmark', 'DK'), ('Estonia', 'EE'),
        ('Euro area – 21 countries (from 2026)', 'EA21'),
        ('European Union - 27 countries (from 2020)', 'EU27'),
        ('Finland', 'FI'), ('France', 'FR'), ('Georgia', 'GE'), ('Germany', 'DE'),
        ('Greece', 'GR'), ('Hungary', 'HU'), ('Iceland', 'IS'), ('Ireland', 'IE'),
        ('Italy', 'IT'), ('Japan', 'JP'), ('Kosovo*', 'XK'), ('Latvia', 'LV'),
        ('Lithuania', 'LT'), ('Luxembourg', 'LU'), ('Malta', 'MT'), ('Moldova', 'MD'),
        ('Montenegro', 'ME'), ('Netherlands', 'NL'), ('North Macedonia', 'MK'),
        ('Norway', 'NO'), ('Poland', 'PL'), ('Portugal', 'PT'), ('Romania', 'RO'),
        ('Serbia', 'RS'), ('Slovakia', 'SK'), ('Slovenia', 'SI'), ('Spain', 'ES'),
        ('Sweden', 'SE'), ('Switzerland', 'CH'), ('Türkiye', 'TR'), ('Ukraine', 'UA'),
        ('United Kingdom', 'GB'), ('United States', 'US')
),

origin_map(cb_raw, cb_code) AS (
    VALUES
        ('Reporting country', 'NAT'),
        ('Foreign country', 'FOR'),
        ('EU27 countries (from 2020) except reporting country', 'EU_FOR'),
        ('Non-EU27 countries (from 2020) nor reporting country', 'NON_EU_FOR')
),

silc_union AS (
    -- 1. At risk of poverty or social exclusion (AROPE, %)
    SELECT m.geo_code, 'ilc_peps06n' AS indicator, o.cb_code,
           CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM ilc_peps06n t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    JOIN origin_map o ON TRIM(t.c_birth) = o.cb_raw
    WHERE TRIM(t.unit) = 'Percentage'
      AND TRIM(t.age) = '18 years or over'
      AND TRIM(t.sex) = 'Total'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010

    UNION ALL

    -- 2. At-risk-of-poverty rate (AROP, <60% median, %)
    SELECT m.geo_code, 'ilc_li32' AS indicator, o.cb_code,
           CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM ilc_li32 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    JOIN origin_map o ON TRIM(t.c_birth) = o.cb_raw
    WHERE TRIM(t.unit) = 'Percentage'
      AND TRIM(t.rskpovth) = 'Below 60%'
      AND TRIM(t.statinfo) = 'Median equivalised income'
      AND TRIM(t.age) = '18 years or over'
      AND TRIM(t.sex) = 'Total'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010

    UNION ALL

    -- 3. Median equivalised net income in PPS (cross-country comparable)
    SELECT m.geo_code, 'ilc_di16' AS indicator, o.cb_code,
           CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 0) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM ilc_di16 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    JOIN origin_map o ON TRIM(t.c_birth) = o.cb_raw
    WHERE TRIM(t.unit) = 'Purchasing power standard (PPS)'
      AND TRIM(t.statinfo) = 'Median equivalised income'
      AND TRIM(t.age) = '18 years or over'
      AND TRIM(t.sex) = 'Total'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010

    UNION ALL

    -- 4. In-work at-risk-of-poverty rate (%)
    SELECT m.geo_code, 'ilc_iw16' AS indicator, o.cb_code,
           CAST(t.TIME_PERIOD AS INTEGER) AS year,
           ROUND(CAST(NULLIF(TRIM(CAST(t.OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS value,
           COALESCE(TRIM(t.OBS_FLAG), '') AS obs_flag
    FROM ilc_iw16 t
    JOIN geo_map m ON TRIM(t.geo) = m.geo_raw
    JOIN origin_map o ON TRIM(t.c_birth) = o.cb_raw
    WHERE TRIM(t.unit) = 'Percentage'
      AND TRIM(t.age) = '18 years or over'
      AND TRIM(t.sex) = 'Total'
      AND CAST(t.TIME_PERIOD AS INTEGER) >= 2010
)

SELECT
    geo_code,
    indicator,
    year,
    MAX(CASE WHEN cb_code = 'NAT'        THEN value END) AS val_nat,
    MAX(CASE WHEN cb_code = 'FOR'        THEN value END) AS val_for,
    MAX(CASE WHEN cb_code = 'EU_FOR'     THEN value END) AS val_eu_for,
    MAX(CASE WHEN cb_code = 'NON_EU_FOR' THEN value END) AS val_non_eu_for,
    MAX(CASE WHEN cb_code = 'FOR' THEN value END)
      - MAX(CASE WHEN cb_code = 'NAT' THEN value END)    AS gap_for_minus_nat,
    MAX(CASE WHEN cb_code = 'NAT' THEN obs_flag END)     AS flag_nat,
    MAX(CASE WHEN cb_code = 'FOR' THEN obs_flag END)     AS flag_for
FROM silc_union
GROUP BY geo_code, indicator, year
ORDER BY geo_code, indicator, year;
