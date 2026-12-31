/* ==========================================================================
   European Pulse v2 — Static Institutional Dashboard (Vanilla JS + Chart.js)
   Loads pre-aggregated JSON files from ./data/processed/ via relative paths.
   ========================================================================== */

(function () {
  "use strict";

  const DATA_VERSION = "dev";

  const PALETTE = {
    navy: "#1b365d",
    navySoft: "rgba(27, 54, 93, 0.12)",
    slate: "#547292",
    teal: "#0f766e",
    amber: "#b45309",
    totalGray: "#64748b",
    grid: "#e5e8ed",
    ink: "#142033",
    inkMuted: "#657285",
    hincfel: {
      "1": "#1b365d",
      "2": "#5f84a2",
      "3": "#d49a5b",
      "4": "#9b4a42",
    },
  };

  const VALID_FLAGS = new Set(["b", "d", "e", "p", "u"]);

  const I18N = {
    en: {
      pageTitle: "European Pulse — Institutional Data Dashboard",
      kicker: "European Institutional Data",
      title: "European Pulse",
      subtitle:
        "Country-level public perceptions (ESS Round 11), outcomes by country of birth, and macro socio-economic context (Eurostat).",
      tabEss: "Public Perceptions (ESS11)",
      tabLfs: "Outcomes by Origin",
      tabCross: "Perceptions vs. Macro Context",
      exportPng: "Export PNG",
      exportPdf: "Export PDF",
      exportCsv: "Export CSV",
      exportPngTitle: "Download full active tab as 2x PNG",
      exportPdfTitle: "Open print view / save as PDF",
      exportCsvTitle: "Download current table as UTF-8 CSV",
      loading: "Loading pre-aggregated datasets…",
      loadError:
        "Unable to load ./data/processed/*.json. If opened via file://, serve this folder locally (e.g., python -m http.server 8000).",
      chartLibError:
        "Chart.js failed to load from jsDelivr CDN. Check your internet connection or refresh the page.",

      // Tab 1
      lblEssIndicator: "Indicator",
      lblEssMetric: "Metric",
      metricMean: "Weighted Mean (0–10)",
      metricHigh: "% High (7–10)",
      groups: {
        trust: "Institutional Trust",
        economy_governance: "Economic & Governance Satisfaction",
        wellbeing_social: "Well-being & Social Trust",
        public_services: "Public Services",
        income: "Household Income Comfort",
      },
      kpiPooled: "Pooled Benchmark",
      kpiHighest: "Highest Country",
      kpiLowest: "Lowest Country",
      kpiValidSample: "Valid Sample",
      kpiPooledMeta: "Population-weighted · 30 countries",
      kpiValidMeta: (nMissing, nCountries) =>
        `${nCountries} countries · ${nMissing} missing excluded`,
      kpiComfortPlus: "Comfortable + Coping",
      pooledLabel: "Pooled (30 countries)",
      pooledShort: "Pooled",
      essChartSubMean:
        "Ranked weighted mean on a 0–10 scale. Dashed line shows the population-weighted 30-country benchmark.",
      essChartSubHigh:
        "Weighted share of valid respondents answering 7–10 on the 0–10 scale. Dashed line shows the 30-country benchmark.",
      essChartSubHincfel:
        "100% stacked distribution of household income comfort, ordered by combined Comfortable + Coping share.",
      essChartNote: "Higher = more positive / higher trust",
      essChartNoteHincfel: "Share of valid responses (%)",
      essFootnoteUA:
        "* Ukraine (UA): per the ESS11 codebook, post-stratification adjustment is set to 1.00; population weight uses January 2022 statistics.",
      essTableTitle: "Country Comparison Table",
      essTableSub:
        "Click column headers to sort. Estimates use ESS population-and-design weights (see Methodology for details).",
      colRank: "#",
      colCountry: "Country",
      colMean: "Mean (0–10)",
      colPctHigh: "% High (7–10)",
      colDelta: "vs. Pooled",
      colValid: "n valid",
      colComfort: "Comfortable",
      colCoping: "Coping",
      colDifficult: "Difficult",
      colVeryDiff: "Very difficult",
      uaBadge: "Caveat",
      uaTooltip:
        "Ukraine (UA): post-stratification adjustment set to 1.00; population weight based on Jan 2022 statistics (ESS11 codebook).",
      tooltipMissing: "Missing / excluded",
      tooltipValid: "Valid n",
      tooltipMeanAxis: "Weighted mean (0–10)",
      tooltipVarPrefix: "Variable",

      // Tab 2 (Employment + EU-SILC origin)
      lblLfsIndicator: "Indicator",
      lblLfsGeo: "Country / Aggregate",
      lblLfsAge: "Age Band",
      lblLfsSex: "Sex",
      lblLfsTotal: "Show total",
      lblLfsScope: "Scope",
      scopeAdults: "Adults 18+ · Total",
      optAggregates: "Regional Aggregates",
      optCountries: "Countries (A–Z)",
      optGroupLabor: "Labor Market (EU-LFS)",
      optGroupSilc: "Poverty & Income (EU-SILC, Adults 18+)",
      originIndicators: {
        lfsa_ergacob: {
          label: "Employment rate (%)",
          yAxis: "Employment rate (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: (age, sex) =>
            `Annual employment rate by country of birth (${age}, ${sex}, 1995–2025). Dashed guides mark major EU-LFS breaks (2005, 2021).`,
        },
        ilc_peps06n: {
          label: "At risk of poverty or social exclusion (%)",
          yAxis: "At risk of poverty or exclusion (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: () =>
            "Annual share of adults (18+) at risk of poverty or social exclusion by country of birth (2015–2025).",
        },
        ilc_li32: {
          label: "At-risk-of-poverty rate (%)",
          yAxis: "At-risk-of-poverty rate (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: () =>
            "Annual share of adults (18+) below 60% of median equivalised income by country of birth (2015–2025).",
        },
        ilc_di16: {
          label: "Median equivalised income (PPS)",
          yAxis: "Median equivalised income (PPS)",
          unitType: "pps",
          unitLabel: "PPS",
          gapUnit: "PPS",
          sub: () =>
            "Annual median equivalised net income in Purchasing Power Standard (PPS) for adults (18+) by country of birth (2010–2025).",
        },
        ilc_iw16: {
          label: "In-work poverty rate (%)",
          yAxis: "In-work poverty rate (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: () =>
            "Annual share of employed adults (18+) at risk of poverty by country of birth (2010–2025).",
        },
      },
      kpiNat: "Native-born",
      kpiFor: "Foreign-born",
      kpiGap: "Gap (Native − Foreign-born)",
      kpiYearMeta: (y) => `Latest available: ${y}`,
      kpiGapMetaPct: (y) => `Percentage points · ${y}`,
      kpiGapMetaPps: (y) => `Purchasing Power Standard · ${y}`,
      kpiNoData: "No data in selection",
      keySolid: "Standard value",
      keyHollow: "Flagged value (b, d, e, p, u — hover point for details)",
      originChartTitle: (geo, indLabel) => `${geo} — ${indLabel}`,
      originFootnote:
        "Quality notes: b = break in series · d = definition differs · e = estimated · p = provisional · u = low reliability. Hover any point for technical codes and details.",
      originFlagAlertPrefix: (year) => `Latest-year quality note (${year}): `,
      originTableSummary: "Annual time-series table",
      originTableSub: (datasetCode) =>
        `Most recent years shown first. Source code: ${datasetCode}.`,
      colYear: "Year",
      colNatShort: "Native-born",
      colForShort: "Foreign-born",
      colEuForShort: "EU-born",
      colNonEuShort: "Non-EU-born",
      colTotalShort: "Total",
      colGapPct: "Gap (pp)",
      colGapPps: "Gap (PPS)",
      colNotes: "Quality notes (Native / Foreign)",
      noteClean: "None",
      snapTitle: (geo) => `Origin Snapshot — ${geo}`,
      snapSubtitle:
        "Latest available year across all 5 origin-split indicators. Click any row to focus the chart above.",
      snapColIndicator: "Indicator",
      snapColYear: "Latest Year",
      snapColNat: "Native-born",
      snapColFor: "Foreign-born",
      snapColGap: "Gap (Native − Foreign)",
      snapColNotes: "Quality Notes",
      snapScopeSilc: "18+ · Total",
      snapFootnote:
        "EU-LFS (employment) and EU-SILC (poverty and income) are separate surveys with distinct age scopes and reference years, forming a cross-indicator country profile rather than linked individual records.",
      seriesShort: {
        NAT: "Native-born",
        FOR: "Foreign-born",
        EU_FOR: "EU-born (other EU27)",
        NON_EU_FOR: "Non-EU-born",
        TOTAL: "Total population",
      },
      breakLabel: (y) => `Break (${y})`,

      // Tab 3
      lblCrossX: "X-axis (Context indicator)",
      lblCrossY: "Y-axis (Public perception, 0–10)",
      lblCrossYear: "Reference Year",
      lblCrossHighlight: "Highlight Country",
      optNone: "None",
      crossGroupMacro: "Macro & Social Context",
      crossGroupLabor: "Labor Market & Origin Gaps",
      crossXDefs: {
        tec00114: {
          group: "macro",
          label: "GDP per capita (PPS, EU27 = 100)",
          short: "GDP per capita (EU27=100)",
          axis: "GDP per capita (PPS, EU27 = 100)",
          unitType: "index",
          unitLabel: "",
          signed: false,
          source: "tec00114",
        },
        tps00098: {
          group: "macro",
          label: "Social protection expenditure (% of GDP)",
          short: "Social protection (% GDP)",
          axis: "Social protection expenditure (% of GDP)",
          unitType: "pct2",
          unitLabel: "%",
          signed: false,
          source: "tps00098",
        },
        ilc_di12: {
          group: "macro",
          label: "Income inequality — Gini index (0–100)",
          short: "Gini index (0–100)",
          axis: "Gini index (0–100)",
          unitType: "gini",
          unitLabel: "",
          signed: false,
          source: "ilc_di12",
        },
        edat_lfse_03: {
          group: "macro",
          label: "Tertiary educational attainment (25–64, %)",
          short: "Tertiary attainment (%)",
          axis: "Tertiary educational attainment, 25–64 (%)",
          unitType: "pct",
          unitLabel: "%",
          signed: false,
          source: "edat_lfse_03",
        },
        TOTAL: {
          group: "labor",
          label: "Total employment rate (%)",
          short: "Total employment (%)",
          axis: "Total employment rate, 20–64 (%)",
          unitType: "pct",
          unitLabel: "%",
          signed: false,
          source: "lfsa_ergacob · TOTAL",
        },
        NAT: {
          group: "labor",
          label: "Native-born employment rate (%)",
          short: "Native employment (%)",
          axis: "Native-born employment rate, 20–64 (%)",
          unitType: "pct",
          unitLabel: "%",
          signed: false,
          source: "lfsa_ergacob · NAT",
        },
        FOR: {
          group: "labor",
          label: "Foreign-born employment rate (%)",
          short: "Foreign-born employment (%)",
          axis: "Foreign-born employment rate, 20–64 (%)",
          unitType: "pct",
          unitLabel: "%",
          signed: false,
          source: "lfsa_ergacob · FOR",
        },
        GAP: {
          group: "labor",
          label: "Employment gap, native − foreign-born (pp)",
          short: "Employment gap (pp)",
          axis: "Employment gap, native − foreign-born (pp)",
          unitType: "pct",
          unitLabel: " pp",
          signed: true,
          source: "lfsa_ergacob · NAT−FOR",
        },
        AROPE_GAP: {
          group: "labor",
          label: "Poverty/exclusion gap, foreign − native (pp)",
          short: "AROPE gap (pp)",
          axis: "Poverty/exclusion gap, foreign − native (pp)",
          unitType: "pct",
          unitLabel: " pp",
          signed: true,
          source: "ilc_peps06n · FOR−NAT",
        },
        INC_GAP: {
          group: "labor",
          label: "Median income gap, native − foreign-born (PPS)",
          short: "Income gap (PPS)",
          axis: "Median income gap, native − foreign-born (PPS)",
          unitType: "pps",
          unitLabel: " PPS",
          signed: true,
          source: "ilc_di16 · NAT−FOR",
        },
      },
      kpiCrossN: "Matched Countries (N)",
      kpiCrossNMeta: (tot) => `Sovereign countries out of ${tot} ESS11`,
      kpiCrossR: "Pearson r",
      kpiCrossRMeta: (yr) => `Linear correlation · ${yr}`,
      kpiCrossR2: "R²",
      kpiCrossR2Meta: (pct) => `${pct}% of cross-country variance`,
      kpiCrossInsufficient: "Insufficient sample",
      crossChartTitle: (yName, xName) => `${yName} vs. ${xName}`,
      crossChartSub: (yr) =>
        `Country-level comparison of ESS Round 11 (2023–2024 fieldwork) and Eurostat (${yr}). EU27 and Euro area aggregates excluded.`,
      crossYearFallback: (reqYr, effYr) =>
        `Note: ${effYr} is the latest available year for social protection expenditure (no ${reqYr} release yet); displaying ${effYr} values.`,
      crossKeySolid: "Standard country",
      crossKeyHollow: "Flagged value (b, d, e, p, u)",
      crossKeyHighlight: "Selected country",
      crossKeyOls: "OLS linear fit",
      crossEcoCallout:
        "Ecological correlation across countries only — does not imply individual-level causation.",
      crossExcludedPrefix: (yr) =>
        `Excluded ESS11 countries (${yr}, unavailable in Eurostat or missing data): `,
      crossExcludedNone: "No ESS11 countries excluded for this selection.",
      crossTableTitle: "Matched Countries Data",
      crossTableSub: (yr, xSrc, yKey) =>
        `Click column headers to sort. Reference year: ${yr}. Codes: ${xSrc} / ESS11 ${yKey}.`,
      crossFieldwork: "ESS fieldwork",
      crossSourceLabel: "Code",

      // Methodology
      methSummary: "Methodology, Sources & Limitations",
      methEssTitle: "European Social Survey (ESS11)",
      methOriginTitle: "Labor & EU-SILC Origin Datasets",
      methMacroTitle: "Macro Context Datasets",
      methRepTitle: "Neutrality, Flags & Reproducibility",
      methEssHtml: (meta) => {
        const s = meta.sources.ess11;
        return `
          <p><strong>Dataset:</strong> <code>${s.dataset}</code> (Round ${s.round}, edition ${s.edition}, prod. ${s.proddate}). DOI: <a href="https://doi.org/${s.doi}" target="_blank" rel="noopener noreferrer">${s.doi}</a>. Fieldwork: ${s.fieldwork[0]} to ${s.fieldwork[1]}.</p>
          <p><strong>Weighting &amp; missing codes:</strong> Estimates use <code>anweight</code> (<code>pspwght × pweight</code>). Strict filtering keeps <code>0–10</code> (excludes <code>77</code>, <code>88</code>, <code>99</code>) and <code>1–4</code> for <code>hincfel</code> (excludes <code>7</code>, <code>8</code>, <code>9</code>). <em>% High</em> = weighted share answering <code>7–10</code>.</p>
          <p><strong>Ukraine (UA) caveat:</strong> ${s.caveats.UA}</p>
        `;
      },
      methOriginHtml: (meta) => {
        const l = meta.sources.lfs;
        const si = meta.sources.silc_origin.indicators;
        return `
          <p><strong>Employment (EU-LFS):</strong> <code>${l.dataflow}</code> (${l.years[0]}–${l.years[1]}, updated ${l.last_update}). Major EU-LFS breaks occur in <strong>2005</strong> and <strong>2021</strong>.</p>
          <p><strong>Poverty &amp; income (EU-SILC, adults 18+, Total):</strong> <code>ilc_peps06n</code> (${si.ilc_peps06n.years[0]}–${si.ilc_peps06n.years[1]}), <code>ilc_li32</code> (${si.ilc_li32.years[0]}–${si.ilc_li32.years[1]}), <code>ilc_di16</code> in PPS (${si.ilc_di16.years[0]}–${si.ilc_di16.years[1]}), and <code>ilc_iw16</code> (${si.ilc_iw16.years[0]}–${si.ilc_iw16.years[1]}). Canonical EU27-2020 origin definitions only (<code>NAT</code>, <code>FOR</code>, <code>EU_FOR</code>, <code>NON_EU_FOR</code>); no <code>TOTAL</code> row exists in these four tables.</p>
        `;
      },
      methMacroHtml: (meta) => {
        const mi = meta.sources.macro.indicators;
        return `
          <ul>
            <li><code>tec00114</code> — GDP per capita in PPS, EU27 = 100 (${mi.tec00114.years[0]}–${mi.tec00114.years[1]}).</li>
            <li><code>tps00098</code> — Social protection expenditure, % of GDP (${mi.tps00098.years[0]}–${mi.tps00098.years[1]}).</li>
            <li><code>ilc_di12</code> — Gini coefficient of disposable income, 0–100 (${mi.ilc_di12.years[0]}–${mi.ilc_di12.years[1]}).</li>
            <li><code>edat_lfse_03</code> — Tertiary education attainment, 25–64, ISCED 5–8 (${mi.edat_lfse_03.years[0]}–${mi.edat_lfse_03.years[1]}).</li>
          </ul>
          <p style="margin-top:0.5rem;"><strong>Fiscal scope note:</strong> National social protection expenditure (<code>tps00098</code>) is a macro country-level aggregate and does <strong>not</strong> measure individual or origin-group net fiscal contributions.</p>
        `;
      },
      methRepHtml: () => `
        <p><strong>Eurostat quality notes:</strong>
          <span class="badge badge-flag-b">b</span> Break in series &nbsp;
          <span class="badge badge-flag-d">d</span> Definition differs &nbsp;
          <span class="badge badge-flag-e">e</span> Estimated &nbsp;
          <span class="badge badge-flag-p">p</span> Provisional &nbsp;
          <span class="badge badge-flag-u">u</span> Low reliability
        </p>
        <p>Country-level institutional aggregates only — no individual records, no sub-national mapping, no scoring, and no tracking. Tab 3 correlations are ecological and do not imply individual-level causation.</p>
        <p>Reproducible ETL: <code>scripts/build_data.py</code> (Python stdlib). Mirror queries: <code>sql/01_ess11_country_summary.sql</code>, <code>sql/02_lfsa_ergacob_summary.sql</code>, <code>sql/03_eurostat_macro_and_silc.sql</code>.</p>
      `,
      footerMeta: (date) =>
        `European Pulse · Static build · Processed data generated ${escapeHtml(
          date
        )} · Total payload < 1 MB · Built by <a href="https://github.com/nicholas-gabriel" target="_blank" rel="noopener noreferrer">Nicholas Gabriel</a>`,
    },

    fr: {
      pageTitle: "Pouls Européen — Tableau de bord de données institutionnelles",
      kicker: "Données institutionnelles européennes",
      title: "Pouls Européen",
      subtitle:
        "Perceptions publiques par pays (ESS vague 11), situation selon le pays de naissance et contexte macroéconomique (Eurostat).",
      tabEss: "Perceptions publiques (ESS11)",
      tabLfs: "Situation par origine",
      tabCross: "Perceptions vs Contexte macro",
      exportPng: "Exporter PNG",
      exportPdf: "Exporter PDF",
      exportCsv: "Exporter CSV",
      exportPngTitle: "Télécharger l'onglet actif complet en PNG 2x",
      exportPdfTitle: "Ouvrir l'aperçu avant impression / enregistrer en PDF",
      exportCsvTitle: "Télécharger le tableau affiché en CSV (UTF-8)",
      loading: "Chargement des données pré-agrégées…",
      loadError:
        "Impossible de charger ./data/processed/*.json. Si ouvert via file://, lancez un serveur local (ex. python -m http.server 8000).",
      chartLibError:
        "Chart.js n'a pas pu être chargé depuis jsDelivr CDN. Vérifiez votre connexion ou rechargez la page.",

      // Tab 1
      lblEssIndicator: "Indicateur",
      lblEssMetric: "Mesure",
      metricMean: "Moyenne pondérée (0–10)",
      metricHigh: "% Élevé (7–10)",
      groups: {
        trust: "Confiance institutionnelle",
        economy_governance: "Satisfaction économique et gouvernance",
        wellbeing_social: "Bien-être et confiance sociale",
        public_services: "Services publics",
        income: "Confort de revenu du ménage",
      },
      kpiPooled: "Référence européenne",
      kpiHighest: "Pays le plus élevé",
      kpiLowest: "Pays le plus bas",
      kpiValidSample: "Échantillon valide",
      kpiPooledMeta: "Pondéré par population · 30 pays",
      kpiValidMeta: (nMissing, nCountries) =>
        `${nCountries} pays · ${nMissing} exclus (manquants)`,
      kpiComfortPlus: "Confortable + Se débrouille",
      pooledLabel: "Ensemble pondéré (30 pays)",
      pooledShort: "Moy. pond.",
      essChartSubMean:
        "Moyenne pondérée classée sur une échelle de 0 à 10. La ligne pointillée indique la moyenne pondérée des 30 pays.",
      essChartSubHigh:
        "Part pondérée des répondants valides choisissant 7–10 sur l'échelle 0–10. La ligne pointillée indique la référence des 30 pays.",
      essChartSubHincfel:
        "Distribution à 100 % du ressenti sur le revenu du ménage, classée par part cumulée « Confortable + Se débrouille ».",
      essChartNote: "Plus élevé = plus positif / confiance plus forte",
      essChartNoteHincfel: "Part des réponses valides (%)",
      essFootnoteUA:
        "* Ukraine (UA) : selon le codebook ESS11, l'ajustement de post-stratification est fixé à 1,00 ; le poids démographique repose sur janvier 2022.",
      essTableTitle: "Tableau comparatif par pays",
      essTableSub:
        "Cliquez sur les en-têtes pour trier. Estimations pondérées (voir Méthodologie pour les détails techniques).",
      colRank: "Rang",
      colCountry: "Pays",
      colMean: "Moy. (0–10)",
      colPctHigh: "% Élevé (7–10)",
      colDelta: "vs Ensemble",
      colValid: "n valides",
      colComfort: "Confortable",
      colCoping: "Se débrouille",
      colDifficult: "Difficile",
      colVeryDiff: "Très difficile",
      uaBadge: "Note",
      uaTooltip:
        "Ukraine (UA) : post-stratification fixée à 1,00 ; pondération démographique basée sur janv. 2022 (codebook ESS11).",
      tooltipMissing: "Manquants / exclus",
      tooltipValid: "n valides",
      tooltipMeanAxis: "Moyenne pondérée (0–10)",
      tooltipVarPrefix: "Variable",

      // Tab 2
      lblLfsIndicator: "Indicateur",
      lblLfsGeo: "Pays / Agrégat",
      lblLfsAge: "Tranche d'âge",
      lblLfsSex: "Sexe",
      lblLfsTotal: "Afficher total",
      lblLfsScope: "Périmètre",
      scopeAdults: "18 ans et plus · Total",
      optAggregates: "Agrégats régionaux",
      optCountries: "Pays (A–Z)",
      optGroupLabor: "Marché du travail (EU-LFS)",
      optGroupSilc: "Pauvreté et revenus (EU-SILC, 18 ans et plus)",
      originIndicators: {
        lfsa_ergacob: {
          label: "Taux d'emploi (%)",
          yAxis: "Taux d'emploi (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: (age, sex) =>
            `Taux d'emploi annuel selon le pays de naissance (${age}, ${sex}, 1995–2025). Les lignes pointillées marquent les ruptures majeures EU-LFS (2005, 2021).`,
        },
        ilc_peps06n: {
          label: "Risque de pauvreté ou d'exclusion sociale (%)",
          yAxis: "Risque de pauvreté ou d'exclusion (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: () =>
            "Part annuelle des adultes (18 ans et plus) en risque de pauvreté ou d'exclusion sociale selon le pays de naissance (2015–2025).",
        },
        ilc_li32: {
          label: "Taux de risque de pauvreté (%)",
          yAxis: "Taux de risque de pauvreté (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: () =>
            "Part annuelle des adultes (18 ans et plus) sous le seuil de 60 % du revenu médian équivalent selon le pays de naissance (2015–2025).",
        },
        ilc_di16: {
          label: "Revenu net équivalent médian (SPA)",
          yAxis: "Revenu net équivalent médian (SPA)",
          unitType: "pps",
          unitLabel: "SPA",
          gapUnit: "SPA",
          sub: () =>
            "Revenu net équivalent médian annuel en standard de pouvoir d'achat (SPA) pour les adultes (18 ans et plus) selon le pays de naissance (2010–2025).",
        },
        ilc_iw16: {
          label: "Taux de pauvreté des travailleurs (%)",
          yAxis: "Taux de pauvreté des travailleurs (%)",
          unitType: "pct",
          unitLabel: "%",
          gapUnit: "pp",
          sub: () =>
            "Part annuelle des actifs occupés (18 ans et plus) en risque de pauvreté selon le pays de naissance (2010–2025).",
        },
      },
      kpiNat: "Nés dans le pays",
      kpiFor: "Nés à l'étranger",
      kpiGap: "Écart (Natifs − Nés à l'étranger)",
      kpiYearMeta: (y) => `Dernière année disponible : ${y}`,
      kpiGapMetaPct: (y) => `Points de pourcentage · ${y}`,
      kpiGapMetaPps: (y) => `Standard de pouvoir d'achat · ${y}`,
      kpiNoData: "Aucune donnée disponible",
      keySolid: "Valeur standard",
      keyHollow: "Valeur signalée (b, d, e, p, u — survoler pour détails)",
      originChartTitle: (geo, indLabel) => `${geo} — ${indLabel}`,
      originFootnote:
        "Notes qualité : b = rupture de série · d = définition différente · e = estimé · p = provisoire · u = faible fiabilité. Survolez un point pour les codes techniques.",
      originFlagAlertPrefix: (year) => `Note qualité dernière année (${year}) : `,
      originTableSummary: "Tableau annuel détaillé",
      originTableSub: (datasetCode) =>
        `Années les plus récentes en premier. Code source : ${datasetCode}.`,
      colYear: "Année",
      colNatShort: "Natifs",
      colForShort: "Nés à l'étranger",
      colEuForShort: "Nés UE",
      colNonEuShort: "Nés hors UE",
      colTotalShort: "Total",
      colGapPct: "Écart (pp)",
      colGapPps: "Écart (SPA)",
      colNotes: "Notes qualité (Natifs / Étr.)",
      noteClean: "Aucune",
      snapTitle: (geo) => `Aperçu selon l'origine — ${geo}`,
      snapSubtitle:
        "Dernière année disponible pour les 5 indicateurs selon l'origine. Cliquez sur une ligne pour afficher le graphique correspondant.",
      snapColIndicator: "Indicateur",
      snapColYear: "Dernière année",
      snapColNat: "Nés dans le pays",
      snapColFor: "Nés à l'étranger",
      snapColGap: "Écart (Natifs − Étrangers)",
      snapColNotes: "Notes qualité",
      snapScopeSilc: "18 ans+ · Total",
      snapFootnote:
        "L'EU-LFS (emploi) et l'EU-SILC (pauvreté et revenus) sont des enquêtes distinctes avec des tranches d'âge et années de référence propres ; elles forment un profil comparatif par pays sans appariement individuel.",
      seriesShort: {
        NAT: "Nés dans le pays",
        FOR: "Nés à l'étranger",
        EU_FOR: "Nés UE (autre État)",
        NON_EU_FOR: "Nés hors UE27",
        TOTAL: "Population totale",
      },
      breakLabel: (y) => `Rupture (${y})`,

      // Tab 3
      lblCrossX: "Axe X (Indicateur de contexte)",
      lblCrossY: "Axe Y (Perception publique, 0–10)",
      lblCrossYear: "Année de référence",
      lblCrossHighlight: "Pays sélectionné",
      optNone: "Aucun",
      crossGroupMacro: "Contexte macro et social",
      crossGroupLabor: "Marché du travail et écarts selon l'origine",
      crossXDefs: {
        tec00114: {
          group: "macro",
          label: "PIB par habitant (SPA, UE27 = 100)",
          short: "PIB par habitant (UE27=100)",
          axis: "PIB par habitant (SPA, UE27 = 100)",
          unitType: "index",
          unitLabel: "",
          signed: false,
          source: "tec00114",
        },
        tps00098: {
          group: "macro",
          label: "Dépenses de protection sociale (% du PIB)",
          short: "Protection sociale (% PIB)",
          axis: "Dépenses de protection sociale (% du PIB)",
          unitType: "pct2",
          unitLabel: " %",
          signed: false,
          source: "tps00098",
        },
        ilc_di12: {
          group: "macro",
          label: "Inégalités de revenus — Indice de Gini (0–100)",
          short: "Indice de Gini (0–100)",
          axis: "Indice de Gini (0–100)",
          unitType: "gini",
          unitLabel: "",
          signed: false,
          source: "ilc_di12",
        },
        edat_lfse_03: {
          group: "macro",
          label: "Diplômés du supérieur (25–64 ans, %)",
          short: "Diplômés supérieur (%)",
          axis: "Diplômés de l'enseignement supérieur, 25–64 ans (%)",
          unitType: "pct",
          unitLabel: " %",
          signed: false,
          source: "edat_lfse_03",
        },
        TOTAL: {
          group: "labor",
          label: "Taux d'emploi global (%)",
          short: "Emploi global (%)",
          axis: "Taux d'emploi global, 20–64 ans (%)",
          unitType: "pct",
          unitLabel: " %",
          signed: false,
          source: "lfsa_ergacob · TOTAL",
        },
        NAT: {
          group: "labor",
          label: "Taux d'emploi des natifs (%)",
          short: "Emploi natifs (%)",
          axis: "Taux d'emploi des natifs, 20–64 ans (%)",
          unitType: "pct",
          unitLabel: " %",
          signed: false,
          source: "lfsa_ergacob · NAT",
        },
        FOR: {
          group: "labor",
          label: "Taux d'emploi des nés à l'étranger (%)",
          short: "Emploi nés à l'étranger (%)",
          axis: "Taux d'emploi des nés à l'étranger, 20–64 ans (%)",
          unitType: "pct",
          unitLabel: " %",
          signed: false,
          source: "lfsa_ergacob · FOR",
        },
        GAP: {
          group: "labor",
          label: "Écart d'emploi, natifs − nés à l'étranger (pp)",
          short: "Écart d'emploi (pp)",
          axis: "Écart d'emploi, natifs − nés à l'étranger (pp)",
          unitType: "pct",
          unitLabel: " pp",
          signed: true,
          source: "lfsa_ergacob · NAT−FOR",
        },
        AROPE_GAP: {
          group: "labor",
          label: "Écart de pauvreté/exclusion, nés à l'étranger − natifs (pp)",
          short: "Écart AROPE (pp)",
          axis: "Écart pauvreté/exclusion, nés à l'étranger − natifs (pp)",
          unitType: "pct",
          unitLabel: " pp",
          signed: true,
          source: "ilc_peps06n · FOR−NAT",
        },
        INC_GAP: {
          group: "labor",
          label: "Écart de revenu médian, natifs − nés à l'étranger (SPA)",
          short: "Écart de revenu (SPA)",
          axis: "Écart de revenu médian, natifs − nés à l'étranger (SPA)",
          unitType: "pps",
          unitLabel: " SPA",
          signed: true,
          source: "ilc_di16 · NAT−FOR",
        },
      },
      kpiCrossN: "Pays comparés (N)",
      kpiCrossNMeta: (tot) => `Pays souverains sur ${tot} pays ESS11`,
      kpiCrossR: "r de Pearson",
      kpiCrossRMeta: (yr) => `Corrélation linéaire · ${yr}`,
      kpiCrossR2: "R²",
      kpiCrossR2Meta: (pct) => `${pct} % de la variance entre pays`,
      kpiCrossInsufficient: "Échantillon insuffisant",
      crossChartTitle: (yName, xName) => `${yName} vs ${xName}`,
      crossChartSub: (yr) =>
        `Comparaison par pays entre ESS vague 11 (terrain 2023–2024) et Eurostat (${yr}). Agrégats UE27 et zone euro exclus.`,
      crossYearFallback: (reqYr, effYr) =>
        `Note : ${effYr} est la dernière année disponible pour les dépenses de protection sociale (données ${reqYr} non publiées) ; affichage des valeurs ${effYr}.`,
      crossKeySolid: "Pays standard",
      crossKeyHollow: "Valeur signalée (b, d, e, p, u)",
      crossKeyHighlight: "Pays sélectionné",
      crossKeyOls: "Droite de régression MCO",
      crossEcoCallout:
        "Corrélation écologique agrégée par pays uniquement — n'implique pas de causalité au niveau individuel.",
      crossExcludedPrefix: (yr) =>
        `Pays ESS11 exclus (${yr}, absents d'Eurostat ou donnée manquante) : `,
      crossExcludedNone: "Aucun pays ESS11 exclu pour cette sélection.",
      crossTableTitle: "Données des pays comparés",
      crossTableSub: (yr, xSrc, yKey) =>
        `Cliquez sur les en-têtes pour trier. Année de référence : ${yr}. Codes : ${xSrc} / ESS11 ${yKey}.`,
      crossFieldwork: "Terrain ESS",
      crossSourceLabel: "Code",

      // Methodology
      methSummary: "Méthodologie, sources et limites",
      methEssTitle: "Enquête sociale européenne (ESS11)",
      methOriginTitle: "Jeux emploi et EU-SILC par origine",
      methMacroTitle: "Jeux de contexte macroéconomique",
      methRepTitle: "Neutralité, notes qualité et reproductibilité",
      methEssHtml: (meta) => {
        const s = meta.sources.ess11;
        return `
          <p><strong>Jeu :</strong> <code>${s.dataset}</code> (vague ${s.round}, édition ${s.edition}, prod. ${s.proddate}). DOI : <a href="https://doi.org/${s.doi}" target="_blank" rel="noopener noreferrer">${s.doi}</a>. Terrain : ${s.fieldwork[0]} au ${s.fieldwork[1]}.</p>
          <p><strong>Pondération et manquants :</strong> Estimations calculées avec <code>anweight</code> (<code>pspwght × pweight</code>). Filtrage strict sur <code>0–10</code> (exclut <code>77</code>, <code>88</code>, <code>99</code>) et <code>1–4</code> pour <code>hincfel</code> (exclut <code>7</code>, <code>8</code>, <code>9</code>). <em>% Élevé</em> = part pondérée répondant <code>7–10</code>.</p>
          <p><strong>Réserve Ukraine (UA) :</strong> Post-stratification fixée à 1,00 ; poids démographique basé sur janvier 2022.</p>
        `;
      },
      methOriginHtml: (meta) => {
        const l = meta.sources.lfs;
        const si = meta.sources.silc_origin.indicators;
        return `
          <p><strong>Emploi (EU-LFS) :</strong> <code>${l.dataflow}</code> (${l.years[0]}–${l.years[1]}, màj ${l.last_update}). Ruptures majeures EU-LFS en <strong>2005</strong> et <strong>2021</strong>.</p>
          <p><strong>Pauvreté et revenus (EU-SILC, 18 ans+, Total) :</strong> <code>ilc_peps06n</code> (${si.ilc_peps06n.years[0]}–${si.ilc_peps06n.years[1]}), <code>ilc_li32</code> (${si.ilc_li32.years[0]}–${si.ilc_li32.years[1]}), <code>ilc_di16</code> en SPA (${si.ilc_di16.years[0]}–${si.ilc_di16.years[1]}) et <code>ilc_iw16</code> (${si.ilc_iw16.years[0]}–${si.ilc_iw16.years[1]}). Définitions UE27-2020 uniquement (<code>NAT</code>, <code>FOR</code>, <code>EU_FOR</code>, <code>NON_EU_FOR</code>) ; aucune ligne <code>TOTAL</code> n'existe dans ces quatre tables.</p>
        `;
      },
      methMacroHtml: (meta) => {
        const mi = meta.sources.macro.indicators;
        return `
          <ul>
            <li><code>tec00114</code> — PIB par habitant en SPA, UE27 = 100 (${mi.tec00114.years[0]}–${mi.tec00114.years[1]}).</li>
            <li><code>tps00098</code> — Dépenses de protection sociale, % du PIB (${mi.tps00098.years[0]}–${mi.tps00098.years[1]}).</li>
            <li><code>ilc_di12</code> — Coefficient de Gini du revenu disponible, 0–100 (${mi.ilc_di12.years[0]}–${mi.ilc_di12.years[1]}).</li>
            <li><code>edat_lfse_03</code> — Diplômés du supérieur, 25–64 ans, CITE 5–8 (${mi.edat_lfse_03.years[0]}–${mi.edat_lfse_03.years[1]}).</li>
          </ul>
          <p style="margin-top:0.5rem;"><strong>Note de périmètre fiscal :</strong> Les dépenses nationales de protection sociale (<code>tps00098</code>) sont un agrégat macroéconomique par pays et ne mesurent <strong>pas</strong> les contributions fiscales nettes individuelles ou par groupe d'origine.</p>
        `;
      },
      methRepHtml: () => `
        <p><strong>Notes qualité Eurostat :</strong>
          <span class="badge badge-flag-b">b</span> Rupture de série &nbsp;
          <span class="badge badge-flag-d">d</span> Définition différente &nbsp;
          <span class="badge badge-flag-e">e</span> Estimé &nbsp;
          <span class="badge badge-flag-p">p</span> Provisoire &nbsp;
          <span class="badge badge-flag-u">u</span> Faible fiabilité
        </p>
        <p>Agrégats institutionnels par pays uniquement — aucune donnée individuelle, aucune carte infranationale, aucun score et aucun suivi utilisateur. Les corrélations de l'onglet 3 sont écologiques et n'impliquent pas de causalité individuelle.</p>
        <p>ETL reproductible : <code>scripts/build_data.py</code> (stdlib Python). Requêtes miroirs : <code>sql/01_ess11_country_summary.sql</code>, <code>sql/02_lfsa_ergacob_summary.sql</code>, <code>sql/03_eurostat_macro_and_silc.sql</code>.</p>
      `,
      footerMeta: (date) =>
        `Pouls Européen · Application statique · Données générées le ${escapeHtml(
          date
        )} · Poids total < 1 Mo · Conçu par <a href="https://github.com/nicholas-gabriel" target="_blank" rel="noopener noreferrer">Nicholas Gabriel</a>`,
    },
  };

  const state = {
    lang: "en",
    activeTab: "ess",
    essIndicator: "trstprl",
    essMetric: "mean",
    essSort: { col: "value", dir: "desc" },
    originIndicator: "lfsa_ergacob",
    lfsGeo: "FR",
    lfsAge: "Y20-64",
    lfsSex: "T",
    lfsShowTotal: false,
    lfsHiddenSeries: new Set(),
    crossX: "tec00114",
    crossY: "stfeco",
    crossYear: 2024,
    crossHighlight: "FR",
    crossSort: { col: "x", dir: "desc" },
    data: {
      meta: null,
      ess: null,
      lfs: null,
      macro: null,
      silc: null,
    },
    charts: {
      ess: null,
      lfs: null,
      cross: null,
    },
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "status-banner",
      "txt-loading",
      "txt-kicker",
      "txt-title",
      "txt-subtitle",
      "txt-tab-ess",
      "txt-tab-lfs",
      "txt-tab-cross",
      "btn-export-png",
      "btn-export-pdf",
      "btn-export-csv",
      "tab-ess",
      "tab-lfs",
      "tab-cross",
      "panel-ess",
      "panel-lfs",
      "panel-cross",
      // Tab 1
      "lbl-ess-indicator",
      "lbl-ess-metric",
      "ess-indicator",
      "ess-metric-group",
      "btn-metric-mean",
      "btn-metric-high",
      "kpi-ess-pooled-lbl",
      "kpi-ess-pooled-val",
      "kpi-ess-pooled-meta",
      "kpi-ess-max-lbl",
      "kpi-ess-max-val",
      "kpi-ess-max-meta",
      "kpi-ess-min-lbl",
      "kpi-ess-min-val",
      "kpi-ess-min-meta",
      "kpi-ess-n-lbl",
      "kpi-ess-n-val",
      "kpi-ess-n-meta",
      "ess-chart-title",
      "ess-chart-subtitle",
      "ess-chart-note",
      "ess-chart",
      "ess-chart-footnote",
      "ess-table-summary",
      "ess-table-subtitle",
      "ess-table-head",
      "ess-table-body",
      // Tab 2
      "lbl-lfs-indicator",
      "lfs-indicator",
      "lbl-lfs-geo",
      "lbl-lfs-age",
      "lbl-lfs-sex",
      "lbl-lfs-total",
      "lbl-lfs-scope",
      "txt-lfs-scope",
      "lfs-age-group",
      "lfs-sex-group",
      "lfs-total-group",
      "lfs-scope-group",
      "lfs-geo",
      "lfs-age",
      "lfs-sex",
      "lfs-show-total",
      "kpi-lfs-nat-lbl",
      "kpi-lfs-nat-val",
      "kpi-lfs-nat-flags",
      "kpi-lfs-nat-meta",
      "kpi-lfs-for-lbl",
      "kpi-lfs-for-val",
      "kpi-lfs-for-flags",
      "kpi-lfs-for-meta",
      "kpi-lfs-gap-lbl",
      "kpi-lfs-gap-val",
      "kpi-lfs-gap-flags",
      "kpi-lfs-gap-meta",
      "lfs-flag-alert",
      "lfs-chart-title",
      "lfs-chart-subtitle",
      "lfs-legend",
      "txt-key-solid",
      "txt-key-hollow",
      "lfs-chart",
      "lfs-chart-footnote",
      "lfs-snapshot-title",
      "lfs-snapshot-subtitle",
      "lfs-snapshot-head",
      "lfs-snapshot-body",
      "lfs-snapshot-footnote",
      "lfs-table-summary",
      "lfs-table-subtitle",
      "lfs-table-head",
      "lfs-table-body",
      // Tab 3
      "lbl-cross-x",
      "lbl-cross-y",
      "lbl-cross-year",
      "lbl-cross-highlight",
      "cross-x",
      "cross-y",
      "cross-year",
      "cross-highlight",
      "cross-year-notice",
      "kpi-cross-n-lbl",
      "kpi-cross-n-val",
      "kpi-cross-n-meta",
      "kpi-cross-r-lbl",
      "kpi-cross-r-val",
      "kpi-cross-r-meta",
      "kpi-cross-r2-lbl",
      "kpi-cross-r2-val",
      "kpi-cross-r2-meta",
      "cross-chart-title",
      "cross-chart-subtitle",
      "txt-cross-key-solid",
      "txt-cross-key-hollow",
      "txt-cross-key-highlight",
      "txt-cross-key-ols",
      "cross-chart",
      "cross-eco-callout",
      "cross-excluded-note",
      "cross-table-summary",
      "cross-table-subtitle",
      "cross-table-head",
      "cross-table-body",
      // Methodology
      "meth-summary",
      "meth-content",
      "footer-meta",
    ];
    for (const id of ids) {
      els[id] = document.getElementById(id);
    }
  }

  function t() {
    return I18N[state.lang];
  }

  function locale() {
    return state.lang === "fr" ? "fr-FR" : "en-US";
  }

  function fmtNum(val, decimals = 1) {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    return new Intl.NumberFormat(locale(), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
  }

  function fmtAxisTick(val, maxDec = 1) {
    if (val === null || val === undefined || Number.isNaN(val)) return "";
    return new Intl.NumberFormat(locale(), {
      minimumFractionDigits: 0,
      maximumFractionDigits: maxDec,
    }).format(val);
  }

  function fmtInt(val) {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(val);
  }

  function fmtDelta(val, decimals = 2, suffix = "") {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    if (Math.abs(val) < 1e-9) return `0${suffix}`;
    const absStr = decimals === 0 ? fmtInt(Math.abs(val)) : fmtNum(Math.abs(val), decimals);
    const sign = val > 0 ? "+" : "−";
    return `${sign}${absStr}${suffix}`;
  }

  function fmtUnitVal(val, unitType, unitLabel = "", signed = false) {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    const pctSpace = state.lang === "fr" && unitLabel === "%" ? " %" : unitLabel;
    if (unitType === "pps") {
      const spUnit = state.lang === "fr" ? " SPA" : " PPS";
      return signed ? fmtDelta(val, 0, spUnit) : `${fmtInt(val)}${spUnit}`;
    }
    if (unitType === "pct2") {
      return signed ? fmtDelta(val, 2, pctSpace) : `${fmtNum(val, 2)}${pctSpace}`;
    }
    if (unitType === "index") {
      return signed ? fmtDelta(val, 0, pctSpace) : `${fmtInt(Math.round(val))}${pctSpace}`;
    }
    if (unitType === "gini") {
      return signed ? fmtDelta(val, 1, pctSpace) : `${fmtNum(val, 1)}${pctSpace}`;
    }
    return signed ? fmtDelta(val, 1, pctSpace) : `${fmtNum(val, 1)}${pctSpace}`;
  }

  function countryName(code) {
    const entry = state.data.meta.countries[code];
    if (!entry) return code;
    return entry[state.lang] || entry.en || code;
  }

  function indicatorInfo(key) {
    return state.data.meta.ess_indicators.find((d) => d.key === key);
  }

  function flagLabel(ch) {
    const flags = state.data.meta.eurostat_flags || state.data.meta.sources.lfs.flags;
    if (!flags[ch]) return ch;
    return flags[ch][state.lang] || flags[ch].en || ch;
  }

  function decodeFlagString(flagStr) {
    if (!flagStr) return [];
    return flagStr.split("").filter((ch) => VALID_FLAGS.has(ch));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderFlagBadges(flagStr) {
    const chars = decodeFlagString(flagStr);
    if (!chars.length) return "";
    return chars
      .map(
        (ch) =>
          `<span class="badge badge-flag-${ch}" title="${escapeHtml(
            `${ch}: ${flagLabel(ch)}`
          )}">${ch}</span>`
      )
      .join("");
  }

  function describeFlagsInline(flagStr) {
    const chars = decodeFlagString(flagStr);
    return chars.map((ch) => `${ch} (${flagLabel(ch)})`).join(", ");
  }

  // =========================================================================
  // Custom Chart.js Plugins
  // =========================================================================
  const essBenchmarkPlugin = {
    id: "essBenchmarkLine",
    afterDatasetsDraw(chart, args, opts) {
      if (!opts || opts.value === null || opts.value === undefined) return;
      const { ctx, chartArea, scales } = chart;
      const xScale = scales.x;
      if (!xScale || !chartArea) return;
      const x = xScale.getPixelForValue(opts.value);
      if (x < chartArea.left || x > chartArea.right) return;

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 1.75;
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();
      ctx.setLineDash([]);

      const label = opts.label || "";
      ctx.font = "600 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      const textWidth = ctx.measureText(label).width;
      const padX = 6;
      const pillW = textWidth + padX * 2;
      const pillH = 19;
      let pillX = x - pillW / 2;
      pillX = Math.max(chartArea.left, Math.min(chartArea.right - pillW, pillX));
      const pillY = chartArea.top - pillH - 4;

      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = "#e6bf73";
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(pillX, pillY, pillW, pillH, 3);
      } else {
        ctx.rect(pillX, pillY, pillW, pillH);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#92400e";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
      ctx.restore();
    },
  };

  const lfsBreakPlugin = {
    id: "lfsBreakLines",
    beforeDatasetsDraw(chart, args, opts) {
      if (!opts || !Array.isArray(opts.breakYears) || !opts.years || !opts.breakYears.length) {
        return;
      }
      const { ctx, chartArea, scales } = chart;
      const xScale = scales.x;
      if (!xScale || !chartArea) return;

      ctx.save();
      ctx.font = "600 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      for (const yr of opts.breakYears) {
        const idx = opts.years.indexOf(yr);
        if (idx === -1) continue;
        const x = xScale.getPixelForValue(idx);
        if (x < chartArea.left || x > chartArea.right) continue;

        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(180, 83, 9, 0.45)";
        ctx.lineWidth = 1.25;
        ctx.moveTo(x, chartArea.top);
        ctx.lineTo(x, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);

        const label = opts.labelFn ? opts.labelFn(yr) : `b: ${yr}`;
        const tw = ctx.measureText(label).width;
        const padX = 5;
        const pillW = tw + padX * 2;
        const pillH = 16;
        let pillX = x - pillW / 2;
        pillX = Math.max(chartArea.left + 2, Math.min(chartArea.right - pillW - 2, pillX));
        const pillY = chartArea.top + 6;

        ctx.fillStyle = "rgba(255, 251, 235, 0.92)";
        ctx.strokeStyle = "rgba(217, 155, 67, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(pillX, pillY, pillW, pillH, 3);
        } else {
          ctx.rect(pillX, pillY, pillW, pillH);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#92400e";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
      }
      ctx.restore();
    },
  };

  const scatterLabelsPlugin = {
    id: "scatterIsoLabels",
    afterDatasetsDraw(chart, args, opts) {
      if (!opts || !Array.isArray(opts.points)) return;
      const meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data || !meta.data.length) return;
      const { ctx, chartArea } = chart;
      if (!chartArea) return;

      ctx.save();
      const placed = [];
      const overlaps = (a, b) =>
        !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

      const order = opts.points
        .map((p, idx) => ({ p, idx }))
        .sort((a, b) =>
          a.p.code === opts.highlight ? -1 : b.p.code === opts.highlight ? 1 : 0
        );

      for (const { p, idx } of order) {
        const el = meta.data[idx];
        if (!el) continue;
        const isHi = p.code === opts.highlight;
        ctx.font = isHi
          ? "700 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          : "600 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        const tw = ctx.measureText(p.code).width;
        const th = isHi ? 12 : 11;
        const pad = isHi ? 9 : 7;

        const candidates = [
          { x: el.x + pad, y: el.y - th - 1 },
          { x: el.x + pad, y: el.y - th / 2 },
          { x: el.x + pad, y: el.y + 3 },
          { x: el.x - tw - pad, y: el.y - th - 1 },
          { x: el.x - tw - pad, y: el.y - th / 2 },
          { x: el.x - tw - pad, y: el.y + 3 },
          { x: el.x - tw / 2, y: el.y - th - pad },
          { x: el.x - tw / 2, y: el.y + pad },
        ];

        let chosen = null;
        for (const c of candidates) {
          const box = { x1: c.x - 1, y1: c.y - 1, x2: c.x + tw + 1, y2: c.y + th + 1 };
          if (
            box.x1 < chartArea.left + 1 ||
            box.x2 > chartArea.right - 1 ||
            box.y1 < chartArea.top + 1 ||
            box.y2 > chartArea.bottom - 1
          ) {
            continue;
          }
          if (!placed.some((other) => overlaps(box, other))) {
            chosen = { x: c.x, y: c.y, box };
            break;
          }
        }
        if (!chosen) {
          const fallback = candidates[0];
          const clampedX = Math.max(
            chartArea.left + 2,
            Math.min(chartArea.right - tw - 2, fallback.x)
          );
          const clampedY = Math.max(
            chartArea.top + 2,
            Math.min(chartArea.bottom - th - 2, fallback.y)
          );
          chosen = {
            x: clampedX,
            y: clampedY,
            box: { x1: clampedX, y1: clampedY, x2: clampedX + tw, y2: clampedY + th },
          };
        }
        placed.push(chosen.box);

        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.strokeText(p.code, chosen.x, chosen.y);
        ctx.fillStyle = isHi ? "#92400e" : "#334155";
        ctx.fillText(p.code, chosen.x, chosen.y);
      }
      ctx.restore();
    },
  };

  // =========================================================================
  // Controls & Translation Updates
  // =========================================================================
  function populateEssIndicatorSelect() {
    const tr = t();
    const groupsOrder = [
      { id: "trust", items: [] },
      { id: "economy_governance", items: [] },
      { id: "wellbeing_social", items: [] },
      { id: "public_services", items: [] },
      { id: "income", items: [] },
    ];
    const groupMap = Object.fromEntries(groupsOrder.map((g) => [g.id, g.items]));

    for (const ind of state.data.meta.ess_indicators) {
      if (ind.key === "hincfel") {
        groupMap.income.push(ind);
      } else if (groupMap[ind.group]) {
        groupMap[ind.group].push(ind);
      }
    }

    els["ess-indicator"].innerHTML = groupsOrder
      .filter((g) => g.items.length > 0)
      .map((g) => {
        const opts = g.items
          .map(
            (ind) =>
              `<option value="${escapeHtml(ind.key)}">${escapeHtml(ind[state.lang])}</option>`
          )
          .join("");
        return `<optgroup label="${escapeHtml(tr.groups[g.id])}">${opts}</optgroup>`;
      })
      .join("");
    els["ess-indicator"].value = state.essIndicator;
  }

  function populateOriginIndicatorSelect() {
    const tr = t();
    const defs = tr.originIndicators;
    els["lfs-indicator"].innerHTML =
      `<optgroup label="${escapeHtml(tr.optGroupLabor)}">` +
      `<option value="lfsa_ergacob">${escapeHtml(defs.lfsa_ergacob.label)}</option>` +
      `</optgroup><optgroup label="${escapeHtml(tr.optGroupSilc)}">` +
      ["ilc_peps06n", "ilc_li32", "ilc_di16", "ilc_iw16"]
        .map((k) => `<option value="${k}">${escapeHtml(defs[k].label)}</option>`)
        .join("") +
      `</optgroup>`;
    els["lfs-indicator"].value = state.originIndicator;
  }

  function populateLfsSelects() {
    const tr = t();
    const isLabor = state.originIndicator === "lfsa_ergacob";
    const geoFlag = isLabor ? "in_lfs" : "in_silc";
    const countries = state.data.meta.countries;

    const aggregates = [];
    const nationCodes = [];
    for (const [code, info] of Object.entries(countries)) {
      if (!info[geoFlag]) continue;
      if (info.is_aggregate) {
        aggregates.push(code);
      } else {
        nationCodes.push(code);
      }
    }
    aggregates.sort((a, b) => (a === "EU27" ? -1 : b === "EU27" ? 1 : a.localeCompare(b)));
    nationCodes.sort((a, b) =>
      countryName(a).localeCompare(countryName(b), state.lang)
    );

    if (!aggregates.includes(state.lfsGeo) && !nationCodes.includes(state.lfsGeo)) {
      state.lfsGeo = nationCodes.includes("FR") ? "FR" : nationCodes[0] || aggregates[0];
    }

    els["lfs-geo"].innerHTML =
      `<optgroup label="${escapeHtml(tr.optAggregates)}">` +
      aggregates
        .map(
          (code) =>
            `<option value="${code}">${escapeHtml(countryName(code))} (${code})</option>`
        )
        .join("") +
      `</optgroup><optgroup label="${escapeHtml(tr.optCountries)}">` +
      nationCodes
        .map(
          (code) =>
            `<option value="${code}">${escapeHtml(countryName(code))}</option>`
        )
        .join("") +
      `</optgroup>`;
    els["lfs-geo"].value = state.lfsGeo;

    const dims = state.data.meta.sources.lfs.dimensions;
    els["lfs-age"].innerHTML = state.data.lfs.ages
      .map(
        (age) =>
          `<option value="${age}">${escapeHtml(dims.ages[age][state.lang])}</option>`
      )
      .join("");
    els["lfs-age"].value = state.lfsAge;

    els["lfs-sex"].innerHTML = state.data.lfs.sexes
      .map(
        (sex) =>
          `<option value="${sex}">${escapeHtml(dims.sexes[sex][state.lang])}</option>`
      )
      .join("");
    els["lfs-sex"].value = state.lfsSex;
  }

  function populateCrossSelects() {
    const tr = t();
    const macroKeys = ["tec00114", "tps00098", "ilc_di12", "edat_lfse_03"];
    const laborKeys = ["TOTAL", "NAT", "FOR", "GAP", "AROPE_GAP", "INC_GAP"];

    els["cross-x"].innerHTML =
      `<optgroup label="${escapeHtml(tr.crossGroupMacro)}">` +
      macroKeys
        .map((k) => `<option value="${k}">${escapeHtml(tr.crossXDefs[k].label)}</option>`)
        .join("") +
      `</optgroup><optgroup label="${escapeHtml(tr.crossGroupLabor)}">` +
      laborKeys
        .map((k) => `<option value="${k}">${escapeHtml(tr.crossXDefs[k].label)}</option>`)
        .join("") +
      `</optgroup>`;
    els["cross-x"].value = state.crossX;

    const groupsOrder = [
      { id: "trust", items: [] },
      { id: "economy_governance", items: [] },
      { id: "wellbeing_social", items: [] },
      { id: "public_services", items: [] },
    ];
    const groupMap = Object.fromEntries(groupsOrder.map((g) => [g.id, g.items]));
    for (const ind of state.data.meta.ess_indicators) {
      if (ind.key === "hincfel") continue;
      if (groupMap[ind.group]) groupMap[ind.group].push(ind);
    }
    els["cross-y"].innerHTML = groupsOrder
      .filter((g) => g.items.length > 0)
      .map((g) => {
        const opts = g.items
          .map(
            (ind) =>
              `<option value="${escapeHtml(ind.key)}">${escapeHtml(ind[state.lang])}</option>`
          )
          .join("");
        return `<optgroup label="${escapeHtml(tr.groups[g.id])}">${opts}</optgroup>`;
      })
      .join("");
    els["cross-y"].value = state.crossY;

    const refYears = [2023, 2024, 2025].filter((y) =>
      state.data.lfs.years.includes(y)
    );
    els["cross-year"].innerHTML = refYears
      .map((y) => `<option value="${y}">${y}</option>`)
      .join("");
    els["cross-year"].value = String(state.crossYear);

    updateCrossHighlightOptions([]);
  }

  function updateCrossHighlightOptions(matchedPoints) {
    const tr = t();
    const prev = state.crossHighlight;
    const sorted = [...matchedPoints].sort((a, b) =>
      a.name.localeCompare(b.name, state.lang)
    );
    els["cross-highlight"].innerHTML = [
      `<option value="">${escapeHtml(tr.optNone)}</option>`,
    ]
      .concat(
        sorted.map(
          (p) =>
            `<option value="${p.code}">${escapeHtml(p.name)} (${p.code})</option>`
        )
      )
      .join("");
    els["cross-highlight"].value =
      prev && sorted.some((p) => p.code === prev) ? prev : "";
  }

  function applyTranslations() {
    const tr = t();
    document.documentElement.lang = state.lang;
    document.title = tr.pageTitle;

    els["txt-kicker"].textContent = tr.kicker;
    els["txt-title"].textContent = tr.title;
    els["txt-subtitle"].textContent = tr.subtitle;
    els["txt-tab-ess"].textContent = tr.tabEss;
    els["txt-tab-lfs"].textContent = tr.tabLfs;
    els["txt-tab-cross"].textContent = tr.tabCross;
    els["btn-export-png"].textContent = tr.exportPng;
    els["btn-export-png"].title = tr.exportPngTitle;
    els["btn-export-pdf"].textContent = tr.exportPdf;
    els["btn-export-pdf"].title = tr.exportPdfTitle;
    els["btn-export-csv"].textContent = tr.exportCsv;
    els["btn-export-csv"].title = tr.exportCsvTitle;

    // Tab 1
    els["lbl-ess-indicator"].textContent = tr.lblEssIndicator;
    els["lbl-ess-metric"].textContent = tr.lblEssMetric;
    els["btn-metric-mean"].textContent = tr.metricMean;
    els["btn-metric-high"].textContent = tr.metricHigh;
    els["ess-table-summary"].textContent = tr.essTableTitle;
    els["ess-table-subtitle"].textContent = tr.essTableSub;

    // Tab 2
    els["lbl-lfs-indicator"].textContent = tr.lblLfsIndicator;
    els["lbl-lfs-geo"].textContent = tr.lblLfsGeo;
    els["lbl-lfs-age"].textContent = tr.lblLfsAge;
    els["lbl-lfs-sex"].textContent = tr.lblLfsSex;
    els["lbl-lfs-total"].textContent = tr.lblLfsTotal;
    els["lbl-lfs-scope"].textContent = tr.lblLfsScope;
    els["txt-lfs-scope"].textContent = tr.scopeAdults;
    els["kpi-lfs-nat-lbl"].textContent = tr.kpiNat;
    els["kpi-lfs-for-lbl"].textContent = tr.kpiFor;
    els["kpi-lfs-gap-lbl"].textContent = tr.kpiGap;
    els["txt-key-solid"].textContent = tr.keySolid;
    els["txt-key-hollow"].textContent = tr.keyHollow;
    els["lfs-chart-footnote"].textContent = tr.originFootnote;
    els["lfs-snapshot-footnote"].textContent = tr.snapFootnote;
    els["lfs-table-summary"].textContent = tr.originTableSummary;

    // Tab 3
    els["lbl-cross-x"].textContent = tr.lblCrossX;
    els["lbl-cross-y"].textContent = tr.lblCrossY;
    els["lbl-cross-year"].textContent = tr.lblCrossYear;
    els["lbl-cross-highlight"].textContent = tr.lblCrossHighlight;
    els["kpi-cross-n-lbl"].textContent = tr.kpiCrossN;
    els["kpi-cross-r-lbl"].textContent = tr.kpiCrossR;
    els["kpi-cross-r2-lbl"].textContent = tr.kpiCrossR2;
    els["cross-eco-callout"].textContent = tr.crossEcoCallout;
    els["cross-table-summary"].textContent = tr.crossTableTitle;
    els["txt-cross-key-solid"].textContent = tr.crossKeySolid;
    els["txt-cross-key-hollow"].textContent = tr.crossKeyHollow;
    els["txt-cross-key-highlight"].textContent = tr.crossKeyHighlight;
    els["txt-cross-key-ols"].textContent = tr.crossKeyOls;

    // Methodology (4 clean blocks in 2x2 grid)
    els["meth-summary"].textContent = tr.methSummary;
    els["meth-content"].innerHTML = `
      <div class="meth-block">
        <h3>${escapeHtml(tr.methEssTitle)}</h3>
        ${tr.methEssHtml(state.data.meta)}
      </div>
      <div class="meth-block">
        <h3>${escapeHtml(tr.methOriginTitle)}</h3>
        ${tr.methOriginHtml(state.data.meta)}
      </div>
      <div class="meth-block">
        <h3>${escapeHtml(tr.methMacroTitle)}</h3>
        ${tr.methMacroHtml(state.data.meta)}
      </div>
      <div class="meth-block">
        <h3>${escapeHtml(tr.methRepTitle)}</h3>
        ${tr.methRepHtml()}
      </div>
    `;
    els["footer-meta"].innerHTML = tr.footerMeta(state.data.meta.generated_at);

    populateEssIndicatorSelect();
    populateOriginIndicatorSelect();
    populateLfsSelects();
    populateCrossSelects();
  }

  // =========================================================================
  // Tab 1 Rendering (ESS11)
  // =========================================================================
  function renderEssTab() {
    const tr = t();
    const ind = indicatorInfo(state.essIndicator);
    const isHincfel = state.essIndicator === "hincfel";

    els["ess-metric-group"].style.display = isHincfel ? "none" : "flex";
    els["ess-chart-footnote"].textContent = tr.essFootnoteUA;

    if (isHincfel) {
      renderEssHincfel(ind);
    } else {
      renderEssScale(ind);
    }
  }

  function renderEssScale(ind) {
    const tr = t();
    const metric = state.essMetric;
    const isHigh = metric === "pct_high";
    const decimals = isHigh ? 1 : 2;
    const suffix = isHigh ? (state.lang === "fr" ? " %" : "%") : "";

    const pooledItem = state.data.ess.pooled.means[ind.key];
    const pooledVal = pooledItem[metric];

    const rows = state.data.ess.countries.map((c) => {
      const m = c.means[ind.key];
      const val = m[metric];
      return {
        code: c.code,
        name: countryName(c.code),
        value: val,
        delta: val !== null && pooledVal !== null ? val - pooledVal : null,
        n_valid: m.n_valid,
        n_missing: m.n_missing,
      };
    });

    const ranked = [...rows].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
    ranked.forEach((r, i) => {
      r.rank = i + 1;
    });

    const highest = ranked[0];
    const lowest = ranked[ranked.length - 1];

    els["kpi-ess-pooled-lbl"].textContent = tr.kpiPooled;
    els["kpi-ess-pooled-val"].textContent = `${fmtNum(pooledVal, decimals)}${suffix}`;
    els["kpi-ess-pooled-meta"].textContent = tr.kpiPooledMeta;

    els["kpi-ess-max-lbl"].textContent = tr.kpiHighest;
    els["kpi-ess-max-val"].textContent = `${fmtNum(highest.value, decimals)}${suffix}`;
    els["kpi-ess-max-meta"].textContent = `${highest.name} (${highest.code})`;

    els["kpi-ess-min-lbl"].textContent = tr.kpiLowest;
    els["kpi-ess-min-val"].textContent = `${fmtNum(lowest.value, decimals)}${suffix}`;
    els["kpi-ess-min-meta"].textContent = `${lowest.name} (${lowest.code})`;

    els["kpi-ess-n-lbl"].textContent = tr.kpiValidSample;
    els["kpi-ess-n-val"].textContent = fmtInt(pooledItem.n_valid);
    els["kpi-ess-n-meta"].textContent = tr.kpiValidMeta(
      fmtInt(pooledItem.n_missing),
      rows.length
    );

    els["ess-chart-title"].textContent = ind[state.lang];
    els["ess-chart-subtitle"].textContent = isHigh
      ? tr.essChartSubHigh
      : tr.essChartSubMean;
    els["ess-chart-note"].textContent = tr.essChartNote;

    if (state.charts.ess) state.charts.ess.destroy();

    const maxAxis = isHigh
      ? Math.min(100, Math.max(80, Math.ceil((highest.value + 6) / 10) * 10))
      : 10;

    state.charts.ess = new Chart(els["ess-chart"].getContext("2d"), {
      type: "bar",
      data: {
        labels: ranked.map((r) => `${r.name}${r.code === "UA" ? "*" : ""}`),
        datasets: [
          {
            label: isHigh ? tr.metricHigh : tr.metricMean,
            data: ranked.map((r) => r.value),
            backgroundColor: ranked.map((r) =>
              r.value >= pooledVal ? PALETTE.navy : PALETTE.slate
            ),
            hoverBackgroundColor: PALETTE.teal,
            borderRadius: 2,
            barThickness: 16,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 26, right: 20, bottom: 4, left: 4 } },
        animation: { duration: 250 },
        plugins: {
          legend: { display: false },
          essBenchmarkLine: {
            value: pooledVal,
            label: `${tr.pooledShort}: ${fmtNum(pooledVal, decimals)}${suffix}`,
          },
          tooltip: {
            backgroundColor: "#142033",
            titleFont: { size: 12, weight: "600" },
            bodyFont: { size: 12 },
            padding: 10,
            cornerRadius: 4,
            callbacks: {
              title(items) {
                const r = ranked[items[0].dataIndex];
                return `${r.rank}. ${r.name} (${r.code})${r.code === "UA" ? " *" : ""}`;
              },
              label(item) {
                const r = ranked[item.dataIndex];
                return `${isHigh ? tr.colPctHigh : tr.colMean}: ${fmtNum(
                  r.value,
                  decimals
                )}${suffix}`;
              },
              afterLabel(item) {
                const r = ranked[item.dataIndex];
                const lines = [
                  `${tr.colDelta}: ${fmtDelta(r.delta, decimals, suffix)}`,
                  `${tr.tooltipValid}: ${fmtInt(r.n_valid)} · ${tr.tooltipMissing}: ${fmtInt(
                    r.n_missing
                  )}`,
                  `${tr.tooltipVarPrefix}: ${ind.key} · anweight`,
                ];
                if (r.code === "UA") {
                  lines.push(`${tr.uaBadge}: post-strat. = ${fmtNum(1, 2)}`);
                }
                return lines;
              },
            },
          },
        },
        scales: {
          x: {
            min: 0,
            max: maxAxis,
            grid: { color: PALETTE.grid },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              callback: (v) => `${fmtAxisTick(v, 1)}${isHigh ? (state.lang === "fr" ? " %" : "%") : ""}`,
            },
            title: {
              display: true,
              text: isHigh ? tr.metricHigh : tr.tooltipMeanAxis,
              color: PALETTE.inkMuted,
              font: { size: 11, weight: "600" },
            },
          },
          y: {
            grid: { display: false },
            border: { color: "#c6cdd6" },
            ticks: { color: PALETTE.ink, font: { size: 11.5 }, autoSkip: false },
          },
        },
      },
      plugins: [essBenchmarkPlugin],
    });

    const sortCol = ["rank", "name", "value", "delta", "n_valid"].includes(state.essSort.col)
      ? state.essSort.col
      : "value";
    const sortDir = state.essSort.dir === "asc" ? 1 : -1;
    const sortedRows = [...rows].sort((a, b) => {
      if (sortCol === "name") return a.name.localeCompare(b.name, state.lang) * sortDir;
      return ((a[sortCol] ?? -Infinity) - (b[sortCol] ?? -Infinity)) * sortDir;
    });

    const sortBtn = (col, label, isNum = false) => {
      const active = sortCol === col;
      const arrow = active ? (state.essSort.dir === "asc" ? "▲" : "▼") : "⇅";
      return `<th class="${isNum ? "num" : ""}">
        <button type="button" class="sort-btn ${active ? "is-sorted" : ""}" data-sort="${col}">
          <span>${escapeHtml(label)}</span><span class="sort-arrow">${arrow}</span>
        </button>
      </th>`;
    };

    els["ess-table-head"].innerHTML = `<tr>
      ${sortBtn("rank", tr.colRank, true)}
      ${sortBtn("name", tr.colCountry, false)}
      ${sortBtn("value", isHigh ? tr.colPctHigh : tr.colMean, true)}
      ${sortBtn("delta", tr.colDelta, true)}
      ${sortBtn("n_valid", tr.colValid, true)}
    </tr>`;

    const benchmarkRow = `<tr class="is-benchmark">
      <td class="num">—</td>
      <td>${escapeHtml(tr.pooledLabel)}</td>
      <td class="num">${fmtNum(pooledVal, decimals)}${suffix}</td>
      <td class="num delta-zero">0${suffix}</td>
      <td class="num">${fmtInt(pooledItem.n_valid)}</td>
    </tr>`;

    const bodyRows = sortedRows
      .map((r) => {
        const deltaCls =
          r.delta > 0.005 ? "delta-pos" : r.delta < -0.005 ? "delta-neg" : "delta-zero";
        const uaTag =
          r.code === "UA"
            ? `<span class="badge badge-caveat" title="${escapeHtml(
                tr.uaTooltip
              )}">${escapeHtml(tr.uaBadge)}</span>`
            : "";
        return `<tr>
          <td class="num">${r.rank}</td>
          <td><span class="code-chip">${r.code}</span>${escapeHtml(r.name)}${uaTag}</td>
          <td class="num"><strong>${fmtNum(r.value, decimals)}${suffix}</strong></td>
          <td class="num ${deltaCls}">${fmtDelta(r.delta, decimals, suffix)}</td>
          <td class="num">${fmtInt(r.n_valid)}</td>
        </tr>`;
      })
      .join("");

    els["ess-table-body"].innerHTML = benchmarkRow + bodyRows;
    bindTableSortHandlers();
  }

  function renderEssHincfel(ind) {
    const tr = t();
    const pctUnit = state.lang === "fr" ? " %" : "%";
    const pooled = state.data.ess.pooled.hincfel_shares;
    const pooledCombined = +(pooled["1"] + pooled["2"]).toFixed(1);

    const rows = state.data.ess.countries.map((c) => {
      const h = c.hincfel_shares;
      return {
        code: c.code,
        name: countryName(c.code),
        c1: h["1"],
        c2: h["2"],
        c3: h["3"],
        c4: h["4"],
        combined: +(h["1"] + h["2"]).toFixed(1),
        n_valid: h.n_valid,
        n_missing: h.n_missing,
      };
    });

    const ranked = [...rows].sort((a, b) => b.combined - a.combined);
    const highest = ranked[0];
    const lowest = ranked[ranked.length - 1];

    els["kpi-ess-pooled-lbl"].textContent = tr.kpiComfortPlus;
    els["kpi-ess-pooled-val"].textContent = `${fmtNum(pooledCombined, 1)}${pctUnit}`;
    els["kpi-ess-pooled-meta"].textContent = tr.kpiPooledMeta;

    els["kpi-ess-max-lbl"].textContent = tr.kpiHighest;
    els["kpi-ess-max-val"].textContent = `${fmtNum(highest.combined, 1)}${pctUnit}`;
    els["kpi-ess-max-meta"].textContent = `${highest.name} (${highest.code})`;

    els["kpi-ess-min-lbl"].textContent = tr.kpiLowest;
    els["kpi-ess-min-val"].textContent = `${fmtNum(lowest.combined, 1)}${pctUnit}`;
    els["kpi-ess-min-meta"].textContent = `${lowest.name} (${lowest.code})`;

    els["kpi-ess-n-lbl"].textContent = tr.kpiValidSample;
    els["kpi-ess-n-val"].textContent = fmtInt(pooled.n_valid);
    els["kpi-ess-n-meta"].textContent = tr.kpiValidMeta(
      fmtInt(pooled.n_missing),
      rows.length
    );

    els["ess-chart-title"].textContent = ind[state.lang];
    els["ess-chart-subtitle"].textContent = tr.essChartSubHincfel;
    els["ess-chart-note"].textContent = tr.essChartNoteHincfel;

    const chartRows = [
      {
        code: "POOLED",
        name: tr.pooledLabel,
        c1: pooled["1"],
        c2: pooled["2"],
        c3: pooled["3"],
        c4: pooled["4"],
        n_valid: pooled.n_valid,
      },
      ...ranked,
    ];

    if (state.charts.ess) state.charts.ess.destroy();

    const cats = [
      { key: "c1", code: "1", label: ind.categories["1"][state.lang] },
      { key: "c2", code: "2", label: ind.categories["2"][state.lang] },
      { key: "c3", code: "3", label: ind.categories["3"][state.lang] },
      { key: "c4", code: "4", label: ind.categories["4"][state.lang] },
    ];

    state.charts.ess = new Chart(els["ess-chart"].getContext("2d"), {
      type: "bar",
      data: {
        labels: chartRows.map((r) => `${r.name}${r.code === "UA" ? "*" : ""}`),
        datasets: cats.map((cat) => ({
          label: cat.label,
          data: chartRows.map((r) => r[cat.key]),
          backgroundColor: PALETTE.hincfel[cat.code],
          borderWidth: 0,
          barThickness: 15,
        })),
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 250 },
        plugins: {
          legend: {
            display: true,
            position: "top",
            align: "start",
            labels: {
              boxWidth: 12,
              boxHeight: 12,
              padding: 14,
              color: PALETTE.inkSecondary,
              font: { size: 11.5 },
            },
          },
          tooltip: {
            mode: "index",
            intersect: false,
            backgroundColor: "#142033",
            padding: 10,
            cornerRadius: 4,
            callbacks: {
              title(items) {
                const r = chartRows[items[0].dataIndex];
                return `${r.name}${r.code === "UA" ? " *" : ""} (hincfel · n=${fmtInt(r.n_valid)})`;
              },
              label(item) {
                return ` ${item.dataset.label}: ${fmtNum(item.raw, 1)}${pctUnit}`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { color: PALETTE.grid },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              callback: (v) => `${fmtAxisTick(v, 0)}${pctUnit}`,
            },
          },
          y: {
            stacked: true,
            grid: { display: false },
            border: { color: "#c6cdd6" },
            ticks: {
              color: (ctx) => (ctx.index === 0 ? PALETTE.navy : PALETTE.ink),
              font: (ctx) => ({ size: 11.5, weight: ctx.index === 0 ? "700" : "400" }),
              autoSkip: false,
            },
          },
        },
      },
    });

    const allowed = ["name", "c1", "c2", "c3", "c4", "n_valid"];
    const sortCol = allowed.includes(state.essSort.col) ? state.essSort.col : "c1";
    const sortDir = state.essSort.dir === "asc" ? 1 : -1;
    const sortedRows = [...rows].sort((a, b) => {
      if (sortCol === "name") return a.name.localeCompare(b.name, state.lang) * sortDir;
      return ((a[sortCol] ?? -Infinity) - (b[sortCol] ?? -Infinity)) * sortDir;
    });

    const sortBtn = (col, label, isNum = false) => {
      const active = sortCol === col;
      const arrow = active ? (state.essSort.dir === "asc" ? "▲" : "▼") : "⇅";
      return `<th class="${isNum ? "num" : ""}">
        <button type="button" class="sort-btn ${active ? "is-sorted" : ""}" data-sort="${col}">
          <span>${escapeHtml(label)}</span><span class="sort-arrow">${arrow}</span>
        </button>
      </th>`;
    };

    els["ess-table-head"].innerHTML = `<tr>
      ${sortBtn("name", tr.colCountry, false)}
      ${sortBtn("c1", tr.colComfort, true)}
      ${sortBtn("c2", tr.colCoping, true)}
      ${sortBtn("c3", tr.colDifficult, true)}
      ${sortBtn("c4", tr.colVeryDiff, true)}
      ${sortBtn("n_valid", tr.colValid, true)}
    </tr>`;

    const benchRow = `<tr class="is-benchmark">
      <td>${escapeHtml(tr.pooledLabel)}</td>
      <td class="num">${fmtNum(pooled["1"], 1)}${pctUnit}</td>
      <td class="num">${fmtNum(pooled["2"], 1)}${pctUnit}</td>
      <td class="num">${fmtNum(pooled["3"], 1)}${pctUnit}</td>
      <td class="num">${fmtNum(pooled["4"], 1)}${pctUnit}</td>
      <td class="num">${fmtInt(pooled.n_valid)}</td>
    </tr>`;

    const bodyRows = sortedRows
      .map((r) => {
        const uaTag =
          r.code === "UA"
            ? `<span class="badge badge-caveat" title="${escapeHtml(
                tr.uaTooltip
              )}">${escapeHtml(tr.uaBadge)}</span>`
            : "";
        return `<tr>
          <td><span class="code-chip">${r.code}</span>${escapeHtml(r.name)}${uaTag}</td>
          <td class="num">${fmtNum(r.c1, 1)}${pctUnit}</td>
          <td class="num">${fmtNum(r.c2, 1)}${pctUnit}</td>
          <td class="num">${fmtNum(r.c3, 1)}${pctUnit}</td>
          <td class="num">${fmtNum(r.c4, 1)}${pctUnit}</td>
          <td class="num">${fmtInt(r.n_valid)}</td>
        </tr>`;
      })
      .join("");

    els["ess-table-body"].innerHTML = benchRow + bodyRows;
    bindTableSortHandlers();
  }

  function bindTableSortHandlers() {
    els["ess-table-head"].querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const col = btn.getAttribute("data-sort");
        if (state.essSort.col === col) {
          state.essSort.dir = state.essSort.dir === "asc" ? "desc" : "asc";
        } else {
          state.essSort.col = col;
          state.essSort.dir = col === "name" || col === "rank" ? "asc" : "desc";
        }
        renderEssTab();
      });
    });
  }

  // =========================================================================
  // Tab 2 Rendering (Employment + EU-SILC Outcomes by Country of Birth)
  // =========================================================================
  function latestPoint(seriesObj, years) {
    if (!seriesObj) return null;
    for (let i = years.length - 1; i >= 0; i--) {
      if (seriesObj.v[i] !== null && seriesObj.v[i] !== undefined) {
        return { year: years[i], value: seriesObj.v[i], flag: seriesObj.f[i] || "" };
      }
    }
    return null;
  }

  function renderLfsTab() {
    const tr = t();
    const indKey = state.originIndicator;
    const isLabor = indKey === "lfsa_ergacob";
    const indDef = tr.originIndicators[indKey];
    const isPps = indDef.unitType === "pps";

    // Toggle dimension controls cleanly
    els["lfs-age-group"].hidden = !isLabor;
    els["lfs-sex-group"].hidden = !isLabor;
    els["lfs-total-group"].hidden = !isLabor;
    els["lfs-scope-group"].hidden = isLabor;

    // Resolve data source & slice
    const srcYears = isLabor ? state.data.lfs.years : state.data.silc.years;
    const rawGeoSeries = isLabor
      ? state.data.lfs.series[state.lfsGeo]?.[state.lfsAge]?.[state.lfsSex]
      : state.data.silc.series[state.lfsGeo]?.[indKey];
    if (!rawGeoSeries) return;

    // Trim leading years where all plotted origin series are null
    const originKeys = isLabor
      ? ["TOTAL", "NAT", "FOR", "EU_FOR", "NON_EU_FOR"]
      : ["NAT", "FOR", "EU_FOR", "NON_EU_FOR"];
    let startIdx = 0;
    if (!isLabor) {
      for (let i = 0; i < srcYears.length; i++) {
        if (originKeys.some((k) => rawGeoSeries[k]?.v[i] !== null && rawGeoSeries[k]?.v[i] !== undefined)) {
          startIdx = i;
          break;
        }
      }
    }
    const years = srcYears.slice(startIdx);
    const sliceSeries = (k) => ({
      v: rawGeoSeries[k].v.slice(startIdx),
      f: rawGeoSeries[k].f.slice(startIdx),
    });

    const natSeries = sliceSeries("NAT");
    const forSeries = sliceSeries("FOR");

    const geoName = countryName(state.lfsGeo);
    const dims = state.data.meta.sources.lfs.dimensions;
    const ageLabel = dims.ages[state.lfsAge][state.lang];
    const sexLabel = dims.sexes[state.lfsSex][state.lang];

    // KPIs
    const natLatest = latestPoint(natSeries, years);
    const forLatest = latestPoint(forSeries, years);

    if (natLatest) {
      els["kpi-lfs-nat-val"].textContent = fmtUnitVal(natLatest.value, indDef.unitType, indDef.unitLabel);
      els["kpi-lfs-nat-flags"].innerHTML = renderFlagBadges(natLatest.flag);
      els["kpi-lfs-nat-meta"].textContent = tr.kpiYearMeta(natLatest.year);
    } else {
      els["kpi-lfs-nat-val"].textContent = "—";
      els["kpi-lfs-nat-flags"].innerHTML = "";
      els["kpi-lfs-nat-meta"].textContent = tr.kpiNoData;
    }

    if (forLatest) {
      els["kpi-lfs-for-val"].textContent = fmtUnitVal(forLatest.value, indDef.unitType, indDef.unitLabel);
      els["kpi-lfs-for-flags"].innerHTML = renderFlagBadges(forLatest.flag);
      els["kpi-lfs-for-meta"].textContent = tr.kpiYearMeta(forLatest.year);
    } else {
      els["kpi-lfs-for-val"].textContent = "—";
      els["kpi-lfs-for-flags"].innerHTML = "";
      els["kpi-lfs-for-meta"].textContent = tr.kpiNoData;
    }

    let gapPoint = null;
    for (let i = years.length - 1; i >= 0; i--) {
      const nVal = natSeries.v[i];
      const fVal = forSeries.v[i];
      if (nVal !== null && fVal !== null) {
        const combinedFlags = Array.from(
          new Set(decodeFlagString(natSeries.f[i]).concat(decodeFlagString(forSeries.f[i])))
        ).join("");
        gapPoint = {
          year: years[i],
          gap: isPps ? Math.round(nVal - fVal) : +(nVal - fVal).toFixed(1),
          flags: combinedFlags,
        };
        break;
      }
    }

    if (gapPoint) {
      els["kpi-lfs-gap-val"].textContent = fmtUnitVal(
        gapPoint.gap,
        indDef.unitType,
        ` ${indDef.gapUnit}`,
        true
      );
      els["kpi-lfs-gap-flags"].innerHTML = renderFlagBadges(gapPoint.flags);
      els["kpi-lfs-gap-meta"].textContent = isPps
        ? tr.kpiGapMetaPps(gapPoint.year)
        : tr.kpiGapMetaPct(gapPoint.year);
    } else {
      els["kpi-lfs-gap-val"].textContent = "—";
      els["kpi-lfs-gap-flags"].innerHTML = "";
      els["kpi-lfs-gap-meta"].textContent = tr.kpiNoData;
    }

    // Quality-note alert below KPIs
    const alertFlags = gapPoint ? decodeFlagString(gapPoint.flags) : [];
    if (alertFlags.length > 0 && gapPoint) {
      const desc = alertFlags.map((ch) => `${ch} (${flagLabel(ch)})`).join(" · ");
      els["lfs-flag-alert"].innerHTML =
        `<strong>${escapeHtml(tr.originFlagAlertPrefix(gapPoint.year))}</strong>` +
        `${escapeHtml(desc)}`;
      els["lfs-flag-alert"].hidden = false;
    } else {
      els["lfs-flag-alert"].hidden = true;
    }

    // Chart header & table subtitle
    els["lfs-chart-title"].textContent = tr.originChartTitle(geoName, indDef.label);
    els["lfs-chart-subtitle"].textContent = indDef.sub(ageLabel, sexLabel);
    els["lfs-table-subtitle"].textContent = tr.originTableSub(indKey);

    // Datasets
    const seriesSpecs = [
      { key: "NAT", color: PALETTE.navy, dash: [], width: 2.5 },
      { key: "FOR", color: PALETTE.teal, dash: [], width: 2.3 },
      { key: "EU_FOR", color: PALETTE.slate, dash: [5, 3], width: 1.9 },
      { key: "NON_EU_FOR", color: PALETTE.amber, dash: [2, 3], width: 1.9 },
    ];
    if (isLabor && state.lfsShowTotal) {
      seriesSpecs.unshift({ key: "TOTAL", color: PALETTE.totalGray, dash: [6, 4], width: 1.6 });
    }

    const datasets = seriesSpecs.map((spec) => {
      const s = sliceSeries(spec.key);
      const flags = s.f;
      return {
        label: tr.seriesShort[spec.key],
        data: s.v,
        seriesKey: spec.key,
        rawFlags: flags,
        hidden: state.lfsHiddenSeries.has(spec.key),
        borderColor: spec.color,
        backgroundColor: spec.color,
        borderWidth: spec.width,
        borderDash: spec.dash,
        tension: 0.14,
        spanGaps: false,
        pointRadius: flags.map((f) => (f ? 3.8 : 1.8)),
        pointHoverRadius: 5.5,
        pointBackgroundColor: flags.map((f) => (f ? "#ffffff" : spec.color)),
        pointBorderColor: spec.color,
        pointBorderWidth: flags.map((f) => (f ? 1.9 : 1)),
      };
    });

    // Clickable HTML legend directly above the marker key
    els["lfs-legend"].innerHTML = seriesSpecs
      .map((spec) => {
        const isHidden = state.lfsHiddenSeries.has(spec.key);
        const lineStyle = spec.dash.length ? "dashed" : "solid";
        return `<button type="button" class="legend-item ${isHidden ? "is-hidden" : ""}" data-series="${spec.key}" aria-pressed="${!isHidden}">
          <span class="legend-line" style="border-top:2.5px ${lineStyle} ${spec.color};"></span>
          <span>${escapeHtml(tr.seriesShort[spec.key])}</span>
        </button>`;
      })
      .join("");
    els["lfs-legend"].querySelectorAll(".legend-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-series");
        if (state.lfsHiddenSeries.has(key)) {
          state.lfsHiddenSeries.delete(key);
        } else {
          state.lfsHiddenSeries.add(key);
        }
        renderLfsTab();
      });
    });

    if (state.charts.lfs) state.charts.lfs.destroy();

    state.charts.lfs = new Chart(els["lfs-chart"].getContext("2d"), {
      type: "line",
      data: { labels: years.map(String), datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        interaction: { mode: "index", intersect: false },
        layout: { padding: { top: 8, right: 14, bottom: 4, left: 4 } },
        plugins: {
          legend: { display: false },
          lfsBreakLines: {
            years,
            breakYears: isLabor ? [2005, 2021] : [],
            labelFn: tr.breakLabel,
          },
          tooltip: {
            backgroundColor: "#142033",
            titleFont: { size: 12.5, weight: "700" },
            bodyFont: { size: 12 },
            padding: 11,
            cornerRadius: 4,
            callbacks: {
              title(items) {
                return `${geoName} (${state.lfsGeo}) — ${items[0].label}`;
              },
              label(item) {
                const ds = item.dataset;
                const val = item.raw;
                if (val === null || val === undefined) {
                  return ` ${ds.label} (${ds.seriesKey}): —`;
                }
                const f = ds.rawFlags[item.dataIndex] || "";
                const fDesc = describeFlagsInline(f);
                const flagSuffix = fDesc ? `  [${fDesc}]` : "";
                return ` ${ds.label} (${ds.seriesKey}): ${fmtUnitVal(
                  val,
                  indDef.unitType,
                  indDef.unitLabel
                )}${flagSuffix}`;
              },
              footer() {
                return `${tr.tooltipVarPrefix}: ${indKey}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: "rgba(229,232,237,0.55)" },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: 12,
            },
          },
          y: {
            suggestedMin: isPps ? undefined : isLabor ? 35 : 0,
            suggestedMax: isPps ? undefined : isLabor ? 90 : undefined,
            grid: { color: PALETTE.grid },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              callback: (v) =>
                isPps
                  ? `${fmtInt(v)}`
                  : `${fmtAxisTick(v, 1)}${state.lang === "fr" ? " %" : "%"}`,
            },
            title: {
              display: true,
              text: indDef.yAxis,
              color: PALETTE.inkMuted,
              font: { size: 11, weight: "600" },
            },
          },
        },
      },
      plugins: [lfsBreakPlugin],
    });

    // Annual table (most recent first)
    const gapHeader = isPps ? tr.colGapPps : tr.colGapPct;
    els["lfs-table-head"].innerHTML = `<tr>
      <th class="num">${escapeHtml(tr.colYear)}</th>
      ${isLabor ? `<th class="num">${escapeHtml(tr.colTotalShort)}</th>` : ""}
      <th class="num">${escapeHtml(tr.colNatShort)}</th>
      <th class="num">${escapeHtml(tr.colForShort)}</th>
      <th class="num">${escapeHtml(tr.colEuForShort)}</th>
      <th class="num">${escapeHtml(tr.colNonEuShort)}</th>
      <th class="num">${escapeHtml(gapHeader)}</th>
      <th>${escapeHtml(tr.colNotes)}</th>
    </tr>`;

    const bodyRows = [];
    const totalSeries = isLabor ? sliceSeries("TOTAL") : null;
    const euForSeries = sliceSeries("EU_FOR");
    const nonEuSeries = sliceSeries("NON_EU_FOR");

    for (let i = years.length - 1; i >= 0; i--) {
      const vt = totalSeries ? totalSeries.v[i] : null;
      const vn = natSeries.v[i];
      const vf = forSeries.v[i];
      const ve = euForSeries.v[i];
      const vne = nonEuSeries.v[i];
      if (vt === null && vn === null && vf === null && ve === null && vne === null) continue;

      const gap =
        vn !== null && vf !== null
          ? isPps
            ? Math.round(vn - vf)
            : +(vn - vf).toFixed(1)
          : null;
      const fn = natSeries.f[i] || "";
      const ff = forSeries.f[i] || "";
      const notesCell =
        fn || ff
          ? `${renderFlagBadges(fn) || "—"} / ${renderFlagBadges(ff) || "—"}`
          : `<span style="color:#657285;font-size:0.78rem;">${escapeHtml(tr.noteClean)}</span>`;

      bodyRows.push(`<tr>
        <td class="num"><strong>${years[i]}</strong></td>
        ${isLabor ? `<td class="num">${fmtUnitVal(vt, indDef.unitType, indDef.unitLabel)}</td>` : ""}
        <td class="num">${fmtUnitVal(vn, indDef.unitType, indDef.unitLabel)}</td>
        <td class="num">${fmtUnitVal(vf, indDef.unitType, indDef.unitLabel)}</td>
        <td class="num">${fmtUnitVal(ve, indDef.unitType, indDef.unitLabel)}</td>
        <td class="num">${fmtUnitVal(vne, indDef.unitType, indDef.unitLabel)}</td>
        <td class="num">${gap !== null ? fmtUnitVal(gap, indDef.unitType, "", true) : "—"}</td>
        <td>${notesCell}</td>
      </tr>`);
    }
    els["lfs-table-body"].innerHTML = bodyRows.join("");
    renderOriginSnapshot();
  }

  function renderOriginSnapshot() {
    const tr = t();
    const geo = state.lfsGeo;
    const geoName = countryName(geo);
    const dims = state.data.meta.sources.lfs.dimensions;
    const lfsScope = `${dims.ages[state.lfsAge][state.lang]} · ${dims.sexes[state.lfsSex][state.lang]}`;

    els["lfs-snapshot-title"].textContent = tr.snapTitle(geoName);
    els["lfs-snapshot-subtitle"].textContent = tr.snapSubtitle;
    els["lfs-snapshot-head"].innerHTML = `<tr>
      <th>${escapeHtml(tr.snapColIndicator)}</th>
      <th class="num">${escapeHtml(tr.snapColYear)}</th>
      <th class="num">${escapeHtml(tr.snapColNat)}</th>
      <th class="num">${escapeHtml(tr.snapColFor)}</th>
      <th class="num">${escapeHtml(tr.snapColGap)}</th>
      <th>${escapeHtml(tr.snapColNotes)}</th>
    </tr>`;

    const order = ["lfsa_ergacob", "ilc_peps06n", "ilc_li32", "ilc_di16", "ilc_iw16"];
    const rowsHtml = order
      .map((indKey) => {
        const indDef = tr.originIndicators[indKey];
        const isLabor = indKey === "lfsa_ergacob";
        const isPps = indDef.unitType === "pps";
        const isActive = indKey === state.originIndicator;
        const scopeText = isLabor ? lfsScope : tr.snapScopeSilc;

        const years = isLabor ? state.data.lfs.years : state.data.silc.years;
        const group = isLabor
          ? state.data.lfs.series[geo]?.[state.lfsAge]?.[state.lfsSex]
          : state.data.silc.series[geo]?.[indKey];

        let latestYear = null;
        let natVal = null;
        let forVal = null;
        let natFlag = "";
        let forFlag = "";

        if (group && group.NAT && group.FOR) {
          for (let i = years.length - 1; i >= 0; i--) {
            const nv = group.NAT.v[i];
            const fv = group.FOR.v[i];
            if (nv !== null && nv !== undefined && fv !== null && fv !== undefined) {
              latestYear = years[i];
              natVal = nv;
              forVal = fv;
              natFlag = group.NAT.f[i] || "";
              forFlag = group.FOR.f[i] || "";
              break;
            }
          }
          // Fallback if only one of NAT/FOR exists
          if (latestYear === null) {
            const natPt = latestPoint(group.NAT, years);
            const forPt = latestPoint(group.FOR, years);
            if (natPt || forPt) {
              latestYear = Math.max(natPt ? natPt.year : 0, forPt ? forPt.year : 0);
              if (natPt && natPt.year === latestYear) {
                natVal = natPt.value;
                natFlag = natPt.flag;
              }
              if (forPt && forPt.year === latestYear) {
                forVal = forPt.value;
                forFlag = forPt.flag;
              }
            }
          }
        }

        const gap =
          natVal !== null && forVal !== null
            ? isPps
              ? Math.round(natVal - forVal)
              : +(natVal - forVal).toFixed(1)
            : null;
        const combinedFlags = combineFlags(natFlag, forFlag);
        const badges = renderFlagBadges(combinedFlags);
        const notesHtml =
          latestYear === null
            ? "—"
            : badges || `<span style="color:#657285;font-size:0.78rem;">${escapeHtml(tr.noteClean)}</span>`;

        const gapCell =
          gap !== null
            ? `<span class="snap-gap-pill">${fmtUnitVal(
                gap,
                indDef.unitType,
                ` ${indDef.gapUnit}`,
                true
              )}</span>`
            : "—";

        return `<tr class="snapshot-row ${isActive ? "is-active-row" : ""}" data-ind="${indKey}" tabindex="0" role="button" aria-pressed="${isActive}">
          <td>
            <span class="snap-ind-name">${escapeHtml(indDef.label)}</span>
            <span class="snap-scope">${escapeHtml(scopeText)}</span>
          </td>
          <td class="num">${latestYear !== null ? latestYear : "—"}</td>
          <td class="num">${fmtUnitVal(natVal, indDef.unitType, indDef.unitLabel)}</td>
          <td class="num">${fmtUnitVal(forVal, indDef.unitType, indDef.unitLabel)}</td>
          <td class="num">${gapCell}</td>
          <td>${notesHtml}</td>
        </tr>`;
      })
      .join("");

    els["lfs-snapshot-body"].innerHTML = rowsHtml;

    els["lfs-snapshot-body"].querySelectorAll(".snapshot-row").forEach((row) => {
      const activate = () => {
        const nextInd = row.getAttribute("data-ind");
        if (!nextInd || nextInd === state.originIndicator) return;
        state.originIndicator = nextInd;
        state.lfsHiddenSeries.clear();
        els["lfs-indicator"].value = nextInd;
        populateLfsSelects();
        renderLfsTab();
      };
      row.addEventListener("click", activate);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  // =========================================================================
  // Tab 3 Rendering (Perceptions vs. Macro Context)
  // =========================================================================
  function computeOlsAndCorr(points) {
    const n = points.length;
    if (n < 3) return null;
    let sumX = 0;
    let sumY = 0;
    for (const p of points) {
      sumX += p.x;
      sumY += p.y;
    }
    const meanX = sumX / n;
    const meanY = sumY / n;
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (const p of points) {
      const dx = p.x - meanX;
      const dy = p.y - meanY;
      sxx += dx * dx;
      syy += dy * dy;
      sxy += dx * dy;
    }
    if (sxx <= 0 || syy <= 0) return null;
    const slope = sxy / sxx;
    const intercept = meanY - slope * meanX;
    const r = sxy / Math.sqrt(sxx * syy);
    return { n, slope, intercept, r, r2: r * r };
  }

  function combineFlags(...flagStrs) {
    const set = new Set();
    for (const s of flagStrs) {
      for (const ch of decodeFlagString(s)) set.add(ch);
    }
    return Array.from(set).sort().join("");
  }

  function getCrossXPoint(code, xKey, effYear) {
    if (["tec00114", "tps00098", "ilc_di12", "edat_lfse_03"].includes(xKey)) {
      const yIdx = state.data.macro.years.indexOf(effYear);
      const s = state.data.macro.series[code]?.[xKey];
      if (!s || yIdx === -1 || s.v[yIdx] === null || s.v[yIdx] === undefined) return null;
      return { value: s.v[yIdx], flag: s.f[yIdx] || "" };
    }
    if (xKey === "AROPE_GAP") {
      const yIdx = state.data.silc.years.indexOf(effYear);
      const ind = state.data.silc.series[code]?.ilc_peps06n;
      if (!ind || yIdx === -1) return null;
      const fv = ind.FOR.v[yIdx];
      const nv = ind.NAT.v[yIdx];
      if (fv === null || nv === null) return null;
      return { value: +(fv - nv).toFixed(1), flag: combineFlags(ind.FOR.f[yIdx], ind.NAT.f[yIdx]) };
    }
    if (xKey === "INC_GAP") {
      const yIdx = state.data.silc.years.indexOf(effYear);
      const ind = state.data.silc.series[code]?.ilc_di16;
      if (!ind || yIdx === -1) return null;
      const nv = ind.NAT.v[yIdx];
      const fv = ind.FOR.v[yIdx];
      if (nv === null || fv === null) return null;
      return { value: Math.round(nv - fv), flag: combineFlags(ind.NAT.f[yIdx], ind.FOR.f[yIdx]) };
    }
    const yIdx = state.data.lfs.years.indexOf(effYear);
    const geoSeries = state.data.lfs.series[code]?.["Y20-64"]?.["T"];
    if (!geoSeries || yIdx === -1) return null;
    if (xKey === "GAP") {
      const nv = geoSeries.NAT.v[yIdx];
      const fv = geoSeries.FOR.v[yIdx];
      if (nv === null || fv === null) return null;
      return { value: +(nv - fv).toFixed(1), flag: combineFlags(geoSeries.NAT.f[yIdx], geoSeries.FOR.f[yIdx]) };
    }
    const s = geoSeries[xKey];
    if (!s || s.v[yIdx] === null || s.v[yIdx] === undefined) return null;
    return { value: s.v[yIdx], flag: s.f[yIdx] || "" };
  }

  function renderCrossTab() {
    const tr = t();
    const xKey = state.crossX;
    const xDef = tr.crossXDefs[xKey];
    const yKey = state.crossY;
    const yInd = indicatorInfo(yKey);
    const reqYear = state.crossYear;

    // Graceful fallback for tps00098 when user selects 2025 (latest available is 2024)
    let effYear = reqYear;
    if (xKey === "tps00098" && reqYear > 2024) {
      effYear = 2024;
      els["cross-year-notice"].textContent = tr.crossYearFallback(reqYear, effYear);
      els["cross-year-notice"].hidden = false;
    } else {
      els["cross-year-notice"].hidden = true;
    }

    const metaCountries = state.data.meta.countries;
    const matched = [];
    const excluded = [];

    for (const c of state.data.ess.countries) {
      const code = c.code;
      const info = metaCountries[code];
      if (!info || info.is_aggregate) continue;

      const yObj = c.means[yKey];
      const yVal = yObj ? yObj.mean : null;
      const xPoint = yVal !== null ? getCrossXPoint(code, xKey, effYear) : null;
      if (!xPoint) {
        excluded.push(code);
        continue;
      }

      matched.push({
        code,
        name: countryName(code),
        x: xPoint.value,
        y: yVal,
        flag: xPoint.flag,
        n_valid: yObj.n_valid,
        fieldwork: c.fieldwork,
      });
    }

    updateCrossHighlightOptions(matched);
    const activeHighlight =
      state.crossHighlight && matched.some((p) => p.code === state.crossHighlight)
        ? state.crossHighlight
        : "";

    const stats = computeOlsAndCorr(matched);

    els["kpi-cross-n-val"].textContent = fmtInt(matched.length);
    els["kpi-cross-n-meta"].textContent = tr.kpiCrossNMeta(state.data.ess.countries.length);

    if (stats) {
      els["kpi-cross-r-val"].textContent = fmtDelta(stats.r, 2, "");
      els["kpi-cross-r-meta"].textContent = tr.kpiCrossRMeta(effYear);
      els["kpi-cross-r2-val"].textContent = fmtNum(stats.r2, 2);
      els["kpi-cross-r2-meta"].textContent = tr.kpiCrossR2Meta(fmtNum(stats.r2 * 100, 0));
    } else {
      els["kpi-cross-r-val"].textContent = "—";
      els["kpi-cross-r-meta"].textContent = tr.kpiCrossInsufficient;
      els["kpi-cross-r2-val"].textContent = "—";
      els["kpi-cross-r2-meta"].textContent = tr.kpiCrossInsufficient;
    }

    els["cross-chart-title"].textContent = tr.crossChartTitle(yInd[state.lang], xDef.label);
    els["cross-chart-subtitle"].textContent = tr.crossChartSub(effYear);
    els["cross-table-subtitle"].textContent = tr.crossTableSub(effYear, xDef.source, yKey);

    if (excluded.length > 0) {
      const sortedExcl = [...excluded].sort();
      els["cross-excluded-note"].textContent =
        tr.crossExcludedPrefix(effYear) +
        sortedExcl.map((c) => `${countryName(c)} (${c})`).join(", ") +
        ".";
    } else {
      els["cross-excluded-note"].textContent = tr.crossExcludedNone;
    }

    const xs = matched.map((p) => p.x);
    const ys = matched.map((p) => p.y);
    const minX = xs.length ? Math.min(...xs) : 0;
    const maxX = xs.length ? Math.max(...xs) : 100;
    const minY = ys.length ? Math.min(...ys) : 0;
    const maxY = ys.length ? Math.max(...ys) : 10;
    const spanX = Math.max(1, maxX - minX);
    const padX = spanX * 0.09;
    const padY = Math.max(0.35, (maxY - minY) * 0.12);
    const axisMinX = xDef.unitType === "pps" ? Math.floor((minX - padX) / 500) * 500 : Math.floor((minX - padX) * 10) / 10;
    const axisMaxX = xDef.unitType === "pps" ? Math.ceil((maxX + padX) / 500) * 500 : Math.ceil((maxX + padX) * 10) / 10;
    const axisMinY = Math.max(0, Math.floor((minY - padY) * 10) / 10);
    const axisMaxY = Math.min(10, Math.ceil((maxY + padY) * 10) / 10);

    const datasets = [
      {
        type: "scatter",
        label: tr.kpiCrossN,
        order: 1,
        data: matched.map((p) => ({ x: p.x, y: p.y })),
        pointRadius: matched.map((p) => (p.code === activeHighlight ? 7.5 : 5.2)),
        pointHoverRadius: 9,
        pointBackgroundColor: matched.map((p) =>
          p.code === activeHighlight ? PALETTE.amber : p.flag ? "#ffffff" : PALETTE.navy
        ),
        pointBorderColor: matched.map((p) =>
          p.code === activeHighlight ? "#ffffff" : PALETTE.navy
        ),
        pointBorderWidth: matched.map((p) =>
          p.code === activeHighlight ? 2 : p.flag ? 2 : 1
        ),
      },
    ];

    if (stats) {
      datasets.push({
        type: "line",
        label: tr.crossKeyOls,
        order: 2,
        data: [
          { x: axisMinX, y: stats.slope * axisMinX + stats.intercept },
          { x: axisMaxX, y: stats.slope * axisMaxX + stats.intercept },
        ],
        borderColor: "rgba(15, 118, 110, 0.72)",
        borderWidth: 1.8,
        borderDash: [6, 4],
        pointRadius: 0,
        pointHoverRadius: 0,
        fill: false,
        tension: 0,
      });
    }

    if (state.charts.cross) state.charts.cross.destroy();

    state.charts.cross = new Chart(els["cross-chart"].getContext("2d"), {
      type: "scatter",
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        layout: { padding: { top: 14, right: 20, bottom: 4, left: 4 } },
        plugins: {
          legend: { display: false },
          scatterIsoLabels: { points: matched, highlight: activeHighlight },
          tooltip: {
            backgroundColor: "#142033",
            titleFont: { size: 12.5, weight: "700" },
            bodyFont: { size: 12 },
            padding: 11,
            cornerRadius: 4,
            filter: (item) => item.datasetIndex === 0,
            callbacks: {
              title(items) {
                const p = matched[items[0].dataIndex];
                return `${p.name} (${p.code})${p.code === "UA" ? " *" : ""}`;
              },
              label(item) {
                const p = matched[item.dataIndex];
                const fDesc = describeFlagsInline(p.flag);
                const flagTxt = fDesc ? ` [${fDesc}]` : "";
                return [
                  ` ${xDef.short}: ${fmtUnitVal(p.x, xDef.unitType, xDef.unitLabel, xDef.signed)}${flagTxt}`,
                  ` ${yInd[state.lang]}: ${fmtNum(p.y, 2)} (${tr.tooltipValid}=${fmtInt(p.n_valid)})`,
                ];
              },
              afterLabel(item) {
                const p = matched[item.dataIndex];
                const lines = [];
                if (p.fieldwork && p.fieldwork[0] && p.fieldwork[1]) {
                  lines.push(` ${tr.crossFieldwork}: ${p.fieldwork[0]} – ${p.fieldwork[1]}`);
                }
                lines.push(` ${tr.crossSourceLabel}: ${xDef.source} · ESS11 ${yKey}`);
                if (p.code === "UA") {
                  lines.push(` ${tr.uaBadge}: post-strat. = ${fmtNum(1, 2)}`);
                }
                return lines;
              },
            },
          },
        },
        scales: {
          x: {
            type: "linear",
            min: axisMinX,
            max: axisMaxX,
            grid: { color: PALETTE.grid },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              callback(v) {
                if (xDef.unitType === "pps") return fmtInt(v);
                if (xDef.unitType === "pct2") return `${fmtAxisTick(v, 1)}${state.lang === "fr" ? " %" : "%"}`;
                if (xDef.unitType === "pct") return `${fmtAxisTick(v, 1)}${xDef.unitLabel}`;
                return fmtAxisTick(v, 1);
              },
            },
            title: {
              display: true,
              text: xDef.axis,
              color: PALETTE.inkMuted,
              font: { size: 11.5, weight: "600" },
            },
          },
          y: {
            type: "linear",
            min: axisMinY,
            max: axisMaxY,
            grid: { color: PALETTE.grid },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              callback: (v) => fmtAxisTick(v, 1),
            },
            title: {
              display: true,
              text: `${yInd[state.lang]} (0–10)`,
              color: PALETTE.inkMuted,
              font: { size: 11.5, weight: "600" },
            },
          },
        },
      },
      plugins: [scatterLabelsPlugin],
    });

    const sortCol = ["name", "x", "y", "n_valid"].includes(state.crossSort.col)
      ? state.crossSort.col
      : "x";
    const sortDir = state.crossSort.dir === "asc" ? 1 : -1;
    const sorted = [...matched].sort((a, b) => {
      if (sortCol === "name") return a.name.localeCompare(b.name, state.lang) * sortDir;
      return ((a[sortCol] ?? -Infinity) - (b[sortCol] ?? -Infinity)) * sortDir;
    });

    const sortBtn = (col, label, isNum = false) => {
      const active = sortCol === col;
      const arrow = active ? (state.crossSort.dir === "asc" ? "▲" : "▼") : "⇅";
      return `<th class="${isNum ? "num" : ""}">
        <button type="button" class="sort-btn ${active ? "is-sorted" : ""}" data-cross-sort="${col}">
          <span>${escapeHtml(label)}</span><span class="sort-arrow">${arrow}</span>
        </button>
      </th>`;
    };

    els["cross-table-head"].innerHTML = `<tr>
      ${sortBtn("name", tr.colCountry, false)}
      ${sortBtn("x", xDef.short, true)}
      ${sortBtn("y", yInd[state.lang], true)}
      ${sortBtn("n_valid", tr.colValid, true)}
    </tr>`;

    els["cross-table-body"].innerHTML = sorted
      .map((p) => {
        const hiCls = p.code === activeHighlight ? "is-benchmark" : "";
        const badges = renderFlagBadges(p.flag);
        const uaTag =
          p.code === "UA"
            ? `<span class="badge badge-caveat" title="${escapeHtml(
                tr.uaTooltip
              )}">${escapeHtml(tr.uaBadge)}</span>`
            : "";
        return `<tr class="${hiCls}">
          <td><span class="code-chip">${p.code}</span>${escapeHtml(p.name)}${uaTag}</td>
          <td class="num"><strong>${fmtUnitVal(p.x, xDef.unitType, xDef.unitLabel, xDef.signed)}</strong> ${badges}</td>
          <td class="num"><strong>${fmtNum(p.y, 2)}</strong></td>
          <td class="num">${fmtInt(p.n_valid)}</td>
        </tr>`;
      })
      .join("");

    els["cross-table-head"].querySelectorAll("[data-cross-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const col = btn.getAttribute("data-cross-sort");
        if (state.crossSort.col === col) {
          state.crossSort.dir = state.crossSort.dir === "asc" ? "desc" : "asc";
        } else {
          state.crossSort.col = col;
          state.crossSort.dir = col === "name" ? "asc" : "desc";
        }
        renderCrossTab();
      });
    });
  }

  // =========================================================================
  // Export Controls (PNG & UTF-8 BOM CSV)
  // =========================================================================
  function getActiveTabIndex() {
    if (state.activeTab === "ess") return 1;
    if (state.activeTab === "lfs") return 2;
    return 3;
  }

  function triggerDownload(url, filename) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, curY);
        line = words[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  async function exportActiveTabPng() {
    if (!state.data.meta) return;
    const tabNum = getActiveTabIndex();
    const filename = `eu-pulse-tab${tabNum}-${state.lang}.png`;

    if (typeof html2canvas === "function") {
      els["btn-export-png"].disabled = true;
      document.body.classList.add("is-capturing");
      const methDetails = document.querySelector(".methodology-card");
      const wasMethOpen = methDetails ? methDetails.open : false;
      if (methDetails) methDetails.open = true;
      try {
        const canvas = await html2canvas(document.body, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#f4f5f7",
          logging: false,
          windowWidth: Math.max(document.documentElement.scrollWidth, 1180),
          ignoreElements(el) {
            if (!el || !el.classList) return false;
            return (
              el.classList.contains("export-toolbar") ||
              el.classList.contains("lang-toggle") ||
              (el.classList.contains("tab-panel") && el.hidden)
            );
          },
        });
        triggerDownload(canvas.toDataURL("image/png"), filename);
        return;
      } catch (err) {
        console.warn("html2canvas capture failed, using fallback renderer:", err);
      } finally {
        if (methDetails) methDetails.open = wasMethOpen;
        document.body.classList.remove("is-capturing");
        els["btn-export-png"].disabled = false;
      }
    }

    // Fallback pure-Canvas renderer if CDN html2canvas is unavailable
    const chart = state.charts[state.activeTab];
    const srcCanvas = chart ? chart.canvas : null;
    if (!srcCanvas) return;

    const panel = document.getElementById(`panel-${state.activeTab}`);
    const kpiCards = Array.from(panel.querySelectorAll(".kpi-card"));
    const titleEl = panel.querySelector(".card-title");
    const subEl = panel.querySelector(".card-subtitle");

    const W = 1140;
    const padX = 36;
    const innerW = W - padX * 2;
    const scale = 2;

    // Measure header & chart height dynamically
    const probe = document.createElement("canvas").getContext("2d");
    probe.font = "400 14px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    const subText = subEl ? subEl.textContent.trim() : "";
    const subLinesEst = Math.max(1, Math.ceil(probe.measureText(subText).width / innerW));

    const headerTop = 28;
    const kpiTop = headerTop + 62 + subLinesEst * 19 + 14;
    const kpiH = 88;
    const chartTop = kpiTop + kpiH + 22;
    const chartAspect = srcCanvas.height / Math.max(1, srcCanvas.width);
    const chartDrawW = innerW;
    const chartDrawH = Math.round(chartDrawW * chartAspect);
    const footerH = 38;
    const H = chartTop + chartDrawH + footerH + 18;

    const out = document.createElement("canvas");
    out.width = W * scale;
    out.height = H * scale;
    const ctx = out.getContext("2d");
    ctx.scale(scale, scale);

    // Background & top institutional accent bar
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PALETTE.navy;
    ctx.fillRect(0, 0, W, 5);

    // Kicker + Title + Subtitle
    ctx.fillStyle = PALETTE.navy;
    ctx.font = "700 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(`${t().title.toUpperCase()} · 0${tabNum}`, padX, headerTop);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = "700 22px Georgia, 'Times New Roman', serif";
    ctx.fillText(titleEl ? titleEl.textContent.trim() : t().title, padX, headerTop + 18);

    ctx.fillStyle = "#435166";
    ctx.font = "400 13.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    wrapCanvasText(ctx, subText, padX, headerTop + 49, innerW, 19);

    // KPI Cards
    const nKpi = kpiCards.length;
    const gap = 14;
    const cardW = (innerW - gap * (nKpi - 1)) / Math.max(1, nKpi);
    kpiCards.forEach((card, i) => {
      const cx = padX + i * (cardW + gap);
      const cy = kpiTop;
      const topColor = getComputedStyle(card).borderTopColor || "#c6cdd6";

      ctx.fillStyle = "#f8f9fb";
      ctx.strokeStyle = "#dfe3e8";
      ctx.lineWidth = 1;
      ctx.fillRect(cx, cy, cardW, kpiH);
      ctx.strokeRect(cx, cy, cardW, kpiH);

      ctx.fillStyle = topColor;
      ctx.fillRect(cx, cy, cardW, 3);

      const lbl = card.querySelector(".kpi-label")?.textContent.trim() || "";
      const val = card.querySelector(".kpi-value")?.textContent.trim() || "—";
      const meta = card.querySelector(".kpi-meta")?.textContent.trim() || "";

      ctx.fillStyle = "#657285";
      ctx.font = "600 10.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(lbl.toUpperCase(), cx + 12, cy + 12, cardW - 24);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(val, cx + 12, cy + 31, cardW - 24);

      ctx.fillStyle = "#435166";
      ctx.font = "400 11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(meta, cx + 12, cy + 62, cardW - 24);
    });

    // Chart.js canvas
    ctx.drawImage(srcCanvas, padX, chartTop, chartDrawW, chartDrawH);

    // Subtle footer attribution
    ctx.strokeStyle = "#dfe3e8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, H - footerH);
    ctx.lineTo(W - padX, H - footerH);
    ctx.stroke();

    ctx.fillStyle = "#657285";
    ctx.font = "400 11px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(t().footerMeta(state.data.meta.generated_at), padX, H - footerH + 12);

    triggerDownload(out.toDataURL("image/png"), filename);
  }

  function exportActiveTabPdf() {
    if (!state.data.meta) return;
    window.print();
  }

  function csvEscape(val) {
    const s = String(val ?? "").replace(/\s+/g, " ").trim();
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function exportActiveTabCsv() {
    if (!state.data.meta) return;
    const tabNum = getActiveTabIndex();
    const tableId =
      state.activeTab === "ess"
        ? "ess-table"
        : state.activeTab === "lfs"
        ? "lfs-table"
        : "cross-table";
    const table = document.getElementById(tableId);
    if (!table) return;

    const rows = [];
    const headRow = table.querySelector("thead tr");
    if (headRow) {
      const headers = Array.from(headRow.querySelectorAll("th")).map((th) => {
        const clone = th.cloneNode(true);
        clone.querySelectorAll(".sort-arrow").forEach((el) => el.remove());
        return csvEscape(clone.textContent);
      });
      rows.push(headers.join(","));
    }

    table.querySelectorAll("tbody tr").forEach((trEl) => {
      const cells = Array.from(trEl.querySelectorAll("td")).map((td) => {
        const parts = Array.from(td.childNodes)
          .map((n) => n.textContent.trim())
          .filter(Boolean);
        return csvEscape(parts.join(" "));
      });
      if (cells.length) rows.push(cells.join(","));
    });

    const csvContent = "\uFEFF" + rows.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `eu-pulse-tab${tabNum}-${state.lang}.csv`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // Tab Switching & Event Listeners
  // =========================================================================
  function setActiveTab(tab) {
    state.activeTab = tab;
    const isEss = tab === "ess";
    const isLfs = tab === "lfs";
    const isCross = tab === "cross";

    els["tab-ess"].classList.toggle("is-active", isEss);
    els["tab-ess"].setAttribute("aria-selected", String(isEss));
    els["tab-lfs"].classList.toggle("is-active", isLfs);
    els["tab-lfs"].setAttribute("aria-selected", String(isLfs));
    els["tab-cross"].classList.toggle("is-active", isCross);
    els["tab-cross"].setAttribute("aria-selected", String(isCross));

    els["panel-ess"].hidden = !isEss;
    els["panel-ess"].classList.toggle("is-active", isEss);
    els["panel-lfs"].hidden = !isLfs;
    els["panel-lfs"].classList.toggle("is-active", isLfs);
    els["panel-cross"].hidden = !isCross;
    els["panel-cross"].classList.toggle("is-active", isCross);

    if (isEss) renderEssTab();
    else if (isLfs) renderLfsTab();
    else renderCrossTab();
  }

  function setLanguage(lang) {
    if (lang !== "en" && lang !== "fr") return;
    state.lang = lang;
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    if (!state.data.meta) return;
    applyTranslations();
    if (state.activeTab === "ess") renderEssTab();
    else if (state.activeTab === "lfs") renderLfsTab();
    else renderCrossTab();
  }

  function bindEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.getAttribute("data-lang")));
    });

    els["tab-ess"].addEventListener("click", () => setActiveTab("ess"));
    els["tab-lfs"].addEventListener("click", () => setActiveTab("lfs"));
    els["tab-cross"].addEventListener("click", () => setActiveTab("cross"));
    els["btn-export-png"].addEventListener("click", exportActiveTabPng);
    els["btn-export-pdf"].addEventListener("click", exportActiveTabPdf);
    els["btn-export-csv"].addEventListener("click", exportActiveTabCsv);

    els["ess-indicator"].addEventListener("change", (e) => {
      state.essIndicator = e.target.value;
      renderEssTab();
    });

    document.querySelectorAll("#ess-metric-group .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = btn.getAttribute("data-metric");
        state.essMetric = m;
        document.querySelectorAll("#ess-metric-group .seg-btn").forEach((b) => {
          const active = b.getAttribute("data-metric") === m;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderEssTab();
      });
    });

    els["lfs-indicator"].addEventListener("change", (e) => {
      state.originIndicator = e.target.value;
      state.lfsHiddenSeries.clear();
      populateLfsSelects();
      renderLfsTab();
    });
    els["lfs-geo"].addEventListener("change", (e) => {
      state.lfsGeo = e.target.value;
      renderLfsTab();
    });
    els["lfs-age"].addEventListener("change", (e) => {
      state.lfsAge = e.target.value;
      renderLfsTab();
    });
    els["lfs-sex"].addEventListener("change", (e) => {
      state.lfsSex = e.target.value;
      renderLfsTab();
    });
    els["lfs-show-total"].addEventListener("change", (e) => {
      state.lfsShowTotal = e.target.checked;
      renderLfsTab();
    });

    els["cross-x"].addEventListener("change", (e) => {
      state.crossX = e.target.value;
      renderCrossTab();
    });
    els["cross-y"].addEventListener("change", (e) => {
      state.crossY = e.target.value;
      renderCrossTab();
    });
    els["cross-year"].addEventListener("change", (e) => {
      state.crossYear = Number(e.target.value);
      renderCrossTab();
    });
    els["cross-highlight"].addEventListener("change", (e) => {
      state.crossHighlight = e.target.value;
      renderCrossTab();
    });
  }

  // =========================================================================
  // Initialization
  // =========================================================================
  async function init() {
    cacheElements();
    bindEvents();

    if (typeof Chart === "undefined") {
      els["status-banner"].textContent = t().chartLibError;
      els["status-banner"].classList.add("is-error");
      return;
    }

    Chart.defaults.font.family =
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    Chart.defaults.color = PALETTE.inkSecondary;

    try {
      const vq = `?v=${encodeURIComponent(DATA_VERSION)}`;
      const [metaRes, essRes, lfsRes, macroRes, silcRes] = await Promise.all([
        fetch(`./data/processed/metadata.json${vq}`),
        fetch(`./data/processed/ess11_country_summary.json${vq}`),
        fetch(`./data/processed/lfsa_ergacob_summary.json${vq}`),
        fetch(`./data/processed/eurostat_macro_summary.json${vq}`),
        fetch(`./data/processed/eurostat_silc_origin_summary.json${vq}`),
      ]);
      if (!metaRes.ok || !essRes.ok || !lfsRes.ok || !macroRes.ok || !silcRes.ok) {
        throw new Error(
          `HTTP error loading data (${metaRes.status}/${essRes.status}/${lfsRes.status}/${macroRes.status}/${silcRes.status})`
        );
      }
      const [meta, ess, lfs, macro, silc] = await Promise.all([
        metaRes.json(),
        essRes.json(),
        lfsRes.json(),
        macroRes.json(),
        silcRes.json(),
      ]);

      state.data.meta = meta;
      state.data.ess = ess;
      state.data.lfs = lfs;
      state.data.macro = macro;
      state.data.silc = silc;

      els["status-banner"].hidden = true;
      applyTranslations();
      setActiveTab("ess");
    } catch (err) {
      console.error(err);
      els["status-banner"].textContent = t().loadError;
      els["status-banner"].classList.add("is-error");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
