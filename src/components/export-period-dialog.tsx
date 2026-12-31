import { useMemo, useState } from "react";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  EXPORT_PERIOD_TYPES,
  MONTH_NAMES,
  QUARTER_OPTIONS,
  buildExportRequest,
  quarterOf,
  todayIso,
  type ExportPeriodType,
  type ExportRequest,
} from "@/lib/export-period";

type ExportPeriodDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Tahun yang bisa dipilih. */
  years: number[];
  /** Dipanggil saat tombol unduh ditekan; dialog menunggu hingga selesai. */
  onExport: (request: ExportRequest) => Promise<void>;
  title?: string;
};

const SELECT_CLASS =
  "w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2 pr-8 text-[12px] font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#007A64] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60";

const INPUT_CLASS =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-[12px] font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#007A64] disabled:cursor-not-allowed disabled:opacity-60";

const LABEL_CLASS = "mb-1.5 block text-[11px] font-semibold text-gray-600";

function optionClass(active: boolean): string {
  return `rounded-lg border px-3 py-2 text-[12px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
    active
      ? "border-[#007A64] bg-[#007A64] text-white"
      : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
  }`;
}

function SelectArrow() {
  return (
    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-gray-400">
      ▼
    </span>
  );
}

/** Dialog pilih periode ekspor Excel: harian, bulanan, triwulan, atau tahunan. */
export function ExportPeriodDialog({
  open,
  onOpenChange,
  years,
  onExport,
  title = "Export Excel",
}: ExportPeriodDialogProps) {
  const now = new Date();
  const [type, setType] = useState<ExportPeriodType>("monthly");
  const [date, setDate] = useState(todayIso);
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [quarter, setQuarter] = useState(quarterOf(now.getMonth() + 1));
  const [year, setYear] = useState(
    years.includes(now.getFullYear()) ? now.getFullYear() : (years[0] ?? now.getFullYear()),
  );
  const [exporting, setExporting] = useState(false);

  const request = useMemo(
    () => buildExportRequest({ type, date, month, quarter, year }),
    [type, date, month, quarter, year],
  );

  const canExport = !exporting && (type !== "daily" || date !== "");

  const handleExport = async () => {
    setExporting(true);
    try {
      await onExport(request);
    } finally {
      setExporting(false);
    }
  };

  const yearSelect = (
    <label className="block">
      <span className={LABEL_CLASS}>Tahun</span>
      <div className="relative">
        <select
          value={year}
          disabled={exporting}
          onChange={(e) => setYear(Number(e.target.value))}
          className={SELECT_CLASS}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <SelectArrow />
      </div>
    </label>
  );

  return (
    <Dialog open={open} onOpenChange={(next) => !exporting && onOpenChange(next)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[15px]">{title}</DialogTitle>
          <DialogDescription className="text-[12px]">
            Pilih jenis periode, lalu tentukan tanggal, bulan, triwulan, atau tahunnya.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className={LABEL_CLASS}>Jenis Periode</p>
            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Jenis Periode">
              {EXPORT_PERIOD_TYPES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={type === opt.value}
                  disabled={exporting}
                  onClick={() => setType(opt.value)}
                  className={optionClass(type === opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {type === "daily" && (
            <label className="block">
              <span className={LABEL_CLASS}>Tanggal</span>
              <input
                type="date"
                value={date}
                max={todayIso()}
                disabled={exporting}
                onChange={(e) => setDate(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          )}

          {type === "monthly" && (
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={LABEL_CLASS}>Bulan</span>
                <div className="relative">
                  <select
                    value={month}
                    disabled={exporting}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className={SELECT_CLASS}
                  >
                    {MONTH_NAMES.map((name, i) => (
                      <option key={name} value={i + 1}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <SelectArrow />
                </div>
              </label>
              {yearSelect}
            </div>
          )}

          {type === "quarterly" && (
            <>
              <div>
                <p className={LABEL_CLASS}>Triwulan</p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Triwulan">
                  {QUARTER_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={quarter === opt.value}
                      disabled={exporting}
                      onClick={() => setQuarter(opt.value)}
                      className={`${optionClass(quarter === opt.value)} flex flex-col items-center leading-tight`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`mt-0.5 text-[10px] font-medium ${
                          quarter === opt.value ? "text-white/80" : "text-gray-400"
                        }`}
                      >
                        {opt.months}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              {yearSelect}
            </>
          )}

          {type === "yearly" && yearSelect}

          <div className="rounded-lg bg-[#F0F5FA] px-3 py-2.5 text-[12px] text-gray-700">
            Data yang diekspor: <span className="font-semibold">{request.label}</span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <button
            type="button"
            disabled={exporting}
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!canExport}
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#007A64] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#00654F] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" />
            )}
            {exporting ? "Mengekspor..." : "Unduh Excel"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
