export type VerticalId = 'apparel' | 'electronics' | 'pharma' | 'agriculture' | 'hardware';

export interface SignalTickerItem {
  id: string;
  source: string;
  metric: string;
  delta: string;
  severity: 'blue' | 'teal' | 'amber';
}

export interface VerticalChartPoint {
  label: string;
  primary: number;
  secondary: number;
  lower?: number;
  upper?: number;
  threshold?: number;
}

export interface VerticalConfig {
  id: VerticalId;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  /** Chart mark colour — colour-blind validated against the dark chart surface. */
  accentHex: string;
  /** Brighter UI accent for glows, icons and borders (not used for data marks). */
  uiHex: string;
  /** Comparison series colour (neutral, dashed) — keeps the vertical's own series dominant. */
  secondaryHex: string;
  /** One-line description of the vertical's signature visual, used as the chart caption. */
  motif: string;
  chartTitle: string;
  chartType: 'seasonal' | 'coldchain' | 'lifecycle' | 'harvest' | 'echelon';
  primaryLabel: string;
  secondaryLabel: string;
  unitSuffix: string;
  kpis: Array<{ label: string; value: string; delta: string }>;
  capabilities: string[];
  auditNote?: string;
  chartData: VerticalChartPoint[];
}

export interface PipelineStage {
  step: string;
  title: string;
  subtitle: string;
  latency: string;
  accent: 'blue' | 'teal' | 'amber';
  details: string;
  stackTags: string[];
  codeArtifact: string;
}

export interface BentoFeature {
  id: string;
  badge: string;
  title: string;
  summary: string;
  metric: string;
  metricLabel: string;
  span: string;
  accent: 'blue' | 'teal' | 'amber';
  /** Which animated micro-visual the bento card renders. */
  visual: 'ensemble' | 'vectors' | 'radar' | 'tenants' | 'sawtooth' | 'ledger';
  technicalSpec: string;
  highlights: string[];
}

export type PlanId = 'growth' | 'scale' | 'enterprise';

/** What the visitor chose in the pricing section — carried into the checkout simulation. */
export interface PlanSelection {
  plan: PlanId;
  annual: boolean;
  currency: 'USD' | 'INR';
}

export function planPrice(tier: PricingTier, annual: boolean, currency: 'USD' | 'INR'): number {
  if (currency === 'USD') return annual ? tier.annualUsd : tier.monthlyUsd;
  return annual ? tier.annualInr : tier.monthlyInr;
}

export function formatPlanPrice(amount: number, currency: 'USD' | 'INR'): string {
  return currency === 'USD' ? `$${amount.toLocaleString('en-US')}` : `₹${amount.toLocaleString('en-IN')}`;
}

export interface PricingTier {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyUsd: number;
  annualUsd: number;
  monthlyInr: number;
  annualInr: number;
  popular?: boolean;
  ctaLabel: string;
  skuLimit: string;
  features: string[];
  razorpayPlanCode: string;
}

export interface ForecastSimInput {
  vertical: VerticalId;
  skuType: 'mature' | 'zero-shot' | 'seasonal';
  baseWeeklyUnits: number;
  priceDeltaPct: number;
  signalShock: 'none' | 'viral-trends' | 'weather-disruption' | 'competitor-stockout';
}

export interface ForecastSimPoint {
  week: string;
  actual: number | null;
  p10: number | null;
  p50: number | null;
  p90: number | null;
  baselineNoPriceChange: number | null;
}

export interface ForecastSimOutput {
  series: ForecastSimPoint[];
  elasticityCoeff: number;
  safetyStockUnits: number;
  eoqUnits: number;
  recommendedMarkdownPct: number;
  conformalCoverage: number;
  mapeEstimate: number;
  actionDirective: string;
}

