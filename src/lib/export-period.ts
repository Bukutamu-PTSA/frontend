/**
 * Helper periode ekspor Excel: harian, bulanan, triwulan, atau tahunan.
 * Parameter yang dihasilkan dikirim ke GET /v1/reports/export/excel.
 */

export const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const EXPORT_PERIOD_TYPES = [
  { value: "daily", label: "Harian" },
  { value: "monthly", label: "Bulanan" },
  { value: "quarterly", label: "Triwulan" },
  { value: "yearly", label: "Tahunan" },
] as const;

export type ExportPeriodType = (typeof EXPORT_PERIOD_TYPES)[number]["value"];

export const QUARTER_OPTIONS = [
  { value: 1, label: "Triwulan I", months: "Januari – Maret" },
  { value: 2, label: "Triwulan II", months: "April – Juni" },
  { value: 3, label: "Triwulan III", months: "Juli – September" },
  { value: 4, label: "Triwulan IV", months: "Oktober – Desember" },
] as const;

export type ExportSelection = {
  type: ExportPeriodType;
  /** Tanggal "YYYY-MM-DD" untuk periode harian. */
  date: string;
  /** Bulan 1–12 untuk periode bulanan. */
  month: number;
  /** Triwulan 1–4. */
  quarter: number;
  year: number;
};

export type ExportRequest = {
  /** Query string untuk backend. */
  params: Record<string, string>;
  /** Label untuk pengguna, mis. "Triwulan III 2026 (Juli – September)". */
  label: string;
  /** Suffix nama file, mis. "2026-TW3". */
  fileSuffix: string;
};

/** Tanggal lokal hari ini sebagai "YYYY-MM-DD". */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Triwulan (1–4) dari bulan 1–12. */
export function quarterOf(month: number): number {
  return Math.floor((month - 1) / 3) + 1;
}

/** Ubah pilihan di dialog menjadi parameter request + label. */
export function buildExportRequest(selection: ExportSelection): ExportRequest {
  const { type, date, month, quarter, year } = selection;

  switch (type) {
    case "daily": {
      const [y, m, d] = date.split("-").map(Number);
      return {
        params: { period: "daily", date },
        label: y && m && d ? `${d} ${MONTH_NAMES[m - 1]} ${y}` : "Pilih tanggal terlebih dahulu",
        fileSuffix: date,
      };
    }
    case "monthly":
      return {
        params: { period: "monthly", year: String(year), month: String(month) },
        label: `${MONTH_NAMES[month - 1]} ${year}`,
        fileSuffix: `${year}-${String(month).padStart(2, "0")}`,
      };
    case "quarterly": {
      const option = QUARTER_OPTIONS[quarter - 1] ?? QUARTER_OPTIONS[0];
      return {
        params: { period: "quarterly", year: String(year), quarter: String(option.value) },
        label: `${option.label} ${year} (${option.months})`,
        fileSuffix: `${year}-TW${option.value}`,
      };
    }
    case "yearly":
      return {
        params: { period: "yearly", year: String(year) },
        label: `Tahun ${year}`,
        fileSuffix: String(year),
      };
  }
}
