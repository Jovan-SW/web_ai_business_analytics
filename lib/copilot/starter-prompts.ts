import {
  formatMoneyShort,
  formatPercent,
  type DerivedDashboardData,
} from "@/lib/dashboard/derive-dashboard";
import type { StarterPromptDTO } from "./types";

function clampLabel(text: string, maxLen = 28): string {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Generates 4 deeply personalized, zero-LLM Suggested Prompts tailored strictly
 * to the authenticated user's active Workspace (industry, margins, top cost category,
 * top product, period history, cash runway, warnings, locked KPIs, and goals).
 */
export function buildPersonalizedStarterPrompts(
  derived: DerivedDashboardData
): StarterPromptDTO[] {
  const prompts: StarterPromptDTO[] = [];
  const biz = derived.businessName;
  const ind = derived.industryLabel;
  const cur = derived.currency;

  // 1. Primary Strategic Growth / Margin Gap / Top Product Prompt
  if (
    derived.netMarginPct !== null &&
    derived.targetMarginPct !== null &&
    derived.marginGapPct !== null &&
    derived.marginGapPct < -0.5
  ) {
    prompts.push({
      id: "margin-gap",
      label: `Kejar Margin ${derived.targetMarginPct.toFixed(0)}%`,
      iconKey: "target",
      prompt: `Net margin ${biz} saat ini ${formatPercent(derived.netMarginPct)}, masih di bawah target ${formatPercent(derived.targetMarginPct)}. Strategi paling realistis apa untuk menutup selisih ini di industri ${ind}?`,
    });
  } else if (derived.cashAndTarget.topProductName) {
    const product = derived.cashAndTarget.topProductName;
    prompts.push({
      id: "top-product",
      label: clampLabel(`Skala ${product}`),
      iconKey: "product",
      prompt: `Produk unggulan ${biz} adalah "${product}". Bagaimana strategi meningkatkan kontribusi margin dan repeat order untuk produk ini sekaligus menjaga diversifikasi bisnis ${ind} saya?`,
    });
  } else if (derived.primaryGoal) {
    prompts.push({
      id: "primary-goal",
      label: clampLabel(`Strategi ${biz}`),
      iconKey: "profit",
      prompt: `Tujuan utama ${biz} adalah "${derived.primaryGoal.slice(0, 120)}". Susun rencana aksi 30–90 hari berbasis data dashboard saya untuk mencapainya.`,
    });
  } else {
    prompts.push({
      id: "profit-strategy",
      label: `Strategi ${clampLabel(ind, 18)}`,
      iconKey: "profit",
      prompt: `Strategi paling berdampak apa yang harus saya jalankan bulan depan untuk meningkatkan profitabilitas ${biz} (${ind}) berdasarkan angka terverifikasi saya?`,
    });
  }

  // 2. Deterministic Forecast / Trend Prediction Prompt
  if (derived.periodSeries.length >= 2) {
    prompts.push({
      id: "forecast-trend",
      label: `Prediksi ${derived.periodSeries.length} Periode`,
      iconKey: "forecast",
      prompt: `Berdasarkan tren ${derived.periodSeries.length} periode terakhir ${biz} (${cur}), apakah pendapatan 3 bulan ke depan cenderung naik atau turun? Buatkan proyeksi Konservatif, Baseline, dan Optimis.`,
    });
  } else if (derived.monthlyRevenue !== null) {
    prompts.push({
      id: "forecast-baseline",
      label: "Prediksi 3 Bulan",
      iconKey: "forecast",
      prompt: `Dengan baseline omzet ${formatMoneyShort(derived.monthlyRevenue, cur)}, bagaimana proyeksi pendapatan dan laba ${biz} 3 bulan ke depan beserta faktor risiko utamanya?`,
    });
  } else {
    prompts.push({
      id: "forecast-readiness",
      label: "Proyeksi & Target",
      iconKey: "forecast",
      prompt: `Untuk bisnis ${ind} seperti ${biz}, KPI apa yang paling menentukan apakah performa 3 bulan ke depan akan naik atau turun, dan data apa yang perlu saya lengkapi dulu?`,
    });
  }

  // 3. Cost Structure / Top Expense / Channel Efficiency Prompt
  if (derived.expenseBreakdown.length > 0) {
    const sorted = [...derived.expenseBreakdown].sort((a, b) => b.amount - a.amount);
    const biggest = sorted[0];
    prompts.push({
      id: "expense-audit",
      label: clampLabel(`Efisiensi ${biggest.category}`),
      iconKey: "margin",
      prompt: `Pos biaya terbesar ${biz} adalah ${biggest.category} (${formatMoneyShort(biggest.amount, cur)}). Simulasikan dampak efisiensi 10% di pos ini terhadap laba bersih dan margin saya.`,
    });
  } else if (derived.salesChannelStreams.length >= 2) {
    const topChannel = [...derived.salesChannelStreams].sort(
      (a, b) => b.value - a.value
    )[0];
    prompts.push({
      id: "channel-mix",
      label: clampLabel(`Kanal ${topChannel.name}`),
      iconKey: "margin",
      prompt: `Kanal penjualan utama ${biz} adalah ${topChannel.name} (${topChannel.sharePct.toFixed(0)}%). Apakah ketergantungan kanal ini aman, dan bagaimana mengoptimalkan bauran kanal penjualan saya?`,
    });
  } else if (derived.monthlyExpenses !== null && derived.monthlyRevenue !== null) {
    prompts.push({
      id: "cost-ratio",
      label: "Simulasi Efisiensi 10%",
      iconKey: "margin",
      prompt: `Evaluasi rasio biaya ${biz} (${derived.expenseRatioPct !== null ? formatPercent(derived.expenseRatioPct) : "terverifikasi"}) dan simulasikan dampak penghematan biaya 10% terhadap net margin.`,
    });
  } else {
    prompts.push({
      id: "audit-structure",
      label: "Audit Struktur Biaya",
      iconKey: "margin",
      prompt: `Bantu saya mengaudit pos biaya paling kritis untuk model bisnis ${derived.businessModel.toUpperCase()} di industri ${ind} agar margin ${biz} lebih sehat.`,
    });
  }

  // 4. Risk, Cash Runway, Warnings, Locked Metrics, or Key Challenges Prompt
  if (derived.verificationWarnings.length > 0) {
    const warn = derived.verificationWarnings[0];
    prompts.push({
      id: "warning-review",
      label: "Audit Catatan Risiko",
      iconKey: "risk",
      prompt: `Dashboard ${biz} menandai catatan "${warn.title}". Jelaskan dampaknya ke keputusan bisnis saya dan langkah perbaikan yang harus diprioritaskan.`,
    });
  } else if (derived.cashAndTarget.runwayMonths !== null) {
    prompts.push({
      id: "cash-runway",
      label: `Runway ${derived.cashAndTarget.runwayMonths.toFixed(1)} Bln`,
      iconKey: "risk",
      prompt: `Dengan posisi kas ${biz} saat ini (estimasi runway ${derived.cashAndTarget.runwayMonths.toFixed(1)} bulan), risiko cashflow apa yang paling perlu diantisipasi kuartal ini?`,
    });
  } else if (derived.keyChallenges) {
    prompts.push({
      id: "key-challenges",
      label: "Solusi Tantangan Utama",
      iconKey: "risk",
      prompt: `Tantangan utama ${biz} saat ini: "${derived.keyChallenges.slice(0, 140)}". Apa langkah konkret paling efektif minggu ini untuk mengatasinya berdasarkan data saya?`,
    });
  } else if (derived.lockedMetrics.length > 0) {
    const locked = derived.lockedMetrics[0];
    prompts.push({
      id: "unlock-kpi",
      label: clampLabel(`Buka ${locked.label}`),
      iconKey: "unlock",
      prompt: `Mengapa metrik "${locked.label}" penting untuk bisnis ${ind} seperti ${biz}, dan data apa yang perlu saya lengkapi agar analisisnya terbuka penuh?`,
    });
  } else {
    prompts.push({
      id: "risk-opportunity",
      label: "Risiko & Peluang",
      iconKey: "risk",
      prompt: `Ringkas 3 risiko bisnis terbesar dan 3 peluang pertumbuhan paling realistis untuk ${biz} (${ind}) saat ini.`,
    });
  }

  return prompts.slice(0, 4);
}
