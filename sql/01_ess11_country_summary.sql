-- =============================================================================
-- 01_ess11_country_summary.sql
-- Reference query (DuckDB / PostgreSQL compatible) mirroring the ESS Round 11
-- aggregation logic in scripts/build_data.py.
--
-- Source: data/raw/ESS11e04_3.csv (edition 4.3, 50,116 rows, 30 countries)
-- Weight: anweight (= pspwght * pweight)
--   * Suitable for single-country, cross-country, and pooled European averages.
--   * Caveat (codebook): Ukraine (UA) post-stratification adjustment is set to
--     1.00 for all cases; pweight uses Jan 2022 population statistics.
-- Missing-value policy:
--   * 0-10 scale items: strict filter `BETWEEN 0 AND 10` (excludes 77, 88, 99).
--   * hincfel (1-4 scale): strict filter `BETWEEN 1 AND 4` (excludes 7, 8, 9).
--   * pct_high: weighted share of valid respondents answering 7-10.
-- =============================================================================

-- In DuckDB, you can load the raw CSV directly with:
--   CREATE OR REPLACE TEMP VIEW ess11 AS
--   SELECT * FROM read_csv_auto('data/raw/ESS11e04_3.csv', all_varchar = false);
--
-- In PostgreSQL, create a table `ess11` matching the columns referenced below
-- and load via \copy.

WITH base AS (
    SELECT
        UPPER(TRIM(cntry)) AS country_code,
        CAST(anweight AS DOUBLE PRECISION) AS w,
        NULLIF(TRIM(CAST(inwds AS VARCHAR)), '') AS inwds,
        NULLIF(TRIM(CAST(inwde AS VARCHAR)), '') AS inwde,
        -- Strict range filtering for core 0-10 perception indicators
        CASE WHEN trstprl BETWEEN 0 AND 10 THEN CAST(trstprl AS DOUBLE PRECISION) END AS trstprl,
        CASE WHEN trstlgl BETWEEN 0 AND 10 THEN CAST(trstlgl AS DOUBLE PRECISION) END AS trstlgl,
        CASE WHEN trstplc BETWEEN 0 AND 10 THEN CAST(trstplc AS DOUBLE PRECISION) END AS trstplc,
        CASE WHEN trstplt BETWEEN 0 AND 10 THEN CAST(trstplt AS DOUBLE PRECISION) END AS trstplt,
        CASE WHEN trstprt BETWEEN 0 AND 10 THEN CAST(trstprt AS DOUBLE PRECISION) END AS trstprt,
        CASE WHEN trstep  BETWEEN 0 AND 10 THEN CAST(trstep  AS DOUBLE PRECISION) END AS trstep,
        CASE WHEN stfeco  BETWEEN 0 AND 10 THEN CAST(stfeco  AS DOUBLE PRECISION) END AS stfeco,
        CASE WHEN stfgov  BETWEEN 0 AND 10 THEN CAST(stfgov  AS DOUBLE PRECISION) END AS stfgov,
        CASE WHEN stfdem  BETWEEN 0 AND 10 THEN CAST(stfdem  AS DOUBLE PRECISION) END AS stfdem,
        CASE WHEN stflife BETWEEN 0 AND 10 THEN CAST(stflife AS DOUBLE PRECISION) END AS stflife,
        CASE WHEN happy   BETWEEN 0 AND 10 THEN CAST(happy   AS DOUBLE PRECISION) END AS happy,
        CASE WHEN ppltrst BETWEEN 0 AND 10 THEN CAST(ppltrst AS DOUBLE PRECISION) END AS ppltrst,
        CASE WHEN stfedu  BETWEEN 0 AND 10 THEN CAST(stfedu  AS DOUBLE PRECISION) END AS stfedu,
        CASE WHEN stfhlth BETWEEN 0 AND 10 THEN CAST(stfhlth AS DOUBLE PRECISION) END AS stfhlth,
        -- Strict range filtering for 1-4 household income feeling
        CASE WHEN hincfel BETWEEN 1 AND 4  THEN CAST(hincfel AS INTEGER) END AS hincfel
    FROM ess11
    WHERE anweight IS NOT NULL
      AND CAST(anweight AS DOUBLE PRECISION) > 0
),

