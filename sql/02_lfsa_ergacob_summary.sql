-- =============================================================================
-- 02_lfsa_ergacob_summary.sql
-- Reference query (DuckDB / PostgreSQL compatible) mirroring the Eurostat
-- employment-rate extraction in scripts/build_data.py.
--
-- Source: data/raw/lfsa_ergacob_linear.csv (ESTAT:LFSA_ERGACOB 1.0, 1995-2025)
-- Dimensions retained:
--   * ages:    Y20-64 (default), Y15-64, Y15-24, Y25-54, Y55-64
--   * sexes:   T (Total), M (Males), F (Females)
--   * c_birth: TOTAL, NAT, FOR, EU_FOR, NON_EU_FOR
--     (excludes 'No response' and redundant 'European Union - 27 countries (from 2020)')
-- Caveats:
--   * OBS_FLAG preserves Eurostat quality markers: 'b' = break in series
--     (major breaks in 2005 and 2021), 'u' = low reliability, 'd' = definition differs.
--   * Geographies mapped to ESS-aligned ISO2 codes (GR, GB, TR, plus EU27/EA21).
-- =============================================================================

-- In DuckDB, you can load the raw CSV directly with:
--   CREATE OR REPLACE TEMP VIEW lfsa_ergacob AS
--   SELECT * FROM read_csv_auto('data/raw/lfsa_ergacob_linear.csv', header = true);
--
-- In PostgreSQL, create a table `lfsa_ergacob` matching the CSV header and load
-- using \copy with ENCODING 'UTF8' (note en-dash in Euro area label and Türkiye).

WITH normalized AS (
    SELECT
        CASE TRIM(geo)
            WHEN 'Austria'                                    THEN 'AT'
            WHEN 'Belgium'                                    THEN 'BE'
            WHEN 'Bosnia and Herzegovina'                     THEN 'BA'
            WHEN 'Bulgaria'                                   THEN 'BG'
            WHEN 'Croatia'                                    THEN 'HR'
            WHEN 'Cyprus'                                     THEN 'CY'
            WHEN 'Czechia'                                    THEN 'CZ'
            WHEN 'Denmark'                                    THEN 'DK'
            WHEN 'Estonia'                                    THEN 'EE'
            WHEN 'Euro area – 21 countries (from 2026)'       THEN 'EA21'
            WHEN 'European Union - 27 countries (from 2020)'  THEN 'EU27'
            WHEN 'Finland'                                    THEN 'FI'
            WHEN 'France'                                     THEN 'FR'
            WHEN 'Germany'                                    THEN 'DE'
            WHEN 'Greece'                                     THEN 'GR'
            WHEN 'Hungary'                                    THEN 'HU'
            WHEN 'Iceland'                                    THEN 'IS'
            WHEN 'Ireland'                                    THEN 'IE'
            WHEN 'Italy'                                      THEN 'IT'
            WHEN 'Latvia'                                     THEN 'LV'
            WHEN 'Lithuania'                                  THEN 'LT'
            WHEN 'Luxembourg'                                 THEN 'LU'
            WHEN 'Malta'                                      THEN 'MT'
            WHEN 'Montenegro'                                 THEN 'ME'
            WHEN 'Netherlands'                                THEN 'NL'
            WHEN 'North Macedonia'                            THEN 'MK'
            WHEN 'Norway'                                     THEN 'NO'
            WHEN 'Poland'                                     THEN 'PL'
            WHEN 'Portugal'                                   THEN 'PT'
            WHEN 'Romania'                                    THEN 'RO'
            WHEN 'Serbia'                                     THEN 'RS'
            WHEN 'Slovakia'                                   THEN 'SK'
            WHEN 'Slovenia'                                   THEN 'SI'
            WHEN 'Spain'                                      THEN 'ES'
            WHEN 'Sweden'                                     THEN 'SE'
            WHEN 'Switzerland'                                THEN 'CH'
            WHEN 'Türkiye'                                    THEN 'TR'
            WHEN 'United Kingdom'                             THEN 'GB'
            ELSE NULL
        END AS geo_code,
        TRIM(geo) AS geo_raw,
        CASE TRIM(age)
            WHEN 'From 20 to 64 years' THEN 'Y20-64'
            WHEN 'From 15 to 64 years' THEN 'Y15-64'
            WHEN 'From 15 to 24 years' THEN 'Y15-24'
            WHEN 'From 25 to 54 years' THEN 'Y25-54'
            WHEN 'From 55 to 64 years' THEN 'Y55-64'
        END AS age_code,
        CASE TRIM(sex)
            WHEN 'Total'   THEN 'T'
            WHEN 'Males'   THEN 'M'
            WHEN 'Females' THEN 'F'
        END AS sex_code,
        CASE TRIM(c_birth)
            WHEN 'Total'                                              THEN 'TOTAL'
            WHEN 'Reporting country'                                  THEN 'NAT'
            WHEN 'Foreign country'                                    THEN 'FOR'
            WHEN 'EU27 countries (from 2020) except reporting country' THEN 'EU_FOR'
            WHEN 'Non-EU27 countries (from 2020) nor reporting country' THEN 'NON_EU_FOR'
        END AS c_birth_code,
        CAST(TIME_PERIOD AS INTEGER) AS year,
        ROUND(CAST(NULLIF(TRIM(CAST(OBS_VALUE AS VARCHAR)), '') AS NUMERIC), 1) AS employment_rate,
        COALESCE(TRIM(OBS_FLAG), '') AS obs_flag
    FROM lfsa_ergacob
)

SELECT
    geo_code,
    age_code,
    sex_code,
    year,
    MAX(CASE WHEN c_birth_code = 'TOTAL'      THEN employment_rate END) AS rate_total,
    MAX(CASE WHEN c_birth_code = 'NAT'        THEN employment_rate END) AS rate_nat,
    MAX(CASE WHEN c_birth_code = 'FOR'        THEN employment_rate END) AS rate_for,
    MAX(CASE WHEN c_birth_code = 'EU_FOR'     THEN employment_rate END) AS rate_eu_for,
    MAX(CASE WHEN c_birth_code = 'NON_EU_FOR' THEN employment_rate END) AS rate_non_eu_for,
    -- Percentage-point gap: Native-born minus Foreign-born
    MAX(CASE WHEN c_birth_code = 'NAT' THEN employment_rate END)
      - MAX(CASE WHEN c_birth_code = 'FOR' THEN employment_rate END)    AS gap_nat_minus_for_pp,
    MAX(CASE WHEN c_birth_code = 'NAT' THEN obs_flag END)               AS flag_nat,
    MAX(CASE WHEN c_birth_code = 'FOR' THEN obs_flag END)               AS flag_for
FROM normalized
WHERE geo_code IS NOT NULL
  AND age_code IS NOT NULL
  AND sex_code IS NOT NULL
  AND c_birth_code IS NOT NULL
GROUP BY geo_code, age_code, sex_code, year
ORDER BY geo_code, age_code, sex_code, year;
