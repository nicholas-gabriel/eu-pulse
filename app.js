/* ==========================================================================
   European Pulse — Static Institutional Dashboard (Vanilla JS + Chart.js 4)
   Loads pre-aggregated JSON files from ./data/processed/ via relative paths.
   ========================================================================== */

(function () {
  "use strict";

  const PALETTE = {
    navy: "#1b365d",
    navyMuted: "#34547e",
    navySoft: "rgba(27, 54, 93, 0.12)",
    slate: "#547292",
    teal: "#0f766e",
    amber: "#b45309",
    totalGray: "#64748b",
    grid: "#e5e8ed",
    ink: "#142033",
    inkMuted: "#657285",
    hincfel: {
      "1": "#1b365d", // Living comfortably
      "2": "#5f84a2", // Coping
      "3": "#d49a5b", // Difficult
      "4": "#9b4a42", // Very difficult
    },
  };

  const I18N = {
    en: {
      pageTitle: "European Pulse — Institutional Data Dashboard",
      kicker: "European Institutional Data",
      title: "European Pulse",
      subtitle:
        "Country-level public perceptions (ESS Round 11) and employment rates by country of birth (Eurostat, 1995–2025).",
      tabEss: "Public Perceptions (ESS11)",
      tabLfs: "Employment by Origin (Eurostat)",
      tabCross: "Perceptions vs. Labor",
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
      kpiPooledMeta: "anweight · 30 countries",
      kpiValidMeta: (nMissing, nCountries) =>
        `${nCountries} countries · ${nMissing} excluded (missing)`,
      kpiComfortPlus: "Comfortable + Coping",
      pooledLabel: "Pooled (30 countries)",
      pooledShort: "Pooled",
      essChartSubMean:
        "Ranked weighted mean on a 0–10 scale (anweight). Dashed line shows the population-weighted 30-country benchmark.",
      essChartSubHigh:
        "Weighted percentage of valid respondents answering 7–10 on the 0–10 scale. Dashed line shows the 30-country benchmark.",
      essChartSubHincfel:
        "100% stacked distribution of household income feeling (anweight), ordered by combined Comfortable + Coping share.",
      essChartNote: "Scale: higher = more positive / higher trust",
      essChartNoteHincfel: "Share of valid responses (%)",
      essFootnoteUA:
        "* Ukraine (UA): per ESS11 codebook, post-stratification adjustment in pspwght/anweight is set to 1.00; pweight uses January 2022 population statistics.",
      essTableTitle: "Country Comparison Table",
      essTableSub:
        "Click column headers to sort. Estimates use ESS analysis weight (anweight).",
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
        "Ukraine (UA): Post-stratification adjustment set to 1.00 in pspwght/anweight; pweight based on Jan 2022 population stats (ESS11 codebook).",
      tooltipMissing: "Missing / excluded",
      tooltipValid: "Valid n",
      tooltipMeanAxis: "Weighted mean (0–10)",
      tooltipPctAxis: "Share (%) ",

      // Tab 2
      lblLfsGeo: "Country / Aggregate",
      lblLfsAge: "Age Band",
      lblLfsSex: "Sex",
      lblLfsTotal: "Show Total",
      optAggregates: "Regional Aggregates",
      optCountries: "Countries (A–Z)",
      kpiNat: "Native-born (NAT)",
      kpiFor: "Foreign-born (FOR)",
      kpiGap: "Gap (NAT − FOR)",
      kpiYearMeta: (y) => `Latest available: ${y}`,
      kpiGapMeta: (y) => `Percentage points · ${y}`,
      kpiNoData: "No data in selection",
      lfsChartTitle: (geo, age, sex) => `${geo} — Employment Rate (${age}, ${sex})`,
      lfsChartSub:
        "Annual employment rate (%) by country of birth, 1995–2025. Dashed vertical guides mark major EU-LFS breaks (2005, 2021).",
      keySolid: "Standard value",
      keyHollow: "Flagged value (b, d, or u — hover point for details)",
      lfsChartYAxis: "Employment rate (%)",
      lfsFootnote:
        "Flags: b = break in time series · d = definition differs · u = low reliability. Hover any point for exact values and flag details.",
      lfsFlagAlertPrefix: (year) => `Latest-year quality note (${year}): `,
      lfsTableSummary: "Annual time-series table (NAT, FOR, EU_FOR, NON_EU_FOR, Gap)",
      colYear: "Year",
      colGap: "Gap (pp)",
      colFlags: "Flags (NAT / FOR)",
      flagClean: "None",
      seriesShort: {
        NAT: "Native-born (NAT)",
        FOR: "Foreign-born (FOR)",
        EU_FOR: "EU-born, other EU27 (EU_FOR)",
        NON_EU_FOR: "Non-EU-born (NON_EU_FOR)",
        TOTAL: "Total population (TOTAL)",
      },
      breakLabel: (y) => `Break (${y})`,

      // Tab 3
      lblCrossX: "X-axis (Eurostat, Y20-64, Total)",
      lblCrossY: "Y-axis (ESS11 weighted mean, 0–10)",
      lblCrossYear: "Eurostat Year",
      lblCrossHighlight: "Highlight Country",
      optNone: "None",
      crossXOptions: {
        TOTAL: "Total employment rate (TOTAL, %)",
        NAT: "Native-born employment rate (NAT, %)",
        FOR: "Foreign-born employment rate (FOR, %)",
        GAP: "Employment gap (NAT − FOR, pp)",
        NON_EU_FOR: "Non-EU-born employment rate (NON_EU_FOR, %)",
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
        `Country-level scatter plot comparing ESS Round 11 (2023–2024 fieldwork, anweight) with Eurostat lfsa_ergacob (${yr}, Y20-64, Total). Aggregates EU27 & EA21 excluded.`,
      crossChartNote: "Dashed line = OLS linear fit",
      crossKeySolid: "Standard country",
      crossKeyHollow: "Flagged Eurostat value (b, d, u)",
      crossKeyHighlight: "Highlighted country",
      crossKeyOls: "OLS linear fit",
      crossOlsLabel: (slope, intercept) =>
        `OLS fit (y = ${slope}x ${intercept})`,
      crossEcoCallout:
        "Ecological correlation across countries only — does not imply individual-level causation.",
      crossExcludedPrefix: (yr) =>
        `Excluded ESS11 countries (${yr}, unavailable in Eurostat or missing data): `,
      crossExcludedNone: "No ESS11 countries excluded for this selection.",
      crossTableTitle: "Matched Countries Data",
      crossTableSub: (yr) =>
        `Click column headers to sort. Eurostat reference year: ${yr} (Y20-64, Total). ESS11 uses anweight.`,
      crossColX: (code) =>
        code === "GAP" ? "Gap NAT−FOR (pp)" : `Eurostat ${code} (%)`,
      crossColY: (key) => `ESS11 ${key} (0–10)`,
      crossFieldwork: "ESS fieldwork",
      crossTooltipMissing: "Excluded",

      // Methodology
      methSummary: "Methodology, Sources & Limitations",
      methEssTitle: "European Social Survey (ESS11)",
      methLfsTitle: "Eurostat Labour Force Survey",
      methRepTitle: "Neutrality & Reproducibility",
      methEssHtml: (meta) => {
        const s = meta.sources.ess11;
        return `
          <p><strong>Dataset:</strong> <code>${s.dataset}</code> (Round ${s.round}, edition ${s.edition}, prod. ${s.proddate}). DOI: <a href="https://doi.org/${s.doi}" target="_blank" rel="noopener noreferrer">${s.doi}</a>. Fieldwork: ${s.fieldwork[0]} to ${s.fieldwork[1]}.</p>
          <p><strong>Weighting:</strong> All country and pooled estimates apply <code>anweight</code> (<code>pspwght × pweight</code>). The pooled benchmark is therefore population-weighted across all 30 participating countries.</p>
          <p><strong>Missing values:</strong> Strict range filtering retains <code>0–10</code> for scale items (excluding <code>77</code>, <code>88</code>, <code>99</code>) and <code>1–4</code> for <code>hincfel</code> (excluding <code>7</code>, <code>8</code>, <code>9</code>). <em>% High</em> represents respondents answering <code>7–10</code>.</p>
          <p><strong>Ukraine (UA) caveat:</strong> ${s.caveats.UA}</p>
        `;
      },
      methLfsHtml: (meta) => {
        const s = meta.sources.lfs;
        return `
          <p><strong>Dataset:</strong> <code>${s.dataflow}</code> (annual, %, ${s.years[0]}–${s.years[1]}). Last updated: ${s.last_update}. ${s.geo_count} geographies mapped cleanly to ISO2 codes plus <code>EU27</code> and <code>EA21</code>.</p>
          <p><strong>Quality flags:</strong></p>
          <ul>
            <li><span class="badge badge-flag-b">b</span> Break in time series (major LFS revisions in <strong>2005</strong> and <strong>2021</strong>).</li>
            <li><span class="badge badge-flag-d">d</span> Definition differs from standard EU-LFS concept.</li>
            <li><span class="badge badge-flag-u">u</span> Low reliability due to smaller sample sizes.</li>
          </ul>
          <p style="margin-top:0.5rem;"><strong>Scope:</strong> Excludes <em>No response</em> and the redundant <em>EU27 (all)</em> category to focus on native vs. foreign-born comparisons.</p>
        `;
      },
      methRepHtml: () => `
        <p>This dashboard displays <strong>country-level institutional aggregates only</strong>—no individual-level records, no sub-national origin mapping, and no prescriptive scoring.</p>
        <p>All processed JSON files are generated reproducibly by <code>scripts/build_data.py</code> (Python standard library) and mirrored in DuckDB/PostgreSQL-compatible queries under <code>sql/</code>.</p>
        <p>No tracking, cookies, or backend server required at runtime.</p>
      `,
      footerMeta: (date) =>
        `European Pulse · Static build · Processed data generated ${date} · Total payload < 1 MB`,
    },

    fr: {
      pageTitle: "Pouls Européen — Tableau de bord de données institutionnelles",
      kicker: "Données institutionnelles européennes",
      title: "Pouls Européen",
      subtitle:
        "Perceptions publiques par pays (ESS vague 11) et taux d'emploi selon le pays de naissance (Eurostat, 1995–2025).",
      tabEss: "Perceptions publiques (ESS11)",
      tabLfs: "Emploi par origine (Eurostat)",
      tabCross: "Perceptions vs Emploi",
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
      kpiPooledMeta: "anweight · 30 pays",
      kpiValidMeta: (nMissing, nCountries) =>
        `${nCountries} pays · ${nMissing} exclus (manquants)`,
      kpiComfortPlus: "Confortable + Se débrouille",
      pooledLabel: "Ensemble pondéré (30 pays)",
      pooledShort: "Moy. pond.",
      essChartSubMean:
        "Moyenne pondérée classée sur une échelle de 0 à 10 (anweight). La ligne pointillée indique la moyenne pondérée des 30 pays.",
      essChartSubHigh:
        "Part pondérée des répondants valides choisissant 7–10 sur l'échelle 0–10. La ligne pointillée indique la référence des 30 pays.",
      essChartSubHincfel:
        "Distribution à 100 % du ressenti sur le revenu du ménage (anweight), classée par part cumulée « Confortable + Se débrouille ».",
      essChartNote: "Échelle : plus élevé = plus positif / confiance plus forte",
      essChartNoteHincfel: "Part des réponses valides (%)",
      essFootnoteUA:
        "* Ukraine (UA) : selon le codebook ESS11, l'ajustement de post-stratification (pspwght/anweight) est fixé à 1,00 ; pweight repose sur la population de janvier 2022.",
      essTableTitle: "Tableau comparatif par pays",
      essTableSub:
        "Cliquez sur les en-têtes pour trier. Estimations pondérées avec anweight.",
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
        "Ukraine (UA) : post-stratification fixée à 1,00 dans pspwght/anweight ; pweight basé sur les statistiques de population de janv. 2022 (codebook ESS11).",
      tooltipMissing: "Manquants / exclus",
      tooltipValid: "n valides",
      tooltipMeanAxis: "Moyenne pondérée (0–10)",
      tooltipPctAxis: "Part (%)",

      // Tab 2
      lblLfsGeo: "Pays / Agrégat",
      lblLfsAge: "Tranche d'âge",
      lblLfsSex: "Sexe",
      lblLfsTotal: "Afficher Total",
      optAggregates: "Agrégats régionaux",
      optCountries: "Pays (A–Z)",
      kpiNat: "Nés dans le pays (NAT)",
      kpiFor: "Nés à l'étranger (FOR)",
      kpiGap: "Écart (NAT − FOR)",
      kpiYearMeta: (y) => `Dernière année disponible : ${y}`,
      kpiGapMeta: (y) => `Points de pourcentage · ${y}`,
      kpiNoData: "Aucune donnée disponible",
      lfsChartTitle: (geo, age, sex) => `${geo} — Taux d'emploi (${age}, ${sex})`,
      lfsChartSub:
        "Taux d'emploi annuel (%) selon le pays de naissance, 1995–2025. Les lignes verticales pointillées marquent les ruptures majeures EU-LFS (2005, 2021).",
      keySolid: "Valeur standard",
      keyHollow: "Valeur avec drapeau (b, d ou u — survoler pour détails)",
      lfsChartYAxis: "Taux d'emploi (%)",
      lfsFootnote:
        "Drapeaux : b = rupture de série · d = définition différente · u = faible fiabilité. Survolez un point pour les valeurs et drapeaux détaillés.",
      lfsFlagAlertPrefix: (year) => `Note qualité dernière année (${year}) : `,
      lfsTableSummary: "Tableau annuel détaillé (NAT, FOR, EU_FOR, NON_EU_FOR, Écart)",
      colYear: "Année",
      colGap: "Écart (pp)",
      colFlags: "Drapeaux (NAT / FOR)",
      flagClean: "Aucun",
      seriesShort: {
        NAT: "Nés dans le pays (NAT)",
        FOR: "Nés à l'étranger (FOR)",
        EU_FOR: "Nés UE, autre État (EU_FOR)",
        NON_EU_FOR: "Nés hors UE27 (NON_EU_FOR)",
        TOTAL: "Population totale (TOTAL)",
      },
      breakLabel: (y) => `Rupture (${y})`,

      // Tab 3
      lblCrossX: "Axe X (Eurostat, 20–64 ans, Total)",
      lblCrossY: "Axe Y (moyenne pondérée ESS11, 0–10)",
      lblCrossYear: "Année Eurostat",
      lblCrossHighlight: "Mettre en évidence",
      optNone: "Aucun",
      crossXOptions: {
        TOTAL: "Taux d'emploi total (TOTAL, %)",
        NAT: "Taux d'emploi natifs (NAT, %)",
        FOR: "Taux d'emploi nés à l'étranger (FOR, %)",
        GAP: "Écart d'emploi (NAT − FOR, pp)",
        NON_EU_FOR: "Taux d'emploi nés hors UE (NON_EU_FOR, %)",
      },
      kpiCrossN: "Pays appariés (N)",
      kpiCrossNMeta: (tot) => `Pays souverains sur ${tot} pays ESS11`,
      kpiCrossR: "r de Pearson",
      kpiCrossRMeta: (yr) => `Corrélation linéaire · ${yr}`,
      kpiCrossR2: "R²",
      kpiCrossR2Meta: (pct) => `${pct} % de la variance entre pays`,
      kpiCrossInsufficient: "Échantillon insuffisant",
      crossChartTitle: (yName, xName) => `${yName} vs ${xName}`,
      crossChartSub: (yr) =>
        `Nuage de points par pays croisant ESS vague 11 (terrain 2023–2024, anweight) et Eurostat lfsa_ergacob (${yr}, 20–64 ans, Total). Agrégats EU27 et EA21 exclus.`,
      crossChartNote: "Ligne pointillée = droite de régression MCO",
      crossKeySolid: "Pays standard",
      crossKeyHollow: "Valeur Eurostat avec drapeau (b, d, u)",
      crossKeyHighlight: "Pays mis en évidence",
      crossKeyOls: "Droite de régression MCO",
      crossOlsLabel: (slope, intercept) =>
        `Droite MCO (y = ${slope}x ${intercept})`,
      crossEcoCallout:
        "Corrélation écologique agrégée par pays uniquement — n'implique pas de causalité au niveau individuel.",
      crossExcludedPrefix: (yr) =>
        `Pays ESS11 exclus (${yr}, absents d'Eurostat ou donnée manquante) : `,
      crossExcludedNone: "Aucun pays ESS11 exclu pour cette sélection.",
      crossTableTitle: "Données des pays appariés",
      crossTableSub: (yr) =>
        `Cliquez sur les en-têtes pour trier. Année Eurostat : ${yr} (20–64 ans, Total). ESS11 pondéré avec anweight.`,
      crossColX: (code) =>
        code === "GAP" ? "Écart NAT−FOR (pp)" : `Eurostat ${code} (%)`,
      crossColY: (key) => `ESS11 ${key} (0–10)`,
      crossFieldwork: "Terrain ESS",
      crossTooltipMissing: "Exclus",

      // Methodology
      methSummary: "Méthodologie, sources et limites",
      methEssTitle: "Enquête sociale européenne (ESS11)",
      methLfsTitle: "Enquête Forces de travail (Eurostat)",
      methRepTitle: "Neutralité et reproductibilité",
      methEssHtml: (meta) => {
        const s = meta.sources.ess11;
        return `
          <p><strong>Jeu de données :</strong> <code>${s.dataset}</code> (vague ${s.round}, édition ${s.edition}, prod. ${s.proddate}). DOI : <a href="https://doi.org/${s.doi}" target="_blank" rel="noopener noreferrer">${s.doi}</a>. Terrain : ${s.fieldwork[0]} au ${s.fieldwork[1]}.</p>
          <p><strong>Pondération :</strong> Toutes les estimations par pays et la référence européenne utilisent <code>anweight</code> (<code>pspwght × pweight</code>). La référence est donc pondérée par la population des 30 pays participants.</p>
          <p><strong>Valeurs manquantes :</strong> Filtrage numérique strict sur <code>0–10</code> (exclut <code>77</code>, <code>88</code>, <code>99</code>) et <code>1–4</code> pour <code>hincfel</code> (exclut <code>7</code>, <code>8</code>, <code>9</code>). <em>% Élevé</em> correspond aux réponses <code>7–10</code>.</p>
          <p><strong>Réserve Ukraine (UA) :</strong> L'ajustement de post-stratification dans <code>pspwght</code>/<code>anweight</code> est fixé à 1,00 ; <code>pweight</code> repose sur la population de janvier 2022.</p>
        `;
      },
      methLfsHtml: (meta) => {
        const s = meta.sources.lfs;
        return `
          <p><strong>Jeu de données :</strong> <code>${s.dataflow}</code> (annuel, %, ${s.years[0]}–${s.years[1]}). Dernière mise à jour : ${s.last_update}. ${s.geo_count} zones mappées en ISO2 plus <code>EU27</code> et <code>EA21</code>.</p>
          <p><strong>Drapeaux qualité :</strong></p>
          <ul>
            <li><span class="badge badge-flag-b">b</span> Rupture de série (révisions majeures LFS en <strong>2005</strong> et <strong>2021</strong>).</li>
            <li><span class="badge badge-flag-d">d</span> Définition différente du concept standard EU-LFS.</li>
            <li><span class="badge badge-flag-u">u</span> Faible fiabilité (taille d'échantillon réduite).</li>
          </ul>
          <p style="margin-top:0.5rem;"><strong>Périmètre :</strong> Exclut <em>Sans réponse</em> et la catégorie redondante <em>EU27 (tous)</em> afin de privilégier la comparaison natifs / nés à l'étranger.</p>
        `;
      },
      methRepHtml: () => `
        <p>Ce tableau de bord présente uniquement des <strong>agrégats institutionnels par pays</strong> — aucune donnée individuelle, aucune cartographie infranationale et aucun score prescriptif.</p>
        <p>Les JSON traités sont produits de façon reproductible via <code>scripts/build_data.py</code> (bibliothèque standard Python) et documentés par des requêtes DuckDB/PostgreSQL dans <code>sql/</code>.</p>
        <p>Aucun suivi utilisateur, cookie ou serveur applicatif requis.</p>
      `,
      footerMeta: (date) =>
        `Pouls Européen · Application statique · Données générées le ${date} · Poids total < 1 Mo`,
    },
  };

  const state = {
    lang: "en",
    activeTab: "ess",
    essIndicator: "trstprl",
    essMetric: "mean", // "mean" | "pct_high"
    essSort: { col: "value", dir: "desc" },
    lfsGeo: "FR",
    lfsAge: "Y20-64",
    lfsSex: "T",
    lfsShowTotal: false,
    lfsHiddenSeries: new Set(),
    crossX: "TOTAL",
    crossY: "stfeco",
    crossYear: 2024,
    crossHighlight: "FR",
    crossSort: { col: "x", dir: "desc" },
    data: {
      meta: null,
      ess: null,
      lfs: null,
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
      "tab-ess",
      "tab-lfs",
      "tab-cross",
      "panel-ess",
      "panel-lfs",
      "panel-cross",
      // ESS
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
      // LFS
      "lbl-lfs-geo",
      "lbl-lfs-age",
      "lbl-lfs-sex",
      "lbl-lfs-total",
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
      "lfs-table-summary",
      "lfs-table-head",
      "lfs-table-body",
      // Cross (Tab 3)
      "lbl-cross-x",
      "lbl-cross-y",
      "lbl-cross-year",
      "lbl-cross-highlight",
      "cross-x",
      "cross-y",
      "cross-year",
      "cross-highlight",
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

  function fmtNum(val, decimals = 1) {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    const locale = state.lang === "fr" ? "fr-FR" : "en-US";
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
  }

  function fmtInt(val) {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    const locale = state.lang === "fr" ? "fr-FR" : "en-US";
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(val);
  }

  function fmtDelta(val, decimals = 2, suffix = "") {
    if (val === null || val === undefined || Number.isNaN(val)) return "—";
    const absStr = fmtNum(Math.abs(val), decimals);
    if (Math.abs(val) < 1e-9) return `0${suffix}`;
    const sign = val > 0 ? "+" : "−";
    return `${sign}${absStr}${suffix}`;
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
    const flags = state.data.meta.sources.lfs.flags;
    if (!flags[ch]) return ch;
    return flags[ch][state.lang] || flags[ch].en || ch;
  }

  function decodeFlagString(flagStr) {
    if (!flagStr) return [];
    return flagStr.split("").filter((ch) => ch === "b" || ch === "d" || ch === "u");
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

      // Pill label positioned above top line inside chart padding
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
      if (!opts || !Array.isArray(opts.breakYears) || !opts.years) return;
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

        // Draw pill cleanly INSIDE top of plot area so it never overlaps legend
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

      // Place highlighted country first so it wins label space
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
          { x: el.x + pad, y: el.y - th - 1 },      // top-right
          { x: el.x + pad, y: el.y - th / 2 },      // right
          { x: el.x + pad, y: el.y + 3 },           // bottom-right
          { x: el.x - tw - pad, y: el.y - th - 1 }, // top-left
          { x: el.x - tw - pad, y: el.y - th / 2 }, // left
          { x: el.x - tw - pad, y: el.y + 3 },      // bottom-left
          { x: el.x - tw / 2, y: el.y - th - pad }, // top
          { x: el.x - tw / 2, y: el.y + pad },      // bottom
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
        // Crisp halo for readability over grid or trendline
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
  // Controls & Static Translation Updates
  // =========================================================================
  function populateEssIndicatorSelect() {
    const prev = state.essIndicator;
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

    const html = groupsOrder
      .filter((g) => g.items.length > 0)
      .map((g) => {
        const opts = g.items
          .map(
            (ind) =>
              `<option value="${escapeHtml(ind.key)}">${escapeHtml(
                ind[state.lang]
              )} (${escapeHtml(ind.key)})</option>`
          )
          .join("");
        return `<optgroup label="${escapeHtml(tr.groups[g.id])}">${opts}</optgroup>`;
      })
      .join("");

    els["ess-indicator"].innerHTML = html;
    els["ess-indicator"].value = prev;
  }

  function populateLfsSelects() {
    const tr = t();
    const prevGeo = state.lfsGeo;
    const countries = state.data.meta.countries;

    const aggregates = [];
    const nationCodes = [];
    for (const [code, info] of Object.entries(countries)) {
      if (!info.in_lfs) continue;
      if (info.is_aggregate) {
        aggregates.push(code);
      } else {
        nationCodes.push(code);
      }
    }
    // Keep EU27 first, then EA21
    aggregates.sort((a, b) => (a === "EU27" ? -1 : b === "EU27" ? 1 : a.localeCompare(b)));
    nationCodes.sort((a, b) =>
      countryName(a).localeCompare(countryName(b), state.lang)
    );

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
            `<option value="${code}">${escapeHtml(countryName(code))} (${code})</option>`
        )
        .join("") +
      `</optgroup>`;
    els["lfs-geo"].value = prevGeo;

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

    // Tab 1 static labels
    els["lbl-ess-indicator"].textContent = tr.lblEssIndicator;
    els["lbl-ess-metric"].textContent = tr.lblEssMetric;
    els["btn-metric-mean"].textContent = tr.metricMean;
    els["btn-metric-high"].textContent = tr.metricHigh;
    els["ess-table-summary"].textContent = tr.essTableTitle;
    els["ess-table-subtitle"].textContent = tr.essTableSub;

    // Tab 2 static labels
    els["lbl-lfs-geo"].textContent = tr.lblLfsGeo;
    els["lbl-lfs-age"].textContent = tr.lblLfsAge;
    els["lbl-lfs-sex"].textContent = tr.lblLfsSex;
    els["lbl-lfs-total"].textContent = tr.lblLfsTotal;
    els["kpi-lfs-nat-lbl"].textContent = tr.kpiNat;
    els["kpi-lfs-for-lbl"].textContent = tr.kpiFor;
    els["kpi-lfs-gap-lbl"].textContent = tr.kpiGap;
    els["txt-key-solid"].textContent = tr.keySolid;
    els["txt-key-hollow"].textContent = tr.keyHollow;
    els["lfs-chart-footnote"].textContent = tr.lfsFootnote;
    els["lfs-table-summary"].textContent = tr.lfsTableSummary;

    // Tab 3 static labels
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

    // Methodology
    els["meth-summary"].textContent = tr.methSummary;
    els["meth-content"].innerHTML = `
      <div class="meth-block">
        <h3>${escapeHtml(tr.methEssTitle)}</h3>
        ${tr.methEssHtml(state.data.meta)}
      </div>
      <div class="meth-block">
        <h3>${escapeHtml(tr.methLfsTitle)}</h3>
        ${tr.methLfsHtml(state.data.meta)}
      </div>
      <div class="meth-block">
        <h3>${escapeHtml(tr.methRepTitle)}</h3>
        ${tr.methRepHtml()}
      </div>
    `;
    els["footer-meta"].textContent = tr.footerMeta(state.data.meta.generated_at);

    populateEssIndicatorSelect();
    populateLfsSelects();
    populateCrossSelects();
  }

  function populateCrossSelects() {
    const tr = t();

    // X-axis selector
    const xKeys = ["TOTAL", "NAT", "FOR", "GAP", "NON_EU_FOR"];
    els["cross-x"].innerHTML = xKeys
      .map(
        (k) =>
          `<option value="${k}">${escapeHtml(tr.crossXOptions[k])}</option>`
      )
      .join("");
    els["cross-x"].value = state.crossX;

    // Y-axis selector (0-10 ESS indicators only, exclude hincfel)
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
              `<option value="${escapeHtml(ind.key)}">${escapeHtml(
                ind[state.lang]
              )} (${escapeHtml(ind.key)})</option>`
          )
          .join("");
        return `<optgroup label="${escapeHtml(tr.groups[g.id])}">${opts}</optgroup>`;
      })
      .join("");
    els["cross-y"].value = state.crossY;

    // Reference year selector
    const refYears = [2023, 2024, 2025].filter((y) =>
      state.data.lfs.years.includes(y)
    );
    els["cross-year"].innerHTML = refYears
      .map((y) => `<option value="${y}">${y}</option>`)
      .join("");
    els["cross-year"].value = String(state.crossYear);

    // Highlight country options populated dynamically in renderCrossTab
    updateCrossHighlightOptions([]);
  }

  function updateCrossHighlightOptions(matchedPoints) {
    const tr = t();
    const prev = state.crossHighlight;
    const sorted = [...matchedPoints].sort((a, b) =>
      a.name.localeCompare(b.name, state.lang)
    );
    const opts = [`<option value="">${escapeHtml(tr.optNone)}</option>`].concat(
      sorted.map(
        (p) =>
          `<option value="${p.code}">${escapeHtml(p.name)} (${p.code})</option>`
      )
    );
    els["cross-highlight"].innerHTML = opts.join("");
    if (prev && sorted.some((p) => p.code === prev)) {
      els["cross-highlight"].value = prev;
    } else if (prev === "") {
      els["cross-highlight"].value = "";
    } else {
      els["cross-highlight"].value = "";
    }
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
    const metric = state.essMetric; // "mean" | "pct_high"
    const isHigh = metric === "pct_high";
    const decimals = isHigh ? 1 : 2;
    const suffix = isHigh ? "%" : "";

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
        mean: m.mean,
        pct_high: m.pct_high,
      };
    });

    // Ranked descending for chart and rank number
    const ranked = [...rows].sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
    ranked.forEach((r, i) => {
      r.rank = i + 1;
    });

    const highest = ranked[0];
    const lowest = ranked[ranked.length - 1];

    // KPIs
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

    // Chart header
    els["ess-chart-title"].textContent = ind[state.lang];
    els["ess-chart-subtitle"].textContent = isHigh
      ? tr.essChartSubHigh
      : tr.essChartSubMean;
    els["ess-chart-note"].textContent = tr.essChartNote;

    // Build Chart.js horizontal bar chart
    if (state.charts.ess) {
      state.charts.ess.destroy();
    }

    const labels = ranked.map((r) => `${r.name}${r.code === "UA" ? "*" : ""}`);
    const values = ranked.map((r) => r.value);
    const barColors = ranked.map((r) =>
      r.value >= pooledVal ? PALETTE.navy : PALETTE.slate
    );
    const maxAxis = isHigh
      ? Math.min(100, Math.max(80, Math.ceil((highest.value + 6) / 10) * 10))
      : 10;

    state.charts.ess = new Chart(els["ess-chart"].getContext("2d"), {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: isHigh ? tr.metricHigh : tr.metricMean,
            data: values,
            backgroundColor: barColors,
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
        layout: {
          padding: { top: 26, right: 20, bottom: 4, left: 4 },
        },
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
                ];
                if (r.code === "UA") {
                  lines.push(tr.uaBadge + ": " + "post-strat. = 1.00");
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
              callback(v) {
                return isHigh ? `${v}%` : v;
              },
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
            ticks: {
              color: PALETTE.ink,
              font: { size: 11.5 },
              autoSkip: false,
            },
          },
        },
      },
      plugins: [essBenchmarkPlugin],
    });

    // Render sortable table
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
    ranked.forEach((r, i) => {
      r.rank = i + 1;
    });

    const highest = ranked[0];
    const lowest = ranked[ranked.length - 1];

    els["kpi-ess-pooled-lbl"].textContent = tr.kpiComfortPlus;
    els["kpi-ess-pooled-val"].textContent = `${fmtNum(pooledCombined, 1)}%`;
    els["kpi-ess-pooled-meta"].textContent = tr.kpiPooledMeta;

    els["kpi-ess-max-lbl"].textContent = tr.kpiHighest;
    els["kpi-ess-max-val"].textContent = `${fmtNum(highest.combined, 1)}%`;
    els["kpi-ess-max-meta"].textContent = `${highest.name} (${highest.code})`;

    els["kpi-ess-min-lbl"].textContent = tr.kpiLowest;
    els["kpi-ess-min-val"].textContent = `${fmtNum(lowest.combined, 1)}%`;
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

    if (state.charts.ess) {
      state.charts.ess.destroy();
    }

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
                return `${r.name}${r.code === "UA" ? " *" : ""} (n=${fmtInt(r.n_valid)})`;
              },
              label(item) {
                return ` ${item.dataset.label}: ${fmtNum(item.raw, 1)}%`;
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
              callback: (v) => `${v}%`,
            },
          },
          y: {
            stacked: true,
            grid: { display: false },
            border: { color: "#c6cdd6" },
            ticks: {
              color: (ctx) =>
                ctx.index === 0 ? PALETTE.navy : PALETTE.ink,
              font: (ctx) => ({
                size: 11.5,
                weight: ctx.index === 0 ? "700" : "400",
              }),
              autoSkip: false,
            },
          },
        },
      },
    });

    // Sortable table for hincfel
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
      <td class="num">${fmtNum(pooled["1"], 1)}%</td>
      <td class="num">${fmtNum(pooled["2"], 1)}%</td>
      <td class="num">${fmtNum(pooled["3"], 1)}%</td>
      <td class="num">${fmtNum(pooled["4"], 1)}%</td>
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
          <td class="num">${fmtNum(r.c1, 1)}%</td>
          <td class="num">${fmtNum(r.c2, 1)}%</td>
          <td class="num">${fmtNum(r.c3, 1)}%</td>
          <td class="num">${fmtNum(r.c4, 1)}%</td>
          <td class="num">${fmtInt(r.n_valid)}</td>
        </tr>`;
      })
      .join("");

    els["ess-table-body"].innerHTML = benchRow + bodyRows;
    bindTableSortHandlers();
  }

  function bindTableSortHandlers() {
    const buttons = els["ess-table-head"].querySelectorAll(".sort-btn");
    buttons.forEach((btn) => {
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
  // Tab 2 Rendering (Eurostat lfsa_ergacob)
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
    const lfs = state.data.lfs;
    const years = lfs.years;
    const geoSeries = lfs.series[state.lfsGeo]?.[state.lfsAge]?.[state.lfsSex];
    if (!geoSeries) return;

    const dims = state.data.meta.sources.lfs.dimensions;
    const geoLabel = `${countryName(state.lfsGeo)} (${state.lfsGeo})`;
    const ageLabel = dims.ages[state.lfsAge][state.lang];
    const sexLabel = dims.sexes[state.lfsSex][state.lang];

    // Latest available year KPIs
    const natLatest = latestPoint(geoSeries.NAT, years);
    const forLatest = latestPoint(geoSeries.FOR, years);

    if (natLatest) {
      els["kpi-lfs-nat-val"].textContent = `${fmtNum(natLatest.value, 1)}%`;
      els["kpi-lfs-nat-flags"].innerHTML = renderFlagBadges(natLatest.flag);
      els["kpi-lfs-nat-meta"].textContent = tr.kpiYearMeta(natLatest.year);
    } else {
      els["kpi-lfs-nat-val"].textContent = "—";
      els["kpi-lfs-nat-flags"].innerHTML = "";
      els["kpi-lfs-nat-meta"].textContent = tr.kpiNoData;
    }

    if (forLatest) {
      els["kpi-lfs-for-val"].textContent = `${fmtNum(forLatest.value, 1)}%`;
      els["kpi-lfs-for-flags"].innerHTML = renderFlagBadges(forLatest.flag);
      els["kpi-lfs-for-meta"].textContent = tr.kpiYearMeta(forLatest.year);
    } else {
      els["kpi-lfs-for-val"].textContent = "—";
      els["kpi-lfs-for-flags"].innerHTML = "";
      els["kpi-lfs-for-meta"].textContent = tr.kpiNoData;
    }

    // Gap calculated strictly on the latest common year with both NAT and FOR
    let gapPoint = null;
    for (let i = years.length - 1; i >= 0; i--) {
      const nVal = geoSeries.NAT.v[i];
      const fVal = geoSeries.FOR.v[i];
      if (nVal !== null && fVal !== null) {
        const combinedFlags = Array.from(
          new Set(
            decodeFlagString(geoSeries.NAT.f[i]).concat(
              decodeFlagString(geoSeries.FOR.f[i])
            )
          )
        ).join("");
        gapPoint = {
          year: years[i],
          gap: +(nVal - fVal).toFixed(1),
          flags: combinedFlags,
        };
        break;
      }
    }

    if (gapPoint) {
      els["kpi-lfs-gap-val"].textContent = fmtDelta(gapPoint.gap, 1, " pp");
      els["kpi-lfs-gap-flags"].innerHTML = renderFlagBadges(gapPoint.flags);
      els["kpi-lfs-gap-meta"].textContent = tr.kpiGapMeta(gapPoint.year);
    } else {
      els["kpi-lfs-gap-val"].textContent = "—";
      els["kpi-lfs-gap-flags"].innerHTML = "";
      els["kpi-lfs-gap-meta"].textContent = tr.kpiNoData;
    }

    // Conditional quality-flag alert below KPIs
    const alertFlags = gapPoint ? decodeFlagString(gapPoint.flags) : [];
    if (alertFlags.length > 0 && gapPoint) {
      const desc = alertFlags.map((ch) => `${ch} (${flagLabel(ch)})`).join(" · ");
      els["lfs-flag-alert"].innerHTML =
        `<strong>${escapeHtml(tr.lfsFlagAlertPrefix(gapPoint.year))}</strong>` +
        `${escapeHtml(desc)}`;
      els["lfs-flag-alert"].hidden = false;
    } else {
      els["lfs-flag-alert"].hidden = true;
    }

    // Chart header
    els["lfs-chart-title"].textContent = tr.lfsChartTitle(geoLabel, ageLabel, sexLabel);
    els["lfs-chart-subtitle"].textContent = tr.lfsChartSub;

    // Build datasets
    const seriesSpecs = [
      { key: "NAT", color: PALETTE.navy, dash: [], width: 2.5 },
      { key: "FOR", color: PALETTE.teal, dash: [], width: 2.3 },
      { key: "EU_FOR", color: PALETTE.slate, dash: [5, 3], width: 1.9 },
      { key: "NON_EU_FOR", color: PALETTE.amber, dash: [2, 3], width: 1.9 },
    ];
    if (state.lfsShowTotal) {
      seriesSpecs.unshift({
        key: "TOTAL",
        color: PALETTE.totalGray,
        dash: [6, 4],
        width: 1.6,
      });
    }

    const datasets = seriesSpecs.map((spec) => {
      const s = geoSeries[spec.key];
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

    // Build crisp custom HTML legend directly above the marker key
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

    if (state.charts.lfs) {
      state.charts.lfs.destroy();
    }

    state.charts.lfs = new Chart(els["lfs-chart"].getContext("2d"), {
      type: "line",
      data: {
        labels: years.map(String),
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        interaction: {
          mode: "index",
          intersect: false,
        },
        layout: {
          padding: { top: 8, right: 14, bottom: 4, left: 4 },
        },
        plugins: {
          legend: {
            display: false,
          },
          lfsBreakLines: {
            years,
            breakYears: [2005, 2021],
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
                return `${geoLabel} — ${items[0].label}`;
              },
              label(item) {
                const ds = item.dataset;
                const val = item.raw;
                if (val === null || val === undefined) {
                  return ` ${ds.label}: —`;
                }
                const f = ds.rawFlags[item.dataIndex] || "";
                const fDesc = describeFlagsInline(f);
                const flagSuffix = fDesc ? `  [${fDesc}]` : "";
                return ` ${ds.label}: ${fmtNum(val, 1)}%${flagSuffix}`;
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
            suggestedMin: 35,
            suggestedMax: 90,
            grid: { color: PALETTE.grid },
            border: { color: "#c6cdd6" },
            ticks: {
              color: PALETTE.inkMuted,
              font: { size: 11 },
              callback: (v) => `${v}%`,
            },
            title: {
              display: true,
              text: tr.lfsChartYAxis,
              color: PALETTE.inkMuted,
              font: { size: 11, weight: "600" },
            },
          },
        },
      },
      plugins: [lfsBreakPlugin],
    });

    // Annual table (most recent years first)
    els["lfs-table-head"].innerHTML = `<tr>
      <th class="num">${escapeHtml(tr.colYear)}</th>
      <th class="num">TOTAL</th>
      <th class="num">NAT</th>
      <th class="num">FOR</th>
      <th class="num">EU_FOR</th>
      <th class="num">NON_EU_FOR</th>
      <th class="num">${escapeHtml(tr.colGap)}</th>
      <th>${escapeHtml(tr.colFlags)}</th>
    </tr>`;

    const bodyRows = [];
    for (let i = years.length - 1; i >= 0; i--) {
      const vt = geoSeries.TOTAL.v[i];
      const vn = geoSeries.NAT.v[i];
      const vf = geoSeries.FOR.v[i];
      const ve = geoSeries.EU_FOR.v[i];
      const vne = geoSeries.NON_EU_FOR.v[i];
      if (vt === null && vn === null && vf === null && ve === null && vne === null) {
        continue;
      }
      const gap = vn !== null && vf !== null ? +(vn - vf).toFixed(1) : null;
      const fn = geoSeries.NAT.f[i] || "";
      const ff = geoSeries.FOR.f[i] || "";
      const flagsCell =
        fn || ff
          ? `${renderFlagBadges(fn) || "—"} / ${renderFlagBadges(ff) || "—"}`
          : `<span style="color:#657285;font-size:0.78rem;">${escapeHtml(tr.flagClean)}</span>`;

      bodyRows.push(`<tr>
        <td class="num"><strong>${years[i]}</strong></td>
        <td class="num">${vt !== null ? `${fmtNum(vt, 1)}%` : "—"}</td>
        <td class="num">${vn !== null ? `${fmtNum(vn, 1)}%` : "—"}</td>
        <td class="num">${vf !== null ? `${fmtNum(vf, 1)}%` : "—"}</td>
        <td class="num">${ve !== null ? `${fmtNum(ve, 1)}%` : "—"}</td>
        <td class="num">${vne !== null ? `${fmtNum(vne, 1)}%` : "—"}</td>
        <td class="num">${gap !== null ? fmtDelta(gap, 1, "") : "—"}</td>
        <td>${flagsCell}</td>
      </tr>`);
    }
    els["lfs-table-body"].innerHTML = bodyRows.join("");
  }

  // =========================================================================
  // Tab 3 Rendering (Cross-Dataset: ESS11 vs. Eurostat)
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
    const r2 = r * r;
    return { n, slope, intercept, r, r2 };
  }

  function renderCrossTab() {
    const tr = t();
    const xKey = state.crossX;
    const yKey = state.crossY;
    const year = state.crossYear;
    const yInd = indicatorInfo(yKey);
    const yearIdx = state.data.lfs.years.indexOf(year);
    const metaCountries = state.data.meta.countries;

    const matched = [];
    const excluded = [];

    for (const c of state.data.ess.countries) {
      const code = c.code;
      const info = metaCountries[code];
      if (!info || info.is_aggregate) continue; // Strictly exclude aggregates

      const yObj = c.means[yKey];
      const yVal = yObj ? yObj.mean : null;
      if (!info.in_lfs || yearIdx === -1 || yVal === null) {
        excluded.push(code);
        continue;
      }

      const geoSeries = state.data.lfs.series[code]?.["Y20-64"]?.["T"];
      if (!geoSeries) {
        excluded.push(code);
        continue;
      }

      let xVal = null;
      let xFlag = "";
      if (xKey === "GAP") {
        const nv = geoSeries.NAT.v[yearIdx];
        const fv = geoSeries.FOR.v[yearIdx];
        if (nv !== null && fv !== null) {
          xVal = +(nv - fv).toFixed(1);
          xFlag = Array.from(
            new Set(
              decodeFlagString(geoSeries.NAT.f[yearIdx]).concat(
                decodeFlagString(geoSeries.FOR.f[yearIdx])
              )
            )
          ).join("");
        }
      } else {
        const s = geoSeries[xKey];
        if (s && s.v[yearIdx] !== null && s.v[yearIdx] !== undefined) {
          xVal = s.v[yearIdx];
          xFlag = s.f[yearIdx] || "";
        }
      }

      if (xVal === null) {
        excluded.push(code);
        continue;
      }

      matched.push({
        code,
        name: countryName(code),
        x: xVal,
        y: yVal,
        flag: xFlag,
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

    // KPIs
    els["kpi-cross-n-val"].textContent = fmtInt(matched.length);
    els["kpi-cross-n-meta"].textContent = tr.kpiCrossNMeta(
      state.data.ess.countries.length
    );

    if (stats) {
      els["kpi-cross-r-val"].textContent = fmtDelta(stats.r, 2, "");
      els["kpi-cross-r-meta"].textContent = tr.kpiCrossRMeta(year);
      els["kpi-cross-r2-val"].textContent = fmtNum(stats.r2, 2);
      els["kpi-cross-r2-meta"].textContent = tr.kpiCrossR2Meta(
        fmtNum(stats.r2 * 100, 0)
      );
    } else {
      els["kpi-cross-r-val"].textContent = "—";
      els["kpi-cross-r-meta"].textContent = tr.kpiCrossInsufficient;
      els["kpi-cross-r2-val"].textContent = "—";
      els["kpi-cross-r2-meta"].textContent = tr.kpiCrossInsufficient;
    }

    // Header & footnotes
    const xLabel = tr.crossXOptions[xKey];
    const yLabel = `${yInd[state.lang]} (${yKey})`;
    els["cross-chart-title"].textContent = tr.crossChartTitle(
      yInd[state.lang],
      xLabel
    );
    els["cross-chart-subtitle"].textContent = tr.crossChartSub(year);
    els["cross-table-subtitle"].textContent = tr.crossTableSub(year);

    if (excluded.length > 0) {
      const sortedExcl = [...excluded].sort();
      els["cross-excluded-note"].textContent =
        tr.crossExcludedPrefix(year) +
        sortedExcl.map((c) => `${countryName(c)} (${c})`).join(", ") +
        ".";
    } else {
      els["cross-excluded-note"].textContent = tr.crossExcludedNone;
    }

    // Compute clean padded X/Y extents and OLS trendline endpoints
    const xs = matched.map((p) => p.x);
    const ys = matched.map((p) => p.y);
    const minX = xs.length ? Math.min(...xs) : 0;
    const maxX = xs.length ? Math.max(...xs) : 100;
    const minY = ys.length ? Math.min(...ys) : 0;
    const maxY = ys.length ? Math.max(...ys) : 10;
    const padX = Math.max(2, (maxX - minX) * 0.09);
    const padY = Math.max(0.35, (maxY - minY) * 0.12);
    const axisMinX = Math.floor((minX - padX) * 10) / 10;
    const axisMaxX = Math.ceil((maxX + padX) * 10) / 10;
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
          p.code === activeHighlight
            ? PALETTE.amber
            : p.flag
            ? "#ffffff"
            : PALETTE.navy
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
      const signStr = stats.intercept >= 0 ? `+ ${fmtNum(stats.intercept, 2)}` : `− ${fmtNum(Math.abs(stats.intercept), 2)}`;
      datasets.push({
        type: "line",
        label: tr.crossOlsLabel(fmtNum(stats.slope, 3), signStr),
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

    if (state.charts.cross) {
      state.charts.cross.destroy();
    }

    const xUnit = xKey === "GAP" ? " pp" : "%";
    state.charts.cross = new Chart(els["cross-chart"].getContext("2d"), {
      type: "scatter",
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 220 },
        layout: {
          padding: { top: 14, right: 20, bottom: 4, left: 4 },
        },
        plugins: {
          legend: { display: false },
          scatterIsoLabels: {
            points: matched,
            highlight: activeHighlight,
          },
          tooltip: {
            backgroundColor: "#142033",
            titleFont: { size: 12.5, weight: "700" },
            bodyFont: { size: 12 },
            padding: 11,
            cornerRadius: 4,
            filter(item) {
              return item.datasetIndex === 0;
            },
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
                  ` ${tr.crossColX(xKey)}: ${
                    xKey === "GAP" ? fmtDelta(p.x, 1, xUnit) : `${fmtNum(p.x, 1)}${xUnit}`
                  }${flagTxt}`,
                  ` ${yLabel}: ${fmtNum(p.y, 2)} (${tr.tooltipValid}=${fmtInt(p.n_valid)})`,
                ];
              },
              afterLabel(item) {
                const p = matched[item.dataIndex];
                const lines = [];
                if (p.fieldwork && p.fieldwork[0] && p.fieldwork[1]) {
                  lines.push(` ${tr.crossFieldwork}: ${p.fieldwork[0]} – ${p.fieldwork[1]}`);
                }
                if (p.code === "UA") {
                  lines.push(` ${tr.uaBadge}: post-strat. = 1.00`);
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
              callback: (v) => (xKey === "GAP" ? `${v} pp` : `${v}%`),
            },
            title: {
              display: true,
              text: xLabel,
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
            },
            title: {
              display: true,
              text: yLabel,
              color: PALETTE.inkMuted,
              font: { size: 11.5, weight: "600" },
            },
          },
        },
      },
      plugins: [scatterLabelsPlugin],
    });

    // Render compact sortable table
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
      ${sortBtn("x", tr.crossColX(xKey), true)}
      ${sortBtn("y", tr.crossColY(yKey), true)}
      ${sortBtn("n_valid", tr.colValid, true)}
    </tr>`;

    els["cross-table-body"].innerHTML = sorted
      .map((p) => {
        const hiCls = p.code === activeHighlight ? "is-benchmark" : "";
        const xStr = xKey === "GAP" ? fmtDelta(p.x, 1, " pp") : `${fmtNum(p.x, 1)}%`;
        const badges = renderFlagBadges(p.flag);
        const uaTag =
          p.code === "UA"
            ? `<span class="badge badge-caveat" title="${escapeHtml(
                tr.uaTooltip
              )}">${escapeHtml(tr.uaBadge)}</span>`
            : "";
        return `<tr class="${hiCls}">
          <td><span class="code-chip">${p.code}</span>${escapeHtml(p.name)}${uaTag}</td>
          <td class="num"><strong>${xStr}</strong> ${badges}</td>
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

    if (isEss) {
      renderEssTab();
    } else if (isLfs) {
      renderLfsTab();
    } else {
      renderCrossTab();
    }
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
    if (state.activeTab === "ess") {
      renderEssTab();
    } else if (state.activeTab === "lfs") {
      renderLfsTab();
    } else {
      renderCrossTab();
    }
  }

  function bindEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.getAttribute("data-lang")));
    });

    els["tab-ess"].addEventListener("click", () => setActiveTab("ess"));
    els["tab-lfs"].addEventListener("click", () => setActiveTab("lfs"));
    els["tab-cross"].addEventListener("click", () => setActiveTab("cross"));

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

    // Institutional defaults for Chart.js
    Chart.defaults.font.family =
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    Chart.defaults.color = PALETTE.inkSecondary;

    try {
      const [metaRes, essRes, lfsRes] = await Promise.all([
        fetch("./data/processed/metadata.json"),
        fetch("./data/processed/ess11_country_summary.json"),
        fetch("./data/processed/lfsa_ergacob_summary.json"),
      ]);
      if (!metaRes.ok || !essRes.ok || !lfsRes.ok) {
        throw new Error(`HTTP error loading data (${metaRes.status}/${essRes.status}/${lfsRes.status})`);
      }
      const [meta, ess, lfs] = await Promise.all([
        metaRes.json(),
        essRes.json(),
        lfsRes.json(),
      ]);

      state.data.meta = meta;
      state.data.ess = ess;
      state.data.lfs = lfs;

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