export const SIGNAL_TICKER_ITEMS: SignalTickerItem[] = [
  {
    id: 'sig-1',
    source: 'GOOGLE TRENDS',
    metric: 'Linen Overshirt Velocity',
    delta: '+38.4% WoW',
    severity: 'teal',
  },
  {
    id: 'sig-2',
    source: 'FDA OPEN-DATA',
    metric: 'Cold-Chain Lot #449-B Alert',
    delta: '0 Excursions',
    severity: 'teal',
  },
  {
    id: 'sig-3',
    source: 'WEATHER TELEMETRY',
    metric: 'Monsoon Shift • West Corridor',
    delta: '+14h Lead Risk',
    severity: 'amber',
  },
  {
    id: 'sig-4',
    source: 'REDDIT SENTIMENT',
    metric: 'r/MechanicalKeyboards Surge',
    delta: '3.2σ Spike',
    severity: 'blue',
  },
  {
    id: 'sig-5',
    source: 'COMPETITOR INDEX',
    metric: 'SKU Elasticity Re-benchmark',
    delta: 'ε = -1.64',
    severity: 'amber',
  },
  {
    id: 'sig-6',
    source: 'POSTGRES RLS',
    metric: 'Tenant Isolation Policy',
    delta: '31 Tables Active',
    severity: 'blue',
  },
  {
    id: 'sig-7',
    source: 'WEBSOCKET BUS',
    metric: 'Signal Ingestion Latency',
    delta: '42ms p95',
    severity: 'teal',
  },
];