country_summary AS (
    SELECT
        country_code,
        COUNT(*) AS n_total,
        MIN(SUBSTRING(inwds, 1, 10)) AS fieldwork_start,
        MAX(SUBSTRING(inwde, 1, 10)) AS fieldwork_end,

        -- Example: Trust in parliament (trstprl)
        ROUND(CAST(SUM(CASE WHEN trstprl IS NOT NULL THEN w * trstprl END)
                   / NULLIF(SUM(CASE WHEN trstprl IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstprl_mean,
        COUNT(trstprl) AS trstprl_n_valid,
        COUNT(*) - COUNT(trstprl) AS trstprl_n_missing,
        ROUND(CAST(100.0 * SUM(CASE WHEN trstprl >= 7 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN trstprl IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS trstprl_pct_high,

        -- Trust in legal system (trstlgl)
        ROUND(CAST(SUM(CASE WHEN trstlgl IS NOT NULL THEN w * trstlgl END)
                   / NULLIF(SUM(CASE WHEN trstlgl IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstlgl_mean,

        -- Trust in police (trstplc)
        ROUND(CAST(SUM(CASE WHEN trstplc IS NOT NULL THEN w * trstplc END)
                   / NULLIF(SUM(CASE WHEN trstplc IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstplc_mean,

        -- Trust in politicians (trstplt)
        ROUND(CAST(SUM(CASE WHEN trstplt IS NOT NULL THEN w * trstplt END)
                   / NULLIF(SUM(CASE WHEN trstplt IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstplt_mean,

        -- Trust in political parties (trstprt)
        ROUND(CAST(SUM(CASE WHEN trstprt IS NOT NULL THEN w * trstprt END)
                   / NULLIF(SUM(CASE WHEN trstprt IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstprt_mean,

        -- Trust in European Parliament (trstep)
        ROUND(CAST(SUM(CASE WHEN trstep IS NOT NULL THEN w * trstep END)
                   / NULLIF(SUM(CASE WHEN trstep IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstep_mean,

        -- Satisfaction with economy (stfeco)
        ROUND(CAST(SUM(CASE WHEN stfeco IS NOT NULL THEN w * stfeco END)
                   / NULLIF(SUM(CASE WHEN stfeco IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfeco_mean,
        COUNT(stfeco) AS stfeco_n_valid,
        COUNT(*) - COUNT(stfeco) AS stfeco_n_missing,
        ROUND(CAST(100.0 * SUM(CASE WHEN stfeco >= 7 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN stfeco IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS stfeco_pct_high,

        -- Satisfaction with government, democracy, life, happiness, social trust, services
        ROUND(CAST(SUM(CASE WHEN stfgov  IS NOT NULL THEN w * stfgov  END)
                   / NULLIF(SUM(CASE WHEN stfgov  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfgov_mean,
        ROUND(CAST(SUM(CASE WHEN stfdem  IS NOT NULL THEN w * stfdem  END)
                   / NULLIF(SUM(CASE WHEN stfdem  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfdem_mean,
        ROUND(CAST(SUM(CASE WHEN stflife IS NOT NULL THEN w * stflife END)
                   / NULLIF(SUM(CASE WHEN stflife IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stflife_mean,
        ROUND(CAST(SUM(CASE WHEN happy   IS NOT NULL THEN w * happy   END)
                   / NULLIF(SUM(CASE WHEN happy   IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS happy_mean,
        ROUND(CAST(SUM(CASE WHEN ppltrst IS NOT NULL THEN w * ppltrst END)
                   / NULLIF(SUM(CASE WHEN ppltrst IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS ppltrst_mean,
        ROUND(CAST(SUM(CASE WHEN stfedu  IS NOT NULL THEN w * stfedu  END)
                   / NULLIF(SUM(CASE WHEN stfedu  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfedu_mean,
        ROUND(CAST(SUM(CASE WHEN stfhlth IS NOT NULL THEN w * stfhlth END)
                   / NULLIF(SUM(CASE WHEN stfhlth IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfhlth_mean,

        -- Household income comfort shares (hincfel: 1=comfortably, 2=coping, 3=difficult, 4=very difficult)
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 1 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_1_pct,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 2 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_2_pct,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 3 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_3_pct,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 4 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_4_pct,
        COUNT(hincfel) AS hincfel_n_valid
    FROM base
    GROUP BY country_code
),

-- Population-weighted pooled European benchmark (via anweight = pspwght * pweight)
pooled_summary AS (
    SELECT
        'POOLED' AS country_code,
        COUNT(*) AS n_total,
        MIN(SUBSTRING(inwds, 1, 10)) AS fieldwork_start,
        MAX(SUBSTRING(inwde, 1, 10)) AS fieldwork_end,
        ROUND(CAST(SUM(CASE WHEN trstprl IS NOT NULL THEN w * trstprl END)
                   / NULLIF(SUM(CASE WHEN trstprl IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstprl_mean,
        COUNT(trstprl) AS trstprl_n_valid,
        COUNT(*) - COUNT(trstprl) AS trstprl_n_missing,
        ROUND(CAST(100.0 * SUM(CASE WHEN trstprl >= 7 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN trstprl IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS trstprl_pct_high,
        ROUND(CAST(SUM(CASE WHEN trstlgl IS NOT NULL THEN w * trstlgl END)
                   / NULLIF(SUM(CASE WHEN trstlgl IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstlgl_mean,
        ROUND(CAST(SUM(CASE WHEN trstplc IS NOT NULL THEN w * trstplc END)
                   / NULLIF(SUM(CASE WHEN trstplc IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstplc_mean,
        ROUND(CAST(SUM(CASE WHEN trstplt IS NOT NULL THEN w * trstplt END)
                   / NULLIF(SUM(CASE WHEN trstplt IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstplt_mean,
        ROUND(CAST(SUM(CASE WHEN trstprt IS NOT NULL THEN w * trstprt END)
                   / NULLIF(SUM(CASE WHEN trstprt IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstprt_mean,
        ROUND(CAST(SUM(CASE WHEN trstep  IS NOT NULL THEN w * trstep  END)
                   / NULLIF(SUM(CASE WHEN trstep  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS trstep_mean,
        ROUND(CAST(SUM(CASE WHEN stfeco  IS NOT NULL THEN w * stfeco  END)
                   / NULLIF(SUM(CASE WHEN stfeco  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfeco_mean,
        COUNT(stfeco) AS stfeco_n_valid,
        COUNT(*) - COUNT(stfeco) AS stfeco_n_missing,
        ROUND(CAST(100.0 * SUM(CASE WHEN stfeco >= 7 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN stfeco IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS stfeco_pct_high,
        ROUND(CAST(SUM(CASE WHEN stfgov  IS NOT NULL THEN w * stfgov  END)
                   / NULLIF(SUM(CASE WHEN stfgov  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfgov_mean,
        ROUND(CAST(SUM(CASE WHEN stfdem  IS NOT NULL THEN w * stfdem  END)
                   / NULLIF(SUM(CASE WHEN stfdem  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfdem_mean,
        ROUND(CAST(SUM(CASE WHEN stflife IS NOT NULL THEN w * stflife END)
                   / NULLIF(SUM(CASE WHEN stflife IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stflife_mean,
        ROUND(CAST(SUM(CASE WHEN happy   IS NOT NULL THEN w * happy   END)
                   / NULLIF(SUM(CASE WHEN happy   IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS happy_mean,
        ROUND(CAST(SUM(CASE WHEN ppltrst IS NOT NULL THEN w * ppltrst END)
                   / NULLIF(SUM(CASE WHEN ppltrst IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS ppltrst_mean,
        ROUND(CAST(SUM(CASE WHEN stfedu  IS NOT NULL THEN w * stfedu  END)
                   / NULLIF(SUM(CASE WHEN stfedu  IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfedu_mean,
        ROUND(CAST(SUM(CASE WHEN stfhlth IS NOT NULL THEN w * stfhlth END)
                   / NULLIF(SUM(CASE WHEN stfhlth IS NOT NULL THEN w END), 0) AS NUMERIC), 2) AS stfhlth_mean,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 1 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_1_pct,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 2 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_2_pct,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 3 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_3_pct,
        ROUND(CAST(100.0 * SUM(CASE WHEN hincfel = 4 THEN w ELSE 0 END)
                   / NULLIF(SUM(CASE WHEN hincfel IS NOT NULL THEN w END), 0) AS NUMERIC), 1) AS hincfel_4_pct,
        COUNT(hincfel) AS hincfel_n_valid
    FROM base
)

SELECT * FROM pooled_summary
UNION ALL
SELECT * FROM country_summary
ORDER BY country_code;
