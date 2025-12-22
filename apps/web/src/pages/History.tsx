import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import Topbar from "../components/Topbar";
import { clearHistory, loadHistory } from "../lib/storage";

function formatPct(x: number) {
  return `${(x * 100).toFixed(2)}%`;
}

export default function HistoryPage() {
  const [version, setVersion] = useState(0);
  const items = useMemo(() => loadHistory(), [version]);

  function onClear() {
    clearHistory();
    setVersion((v) => v + 1);
  }

  return (
    <div className="min-h-full">
      <Topbar title="History" subtitle="Recent predictions stored locally in this browser." />

      <div className="mx-auto max-w-6xl p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-300">
            {items.length} item{items.length === 1 ? "" : "s"}
          </p>
          <button
            onClick={onClear}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/30 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
        </div>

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
                {it.imageDataUrl ? (
                  <img
                    src={it.imageDataUrl}
                    alt={it.imageName}
                    className="h-44 w-full object-contain bg-black/20"
                  />
                ) : (
                  <div className="h-44 w-full bg-black/20" />
                )}

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">{new Date(it.createdAt).toLocaleString()}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-50">{it.top1Label}</p>
                      <p className="text-xs text-slate-400">Confidence: {formatPct(it.top1Score)}</p>
                    </div>
                    <p className="max-w-[220px] truncate text-right text-xs text-slate-300">
                      {it.imageName}
                    </p>
                  </div>

                  <div className="mt-3 space-y-2">
                    {it.topK.map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-slate-200">{row.label}</p>
                        <p className="text-xs font-semibold text-slate-200">{formatPct(row.score)}</p>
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