export const VERTICALS: VerticalConfig[] = [
  {
    id: 'apparel',
    name: 'Apparel & Fashion',
    shortLabel: 'Apparel',
    tagline: 'Seasonal trend curves, size-curve matrices & zero-panic markdowns',
    description:
      'Capture viral aesthetic shifts from Google Trends and social feeds before stockouts hit. SANKET models color/size cannibalization and schedules causal markdown ladders that preserve gross margin.',
    accentHex: '#A855F7',
    uiHex: '#C084FC',
    secondaryHex: '#64748B',
    motif: 'Seasonal trend curves — SS/AW velocity waves vs. a static plan',
    chartTitle: 'Seasonal Trend Velocity vs. Causal Markdown Curve',
    chartType: 'seasonal',
    primaryLabel: 'Predicted Sell-Through',
    secondaryLabel: 'Legacy Static Plan',
    unitSuffix: ' units',
    kpis: [
      { label: 'Markdown Erosion Saved', value: '-31.4%', delta: 'Causal Elasticity' },
      { label: 'Zero-Shot New Drops', value: '89.2%', delta: '768-dim SKU Match' },
      { label: 'Size Matrix Fill Rate', value: '96.8%', delta: 'Multi-Echelon' },
    ],
    capabilities: [
      'Zero-shot demand forecasting for unreleased SS/AW collections',
      'Dynamic markdown optimization before end-of-season clearance',
      'Google Trends + Reddit fashion subculture spike ingestion',
      'Store-to-DC size-curve rebalancing via RL replenishment',
    ],
    chartData: [
      { label: 'W1', primary: 420, secondary: 390, lower: 375, upper: 465 },
      { label: 'W2', primary: 540, secondary: 410, lower: 485, upper: 600 },
      { label: 'W3', primary: 790, secondary: 455, lower: 710, upper: 865 },
      { label: 'W4', primary: 1120, secondary: 520, lower: 1015, upper: 1230 },
      { label: 'W5', primary: 980, secondary: 610, lower: 890, upper: 1085 },
      { label: 'W6', primary: 840, secondary: 680, lower: 760, upper: 925 },
      { label: 'W7', primary: 710, secondary: 590, lower: 640, upper: 790 },
      { label: 'W8', primary: 650, secondary: 430, lower: 585, upper: 720 },
    ],
  },
  {
    id: 'electronics',
    name: 'Consumer Electronics',
    shortLabel: 'Electronics',
    tagline: 'Short lifecycle surges, BOM lead-time hedging & launch allocation',
    description:
      'Electronics SKUs live and die within 16-week launch windows. SANKET combines Chronos zero-shot priors with Reddit hardware sentiment and competitor price tracking to synchronize factory lead times.',
    accentHex: '#3B82F6',
    uiHex: '#60A5FA',
    secondaryHex: '#64748B',
    motif: 'Launch surge S-curve vs. component lead-time buffer',
    chartTitle: 'Launch Surge Curve vs. Component Lead-Time Buffer',
    chartType: 'lifecycle',
    primaryLabel: 'Launch Demand (P50)',
    secondaryLabel: 'Safety Buffer Target',
    unitSuffix: ' units',
    kpis: [
      { label: 'Launch Forecast Accuracy', value: '93.4%', delta: 'Chronos + DeepAR' },
      { label: 'Obsolescence Write-Off', value: '-28.5%', delta: 'Lifecycle Decay' },
      { label: 'Price Elasticity Lift', value: '+11.2%', delta: 'Margin Optimized' },
    ],
    capabilities: [
      'Zero-shot demand ramps for flagship & accessory launches',
      'BOM-level multi-echelon allocation across hubs & retail',
      'Live competitor price scrape + causal elasticity re-pricing',
      'Reddit / tech review sentiment surge triggers via WebSocket',
    ],
    chartData: [
      { label: 'L+1', primary: 260, secondary: 300, lower: 210, upper: 325 },
      { label: 'L+2', primary: 680, secondary: 620, lower: 590, upper: 790 },
      { label: 'L+3', primary: 1450, secondary: 1210, lower: 1280, upper: 1640 },
      { label: 'L+4', primary: 1690, secondary: 1490, lower: 1510, upper: 1890 },
      { label: 'L+5', primary: 1380, secondary: 1420, lower: 1220, upper: 1560 },
      { label: 'L+6', primary: 1090, secondary: 1180, lower: 950, upper: 1240 },
      { label: 'L+7', primary: 840, secondary: 940, lower: 730, upper: 960 },
      { label: 'L+8', primary: 670, secondary: 720, lower: 575, upper: 770 },
    ],
  },
  {
    id: 'pharma',
    name: 'Pharmaceuticals',
    shortLabel: 'Pharma & Cold-Chain',
    tagline: '21 CFR Part 11 audit trails, GxP compliance & cold-chain excursion lines',
    description:
      'Built for regulated biologics and critical-care distribution. Every forecast adjustment, batch release decision, and 2°C–8°C lane telemetry reading is signed into an immutable PostgreSQL audit ledger.',
    accentHex: '#11A898',
    uiHex: '#2DD4BF',
    secondaryHex: '#64748B',
    motif: 'Cold-chain lane temperature inside the 2–8 °C GxP corridor',
    chartTitle: 'Cold-Chain Lane Telemetry (2°C–8°C GxP Envelope)',
    chartType: 'coldchain',
    primaryLabel: 'Lane Temp (°C)',
    secondaryLabel: 'Predicted Thermal Drift',
    unitSuffix: '°C',
    kpis: [
      { label: '21 CFR Part 11 Audit', value: '100%', delta: 'Immutable SHA-256' },
      { label: 'Excursion Prevention', value: '99.7%', delta: '4h Early Warning' },
      { label: 'Batch Expiry Waste', value: '-42.0%', delta: 'FEFO Allocation' },
    ],
    capabilities: [
      'GxP & 21 CFR Part 11 electronic signature & immutable audit logs',
      'Real-time FDA recall & shortage feed ingestion',
      'Lot-level FEFO expiry & batch release readiness gating',
      'Cold-chain ambient weather + transit delay thermal risk scoring',
    ],
    auditNote:
      'PART-11 HASH: 0x9F4A...82C1 • BATCH #BIO-884 RELEASED • ELECTRONIC SIG VERIFIED',
    chartData: [
      { label: '00:00', primary: 4.2, secondary: 4.3, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '04:00', primary: 4.5, secondary: 4.6, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '08:00', primary: 5.1, secondary: 5.0, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '12:00', primary: 6.4, secondary: 6.1, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '16:00', primary: 7.3, secondary: 6.8, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '20:00', primary: 5.6, secondary: 5.4, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '00:00+', primary: 4.4, secondary: 4.5, lower: 2.0, upper: 8.0, threshold: 8.0 },
      { label: '04:00+', primary: 4.1, secondary: 4.2, lower: 2.0, upper: 8.0, threshold: 8.0 },
    ],
  },
  {
    id: 'agriculture',
    name: 'Agriculture',
    shortLabel: 'Agriculture',
    tagline: 'Weather anomaly signals, perishable spoilage windows & input demand',
    description:
      'Align seed, fertilizer, and fresh-produce distribution with micro-climate shifts. SANKET fuses hyperlocal precipitation, soil moisture, and transit heat exposure directly into EOQ and spoilage models.',
    accentHex: '#65A30D',
    uiHex: '#A3E635',
    secondaryHex: '#64748B',
    motif: 'Harvest intake vs. cold-storage capacity through the monsoon',
    chartTitle: 'Harvest Intake Forecast vs. Perishable Spoilage Risk',
    chartType: 'harvest',
    primaryLabel: 'Projected Yield Supply',
    secondaryLabel: 'Cold-Storage Capacity',
    unitSuffix: ' MT',
    kpis: [
      { label: 'Post-Harvest Spoilage', value: '-36.1%', delta: 'Weather-Coupled' },
      { label: 'Agri-Input Stockouts', value: '-48.0%', delta: 'Regional Signals' },
      { label: 'EOQ Dispatch Precision', value: '94.9%', delta: 'Multi-Depot' },
    ],
    capabilities: [
      'Real-time weather & monsoon anomaly ingestion per pin-code',
      'Perishable shelf-life constraints embedded in RL replenishment',
      'Seasonal commodity price elasticity & forward procurement',
      'Regional warehouse-to-mandi multi-echelon balancing',
    ],
    chartData: [
      { label: 'Mar', primary: 340, secondary: 360, lower: 295, upper: 390 },
      { label: 'Apr', primary: 510, secondary: 490, lower: 450, upper: 575 },
      { label: 'May', primary: 780, secondary: 710, lower: 695, upper: 860 },
      { label: 'Jun', primary: 920, secondary: 840, lower: 825, upper: 1025 },
      { label: 'Jul', primary: 1140, secondary: 980, lower: 1010, upper: 1280 },
      { label: 'Aug', primary: 1050, secondary: 990, lower: 930, upper: 1170 },
      { label: 'Sep', primary: 810, secondary: 840, lower: 720, upper: 905 },
      { label: 'Oct', primary: 620, secondary: 660, lower: 545, upper: 695 },
    ],
  },
  {
    id: 'hardware',
    name: 'Hardware & Industrial',
    shortLabel: 'Hardware',
    tagline: 'Intermittent spare-parts velocity, dealer tiers & multi-echelon EOQ',
    description:
      'Long-tail industrial fasteners, power tools, and OEM spares suffer from lumpy intermittent demand. DeepAR + LightGBM quantile modeling eliminates dead capital while hitting strict SLA fill targets.',
    accentHex: '#D97706',
    uiHex: '#FBBF24',
    secondaryHex: '#64748B',
    motif: 'Lumpy dealer demand vs. RL-optimal multi-echelon stock floor',
    chartTitle: 'Multi-Echelon Dealer Replenishment vs. Safety Stock',
    chartType: 'echelon',
    primaryLabel: 'Dealer Demand Signal',
    secondaryLabel: 'RL Optimal Stock Floor',
    unitSuffix: ' kits',
    kpis: [
      { label: 'Working Capital Freed', value: '24.6%', delta: 'Long-Tail EOQ' },
      { label: 'OEM Spares SLA', value: '98.4%', delta: 'DeepAR Quantiles' },
      { label: 'Dead-Stock Reduction', value: '-33.8%', delta: 'Multi-Echelon RL' },
    ],
    capabilities: [
      'Probabilistic intermittent demand modeling across 50k+ spare SKUs',
      'Multi-echelon factory → regional hub → dealer safety stock',
      'Automated EOQ & MOQ constraint solver for supplier POs',
      'ERP, Shopify B2B, and NetSuite bidirectional connector sync',
    ],
    chartData: [
      { label: 'Q1-A', primary: 185, secondary: 210, lower: 145, upper: 230 },
      { label: 'Q1-B', primary: 310, secondary: 265, lower: 260, upper: 365 },
      { label: 'Q2-A', primary: 240, secondary: 255, lower: 195, upper: 295 },
      { label: 'Q2-B', primary: 490, secondary: 420, lower: 425, upper: 565 },
      { label: 'Q3-A', primary: 530, secondary: 470, lower: 465, upper: 610 },
      { label: 'Q3-B', primary: 390, secondary: 410, lower: 335, upper: 455 },
      { label: 'Q4-A', primary: 615, secondary: 550, lower: 540, upper: 695 },
      { label: 'Q4-B', primary: 580, secondary: 540, lower: 510, upper: 660 },
    ],
  },
];

