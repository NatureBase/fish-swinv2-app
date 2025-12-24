import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import Topbar from "../components/Topbar";
import { apiHistory } from "../lib/apiClient";

type HistoryRow = {
  id: number;
  created_at: string | null;
  image_name: string;
  top1_label: string;
  top1_score: number;
  topK: { label: string; score: number }[];
};

function formatPct(x: number) {
  return `${(x * 100).toFixed(2)}%`;
}

function formatWhen(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

export default function HistoryPage() {
  const [version, setVersion] = useState(0);

  const [items, setItems] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const countText = useMemo(() => {
    const n = items.length;
    return `${n} item${n === 1 ? "" : "s"}`;
  }, [items.length]);

  async function reload() {
    setLoading(true);
    setErr(null);
    try {
      const data = await apiHistory(50);
      // apiHistory returns list, but shape differs from local HistoryItem => map it
      setItems(
        data.map((r: any) => ({
          id: r.id,
          created_at: r.created_at ?? null,
          image_name: r.image_name,
          top1_label: r.top1_label,
          top1_score: r.top1_score,
          topK: r.topK ?? []
        }))
      );
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load history");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);

  async function onClear() {
    // Requires backend endpoint DELETE /api/predictions
    setLoading(true);
    setErr(null);
    try {
      const r = await fetch("/api/predictions", { method: "DELETE" });
      if (!r.ok) {
        const txt = await r.text();
        throw new Error(`Clear failed: ${r.status} ${txt}`);
      }
      setVersion((v) => v + 1);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to clear history");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full">
      <Topbar title="History" subtitle="Recent predictions shown here." />

      <div className="mx-auto max-w-6xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-300">{loading ? "Loading..." : countText}</p>

          <button
            onClick={onClear}
            disabled={loading || items.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/30 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
        </div>

        {err && (
          <div className="mb-4 rounded-2xl border border-red-900/40 bg-red-950/30 p-4 text-sm text-red-200">
            {err}
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5 text-sm text-slate-400">
            No history yet. Go to Predict and upload an image.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((it) => (
              <div
                key={it.id}
                className="overflow-hidden rounded-2xl border border-slate-800/70 bg-slate-900/20"
              >
                {/* Backend history currently doesn't store thumbnails, so keep placeholder */}
                <div className="h-44 w-full bg-black/20" />

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">{formatWhen(it.created_at)}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-50">{it.top1_label}</p>
                      <p className="text-xs text-slate-400">
                        Confidence: {formatPct(it.top1_score)}
                      </p>
                    </div>
                    <p className="max-w-[220px] truncate text-right text-xs text-slate-300">
                      {it.image_name}
                    </p>
                  </div>

                  <div className="mt-3 space-y-2">
                    {it.topK.map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-slate-200">{row.label}</p>
                        <p className="text-xs font-semibold text-slate-200">
                          {formatPct(row.score)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