export const BENTO_FEATURES: BentoFeature[] = [
  {
    id: 'ml-ensemble',
    badge: '5-STAGE ML FORECASTING',
    title: 'An ensemble that knows what it doesn’t know.',
    summary:
      'Chronos foundation transformers, DeepAR probabilistic RNNs and LightGBM gradient boosting are stacked by a meta-learner, then conformally calibrated into honest P10 / P50 / P90 intervals.',
    metric: '-34.8%',
    metricLabel: 'wMAPE vs. ARIMA baseline',
    span: 'md:col-span-2 lg:col-span-2 lg:row-span-2',
    accent: 'blue',
    visual: 'ensemble',
    technicalSpec:
      'ensemble = 0.36·Chronos + 0.34·DeepAR + 0.30·LightGBM → conformal_quantile([0.1, 0.5, 0.9])',
    highlights: ['Chronos-T5', 'DeepAR quantiles', 'LightGBM lag graph', 'Meta-stacker', 'Conformal P90'],
  },
  {
    id: 'zero-shot',
    badge: 'ZERO-SHOT CHRONOS',
    title: 'Forecast SKUs that have never sold.',
    summary:
      'New launches are embedded into a 768-dim attribute space and inherit demand priors from their nearest behavioural cohorts — day-one forecasts with zero history.',
    metric: '89.2%',
    metricLabel: 'cold-start accuracy',
    span: 'md:col-span-2 lg:col-span-2',
    accent: 'teal',
    visual: 'vectors',
    technicalSpec: 'prior = chronos.zero_shot(embed(sku_attrs) ⟶ knn(cohort_idx, k=12))',
    highlights: ['768-dim pgvector', 'Cohort kNN', 'Launch ramps'],
  },
  {
    id: 'signal-ingestion',
    badge: 'SIGNAL INGESTION',
    title: 'The outside world, streamed in.',
    summary:
      'Weather, Google Trends, Reddit, FDA recalls and competitor prices land over WebSockets and re-weight forecasts in real time.',
    metric: '42ms',
    metricLabel: 'p95 propagation',
    span: 'lg:col-span-1',
    accent: 'amber',
    visual: 'radar',
    technicalSpec: 'ws://stream.sanket/v2/signals → [weather, trends, reddit, fda, pricing]',
    highlights: ['Weather', 'Trends', 'Reddit', 'FDA', 'Pricing'],
  },
  {
    id: 'enterprise-rls',
    badge: 'MULTI-TENANT RLS',
    title: 'Isolation enforced by Postgres itself.',
    summary:
      'Row-Level Security scopes every query across 31+ tables by tenant — no application-layer trust required.',
    metric: '31+',
    metricLabel: 'RLS-isolated tables',
    span: 'lg:col-span-1',
    accent: 'blue',
    visual: 'tenants',
    technicalSpec:
      "CREATE POLICY tenant_isolation ON forecast_runs USING (tenant_id = current_setting('app.tenant_id')::uuid);",
    highlights: ['PostgreSQL RLS', 'Shopify / ERP webhooks', 'Razorpay metering'],
  },
  {
    id: 'optimization-suite',
    badge: 'OPTIMIZATION SUITE',
    title: 'From probability to purchase order.',
    summary:
      'Safety stock, EOQ lot sizing, causal markdown ladders and RL multi-echelon replenishment turn every forecast band into an executable decision.',
    metric: '98.4%',
    metricLabel: 'target service fill rate',
    span: 'md:col-span-2 lg:col-span-2',
    accent: 'teal',
    visual: 'sawtooth',
    technicalSpec: 'policy.step(echelon_state, p90_demand, lead_time_σ) → po_qty, transfer_map, markdown_pct',
    highlights: ['Safety stock', 'EOQ', 'Markdown (Double-ML)', 'Multi-echelon RL'],
  },
  {
    id: 'pharma-gxp',
    badge: 'GxP · 21 CFR PART 11',
    title: 'Audit trails a regulator can verify.',
    summary:
      'Hash-chained, e-signed audit logs, batch-release gates and continuous 2–8 °C cold-chain telemetry — compliance as a property of the data model.',
    metric: '100%',
    metricLabel: 'Part 11 traceability',
    span: 'md:col-span-2 lg:col-span-2',
    accent: 'teal',
    visual: 'ledger',
    technicalSpec: 'SHA256(prev_hash ‖ actor_id ‖ batch_state ‖ signed_ts) → immutable_log',
    highlights: ['Hash-chained ledger', 'E-signatures', 'Cold-chain alerts'],
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01',
    title: 'Multi-Signal Ingestion & RLS Store',
    subtitle: 'ERP + 7 External Connectors',
    latency: '42ms stream',
    accent: 'blue',
    details:
      'Orders, inventory ledgers, and POS ticks flow from Shopify, NetSuite, and SAP alongside live weather, Google Trends, Reddit, FDA alerts, and competitor prices into 31+ PostgreSQL RLS tables.',
    stackTags: ['PostgreSQL RLS', 'WebSockets', 'FDA / Weather', 'E-Commerce APIs'],
    codeArtifact: 'INGEST -> tenant_id=org_89f • 31 tables • RLS enforced',
  },
  {
    step: '02',
    title: '768-Dim Semantic & Temporal Embeddings',
    subtitle: 'Zero-Shot SKU Representation',
    latency: '18ms encode',
    accent: 'teal',
    details:
      'New SKUs with zero historical sales are projected into a 768-dimensional semantic and attribute vector space, linking cold-start launches to nearest behavioral cohorts across seasons.',
    stackTags: ['768-dim Vectors', 'Cold-Start Priors', 'pgvector', 'Attribute Graph'],
    codeArtifact: 'EMBED -> vec[768] cosine_sim(new_sku, cohort_idx)=0.91',
  },
  {
    step: '03',
    title: 'Heterogeneous 5-Stage ML Ensemble',
    subtitle: 'Chronos + DeepAR + LightGBM',
    latency: '190ms batch',
    accent: 'blue',
    details:
      'Foundation transformer priors (Chronos), autoregressive probabilistic RNNs (DeepAR), and cross-SKU gradient boosted trees (LightGBM) run in parallel and blend via stacked meta-weights.',
    stackTags: ['Chronos-T5', 'DeepAR', 'LightGBM', 'Meta-Stacker'],
    codeArtifact: 'ENSEMBLE -> P10/P50/P90 weights=[0.36, 0.34, 0.30]',
  },
  {
    step: '04',
    title: 'Causal Inference & Price Elasticity',
    subtitle: 'Counterfactual Demand Isolation',
    latency: '65ms solve',
    accent: 'amber',
    details:
      'Double-machine-learning models separate true price-elasticity lift from holiday surges and competitor stockouts, preventing margin-destroying discount spirals.',
    stackTags: ['Double-ML', 'Elasticity Curve', 'Promo Lift', 'Cannibalization'],
    codeArtifact: 'CAUSAL -> elasticity=-1.68 • net_margin_lift=+14.2%',
  },
  {
    step: '05',
    title: 'Conformal Calibration & RL Replenishment',
    subtitle: 'Safety Stock, EOQ & GxP Gate',
    latency: '31ms dispatch',
    accent: 'teal',
    details:
      'Distribution-free conformal intervals guarantee calibrated coverage, feeding multi-echelon safety stock, EOQ purchase orders, dynamic markdown schedules, and 21 CFR Part 11 signed logs.',
    stackTags: ['Conformal P90', 'RL Policy', 'EOQ & Safety Stock', '21 CFR Part 11'],
    codeArtifact: 'DISPATCH -> PO_QTY=840 • Safety=190 • GxP_SIG=VERIFIED',
  },
];

export const PLATFORM_METRICS = [
  {
    value: 31,
    suffix: '+',
    label: 'PostgreSQL RLS Tables',
    sublabel: 'Tenant-isolated transactional & time-series schema',
  },
  {
    value: 7,
    suffix: '',
    label: 'External Signal Connectors',
    sublabel: 'Weather, Trends, Reddit, FDA, Competitor, ERP, Webhooks',
  },
  {
    value: 768,
    suffix: '-dim',
    label: 'Vector SKU Embeddings',
    sublabel: 'Zero-shot cold-start similarity & semantic matching',
  },
  {
    value: 5,
    suffix: '',
    label: 'Industry Verticals',
    sublabel: 'Apparel, Electronics, Pharma, Agriculture, Hardware',
  },
  {
    value: 99.9,
    suffix: '%',
    decimals: 1,
    label: 'Operational Uptime',
    sublabel: 'WebSocket live telemetry & deterministic fallback',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Moving from rigid seasonal spreadsheets to SANKET’s Chronos + causal markdown curves cut our end-of-season clearance margin loss by 31% across 4,200 apparel SKUs.',
    author: 'Ananya Deshmukh',
    role: 'VP of Supply Chain Planning',
    company: 'Vastra Collective (Apparel Retail)',
    impact: '-31% Markdown Loss',
    vertical: 'Apparel & Fashion',
  },
  {
    quote:
      'Our QA team needed 21 CFR Part 11 immutable audit logs alongside real-time cold-chain alerts. SANKET flagged a 7.4°C lane drift four hours before batch excursion.',
    author: 'Dr. Vikramaditya Nair',
    role: 'Director of Cold-Chain Operations',
    company: 'HelixBio Therapeutics',
    impact: '0 Cold-Chain Excursions',
    vertical: 'Pharmaceuticals',
  },
  {
    quote:
      'Zero-shot forecasting via 768-dim embeddings solved our biggest headache: allocating factory runs for brand-new hardware SKUs before week-one POS data even arrives.',
    author: 'Marcus Vance',
    role: 'Head of Demand & S&OP',
    company: 'Kinetix Consumer Hardware',
    impact: '4.2x Faster Launch Planning',
    vertical: 'Consumer Electronics',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'Operational beta for single-vertical demand teams',
    monthlyUsd: 490,
    annualUsd: 390,
    monthlyInr: 41000,
    annualInr: 32500,
    ctaLabel: 'Start Beta Workspace',
    skuLimit: 'Up to 10,000 SKUs • 1 Vertical',
    razorpayPlanCode: 'plan_sanket_growth_v2',
    features: [
      'Chronos + LightGBM ensembled forecasts (P10/P50/P90)',
      'Zero-shot cold-start SKU embeddings (768-dim)',
      '3 external signal feeds (Weather, Trends, Competitor)',
      'Safety stock & EOQ replenishment recommendations',
      'Shopify & WooCommerce native connectors',
      'PostgreSQL RLS multi-tenant workspace isolation',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    tagline: 'Full 5-stage ML, causal elasticity & RL multi-echelon control',
    monthlyUsd: 1490,
    annualUsd: 1190,
    monthlyInr: 124000,
    annualInr: 99000,
    popular: true,
    ctaLabel: 'Provision Scale Cluster',
    skuLimit: 'Up to 150,000 SKUs • 3 Verticals',
    razorpayPlanCode: 'plan_sanket_scale_v2',
    features: [
      'Full 5-stage ensemble (Chronos + DeepAR + LightGBM + Stacker)',
      'Causal inference & dynamic markdown elasticity engine',
      'RL multi-echelon hub-to-store replenishment optimizer',
      'All 7 external connectors + live WebSocket alert streams',
      'NetSuite, SAP & custom webhook ERP ingestion',
      'Automated Razorpay metered seat & usage billing',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'Regulated global networks & 21 CFR Part 11 GxP workloads',
    monthlyUsd: 3490,
    annualUsd: 2990,
    monthlyInr: 290000,
    annualInr: 249000,
    ctaLabel: 'Schedule Architecture Review',
    skuLimit: 'Unlimited SKUs • All 5 Verticals',
    razorpayPlanCode: 'plan_sanket_ent_v2',
    features: [
      'Pharma GxP & 21 CFR Part 11 immutable audit ledger',
      'Cold-chain IoT lane excursion alerting & batch release gates',
      'Dedicated PostgreSQL RLS cluster or private VPC deployment',
      'Custom 768-dim vector fine-tuning on proprietary catalogs',
      '99.95% operational SLA with dedicated forward-deployed ML engineer',
      'Enterprise Razorpay GST invoicing, ACH & PO procurement',
    ],
  },
];

const VERTICAL_ELASTICITY: Record<VerticalId, number> = {
  apparel: -1.85,
  electronics: -1.62,
  pharma: -0.45,
  agriculture: -1.18,
  hardware: -1.25,
};

const VERTICAL_LEAD_WEEKS: Record<VerticalId, number> = {
  apparel: 3.2,
  electronics: 4.5,
  pharma: 2.4,
  agriculture: 1.8,
  hardware: 3.8,
};

export function generateForecastSimulation(input: ForecastSimInput): ForecastSimOutput {
  const { vertical, skuType, baseWeeklyUnits, priceDeltaPct, signalShock } = input;
  const elasticity = VERTICAL_ELASTICITY[vertical];
  const leadWeeks = VERTICAL_LEAD_WEEKS[vertical];

  // Causal demand multiplier from price change: (1 + delta)^elasticity bounded smoothly
  const priceRatio = Math.max(0.55, 1 + priceDeltaPct / 100);
  const causalMultiplier = Math.pow(priceRatio, elasticity);

  const shockCurve = (futureIdx: number): number => {
    if (signalShock === 'viral-trends') {
      return 1 + 0.48 * Math.exp(-Math.pow(futureIdx - 3, 2) / 9);
    }
    if (signalShock === 'weather-disruption') {
      return vertical === 'agriculture' || vertical === 'pharma'
        ? 0.84 + 0.14 * Math.sin(futureIdx * 0.6)
        : 1.15 - 0.04 * futureIdx;
    }
    if (signalShock === 'competitor-stockout') {
      return 1 + 0.28 * Math.exp(-futureIdx * 0.18);
    }
    return 1;
  };

  const uncertaintySpread = skuType === 'zero-shot' ? 0.24 : skuType === 'seasonal' ? 0.18 : 0.12;
  const series: ForecastSimPoint[] = [];

  // 6 historical weeks (0 for zero-shot SKU!)
  for (let i = -5; i <= 0; i++) {
    const label = `W${i}`;
    if (skuType === 'zero-shot') {
      series.push({
        week: label,
        actual: i === 0 ? Math.round(baseWeeklyUnits * 0.22) : 0,
        p10: null,
        p50: null,
        p90: null,
        baselineNoPriceChange: null,
      });
    } else {
      const seasonalWave =
        skuType === 'seasonal' ? 1 + 0.22 * Math.sin((i + 6) * 0.7) : 1 + 0.06 * Math.cos(i * 0.9);
      const val = Math.round(baseWeeklyUnits * seasonalWave);
      series.push({
        week: label,
        actual: val,
        p10: null,
        p50: null,
        p90: null,
        baselineNoPriceChange: null,
      });
    }
  }

  let cumulativeForecast = 0;
  let maxForecast = 0;

  // 10 future weeks
  for (let f = 1; f <= 10; f++) {
    const seasonalWave =
      skuType === 'seasonal'
        ? 1 + 0.34 * Math.sin(f * 0.55)
        : skuType === 'zero-shot'
          ? 0.45 + 0.68 * (1 - Math.exp(-f * 0.42))
          : 1 + 0.07 * Math.sin(f * 0.65);

    const baseline = Math.round(baseWeeklyUnits * seasonalWave * shockCurve(f));
    const p50 = Math.round(baseline * causalMultiplier);
    const horizonSpread = uncertaintySpread + f * 0.011;
    const p10 = Math.max(0, Math.round(p50 * (1 - horizonSpread)));
    const p90 = Math.round(p50 * (1 + horizonSpread * 1.12));

    cumulativeForecast += p50;
    if (p50 > maxForecast) maxForecast = p50;

    series.push({
      week: `F+${f}`,
      actual: null,
      p10,
      p50,
      p90,
      baselineNoPriceChange: baseline,
    });
  }

  const avgWeeklyForecast = cumulativeForecast / 10;
  const safetyStockUnits = Math.round(avgWeeklyForecast * Math.sqrt(leadWeeks) * (uncertaintySpread * 2.1));
  // EOQ heuristic scaled smoothly with demand
  const eoqUnits = Math.round(Math.sqrt((2 * (avgWeeklyForecast * 52) * 145) / 14));
  const recommendedMarkdownPct =
    priceDeltaPct > 10 ? 12 : vertical === 'apparel' ? 15 : vertical === 'pharma' ? 0 : 8;

  const mapeEstimate = Number(
    (skuType === 'zero-shot' ? 11.4 : skuType === 'seasonal' ? 7.8 : 5.6).toFixed(1)
  );
  const conformalCoverage = Number((94.6 - uncertaintySpread * 6).toFixed(1));

  const actionDirective =
    vertical === 'pharma'
      ? `Lock batch lot FEFO schedule for ${eoqUnits.toLocaleString()} units; maintain ${safetyStockUnits.toLocaleString()} cold-chain buffer units under 2°C–8°C SLA.`
      : signalShock === 'viral-trends'
        ? `Pre-position +${safetyStockUnits.toLocaleString()} buffer units via RL hub transfer before F+3 peak; dispatch EOQ PO of ${eoqUnits.toLocaleString()} units.`
        : priceDeltaPct < -5
          ? `Promo elasticity (ε=${elasticity}) drives +${Math.round((causalMultiplier - 1) * 100)}% volume lift; increase replenishment PO to ${eoqUnits.toLocaleString()} units.`
          : `Maintain ${safetyStockUnits.toLocaleString()} safety stock across nodes; schedule EOQ cycle of ${eoqUnits.toLocaleString()} units with ${recommendedMarkdownPct}% late-cycle markdown guard.`;

  return {
    series,
    elasticityCoeff: elasticity,
    safetyStockUnits,
    eoqUnits,
    recommendedMarkdownPct,
    conformalCoverage,
    mapeEstimate,
    actionDirective,
  };
}
