import { useMemo, useState } from "react";
import Topbar from "../components/Topbar";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../lib/storage";
import { apiLabels } from "../lib/apiClient";
import { Pencil, Plus, Trash2, X, Download } from "lucide-react";

function countHint(n: number) {
  if (n === 86) return "✅ 86 labels loaded";
  if (n < 86) return `⚠️ Missing ${86 - n} label(s)`;
  return `⚠️ Extra ${n - 86} label(s)`;
}

function clampInt(value: string, min: number, max: number, fallback: number) {
  const x = Number(value);
  if (!Number.isFinite(x)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(x)));
}

export default function SettingsPage() {
  const initial = useMemo(() => loadSettings(), []);

  const [labels, setLabels] = useState<string[]>(initial.classLabels);
  const [topK, setTopK] = useState(String(initial.topK));
  const [keepHistory, setKeepHistory] = useState(String(initial.keepHistory));
  const [status, setStatus] = useState<string | null>(null);

  const [loadingLabels, setLoadingLabels] = useState(false);

  // Modal state for label management
  const [manageOpen, setManageOpen] = useState(false);
  const [draftLabels, setDraftLabels] = useState<string[]>([]);
  const [draftErr, setDraftErr] = useState<string | null>(null);

  function flash(msg: string) {
    setStatus(msg);
    window.setTimeout(() => setStatus(null), 2500);
  }

  function openManage() {
    setDraftErr(null);
    setDraftLabels(labels.slice());
    setManageOpen(true);
  }

  function closeManage() {
    setManageOpen(false);
    setDraftErr(null);
  }

  function validateDraft(list: string[]) {
    // Trim but keep order; disallow empty labels
    const trimmed = list.map((s) => s.trim());
    const emptyIdx = trimmed.findIndex((s) => s.length === 0);
    if (emptyIdx !== -1) {
      return { ok: false as const, error: `Label at index ${emptyIdx} is empty. Remove it or fill it.` };
    }
    return { ok: true as const, value: trimmed };
  }

  function applyDraft() {
    const v = validateDraft(draftLabels);
    if (!v.ok) {
      setDraftErr(v.error);
      return;
    }
    setLabels(v.value);
    setManageOpen(false);
    setDraftErr(null);
    flash(`Labels updated in UI (${v.value.length} labels). Click "Save settings" to persist.`);
  }

  function onSave() {
    const next = {
      classLabels: labels.length ? labels : DEFAULT_SETTINGS.classLabels,
      topK: clampInt(topK, 1, 20, DEFAULT_SETTINGS.topK),
      keepHistory: clampInt(keepHistory, 0, 500, DEFAULT_SETTINGS.keepHistory)
    };
    saveSettings(next);
    flash(`Saved. Loaded ${next.classLabels.length} labels.`);
  }

  function onReset() {
    setLabels(DEFAULT_SETTINGS.classLabels);
    setTopK(String(DEFAULT_SETTINGS.topK));
    setKeepHistory(String(DEFAULT_SETTINGS.keepHistory));
    flash("Reset to defaults (not saved yet).");
  }

  async function onLoadFromBackend() {
    setLoadingLabels(true);
    setStatus(null);
    try {
      const res = await apiLabels(); // { count, labels }
      setLabels(res.labels);
      flash(`Loaded ${res.count} labels from backend. Click "Save settings" to persist.`);
    } catch (e: any) {
      flash(e?.message ?? "Failed to load labels from backend.");
    } finally {
      setLoadingLabels(false);
    }
  }

  return (
    <div className="min-h-full">
      <Topbar
        title="Settings"
        subtitle="Configure UI parameters. Labels are shown as a table; use Manage Labels to edit."
      />

      <div className="mx-auto max-w-6xl p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* LEFT: Labels table (read-only) */}
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-50">Class labels</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Index order must match your training class index. Deleting labels will shift indices.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={onLoadFromBackend}
                  disabled={loadingLabels}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/30 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60 disabled:opacity-50"
                  title="Fetch labels from FastAPI: GET /api/labels"
                >
                  <Download className="h-4 w-4" />
                  {loadingLabels ? "Loading..." : "Load from backend"}
                </button>

                <button
                  onClick={openManage}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-white"
                >
                  <Pencil className="h-4 w-4" />
                  Manage labels
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-400">
              <div>
                Loaded labels: <span className="font-semibold text-slate-200">{labels.length}</span>{" "}
                <span className="text-slate-500">({countHint(labels.length)})</span>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800/70">
              <div className="max-h-[520px] overflow-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="sticky top-0 bg-slate-950/60 backdrop-blur">
                    <tr className="text-xs text-slate-300">
                      <th className="w-20 px-4 py-3 font-semibold">Index</th>
                      <th className="px-4 py-3 font-semibold">Label</th>
                    </tr>
                  </thead>
                  <tbody>
                    {labels.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-4 py-4 text-xs text-slate-400">
                          No labels loaded. Click “Load from backend” or “Reset”, then “Save settings”.
                        </td>
                      </tr>
                    ) : (
                      labels.map((label, idx) => {
                        const extra = idx >= 86;
                        return (
                          <tr
                            key={`${idx}-${label}`}
                            className={`border-t border-slate-800/70 ${
                              extra ? "bg-amber-950/10" : "bg-slate-900/10"
                            }`}
                          >
                            <td className="px-4 py-3 text-xs text-slate-300 tabular-nums">{idx+1}</td>
                            <td className="px-4 py-3 text-xs text-slate-100">{label}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* <p className="mt-3 text-[11px] text-slate-500">
              Amber rows mean indices &gt; 85 (extra labels). For your fish dataset you likely want exactly 86 labels.
            </p> */}
          </div>

          {/* RIGHT: Display + Actions + Note */}
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
              <h2 className="text-sm font-semibold text-slate-50">Display</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs text-slate-400">Top-K shown</span>
                  <input
                    value={topK}
                    onChange={(e) => setTopK(e.target.value)}
                    inputMode="numeric"
                    className="w-full rounded-xl border border-slate-800/70 bg-slate-950/30 px-3 py-2 text-sm text-slate-100 focus:border-slate-600"
                    placeholder="5"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs text-slate-400">History items kept</span>
                  <input
                    value={keepHistory}
                    onChange={(e) => setKeepHistory(e.target.value)}
                    inputMode="numeric"
                    className="w-full rounded-xl border border-slate-800/70 bg-slate-950/30 px-3 py-2 text-sm text-slate-100 focus:border-slate-600"
                    placeholder="25"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
              <h2 className="text-sm font-semibold text-slate-50">Actions</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={onSave}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-white"
                >
                  Save settings
                </button>
                <button
                  onClick={onReset}
                  className="rounded-xl border border-slate-800/70 bg-slate-900/30 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60"
                >
                  Reset
                </button>
              </div>

              {status && (
                <div className="mt-3 rounded-xl border border-slate-800/70 bg-slate-950/30 p-3 text-xs text-slate-300">
                  {status}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
              <h2 className="text-sm font-semibold text-slate-50">Note</h2>
              <p className="mt-2 text-sm text-slate-300">
                Labels are displayed in a table. To edit or delete labels, use{" "}
                <span className="font-semibold">Manage labels</span>. After editing, click{" "}
                <span className="font-semibold">Save settings</span> to persist changes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Manage Labels Modal */}
      {manageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={closeManage} />

          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-800/70 bg-slate-950">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800/70 p-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-50">Manage labels</h3>
                <p className="mt-1 text-xs text-slate-400">
                    Editing a label only changes its text (index stays the same). Deleting a row will shift indices.
                </p>
              </div>
              <button
                onClick={closeManage}
                className="rounded-xl border border-slate-800/70 bg-slate-900/30 p-2 text-slate-200 hover:bg-slate-900/60"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs text-slate-300">
                  Draft count:{" "}
                  <span className="font-semibold text-slate-100">{draftLabels.length}</span>{" "}
                  <span className="text-slate-500">({countHint(draftLabels.length)})</span>
                </div>
                <button
                  onClick={() => {
                    setDraftErr(null);
                    setDraftLabels((prev) => [...prev, `New label ${prev.length}`]);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-white"
                >
                  <Plus className="h-4 w-4" />
                  Add label
                </button>
              </div>

              {draftErr && (
                <div className="mt-3 rounded-xl border border-red-900/40 bg-red-950/30 p-3 text-xs text-red-200">
                  {draftErr}
                </div>
              )}

              <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800/70">
                <div className="max-h-[420px] overflow-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="sticky top-0 bg-slate-950/60 backdrop-blur">
                      <tr className="text-xs text-slate-300">
                        <th className="w-20 px-4 py-3 font-semibold">Index</th>
                        <th className="px-4 py-3 font-semibold">Label</th>
                        <th className="w-24 px-4 py-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draftLabels.map((label, idx) => (
                        <tr key={`draft-${idx}`} className="border-t border-slate-800/70">
                          <td className="px-4 py-3 text-xs text-slate-300 tabular-nums">{idx}</td>
                          <td className="px-4 py-2">
                            <input
                              value={label}
                              onChange={(e) => {
                                const v = e.target.value;
                                setDraftErr(null);
                                setDraftLabels((prev) => {
                                  const next = prev.slice();
                                  next[idx] = v;
                                  return next;
                                });
                              }}
                              className="w-full rounded-xl border border-slate-800/70 bg-slate-950/30 px-3 py-2 text-xs text-slate-100 focus:border-slate-600"
                              placeholder={`Label ${idx}`}
                            />
                          </td>
                          <td className="px-4 py-2 text-right">
                            <button
                              onClick={() => {
                                setDraftErr(null);
                                setDraftLabels((prev) => prev.filter((_, i) => i !== idx));
                              }}
                              className="inline-flex items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/30 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60"
                              title="Delete row"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}

                      {draftLabels.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-4 py-4 text-xs text-slate-400">
                            No labels in draft. Click “Add label” to start.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <button
                  onClick={closeManage}
                  className="rounded-xl border border-slate-800/70 bg-slate-900/30 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60"
                >
                  Cancel
                </button>
                <button
                  onClick={applyDraft}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-white"
                >
                  Apply changes
                </button>
              </div>

              <p className="mt-3 text-[11px] text-slate-500">
                Apply changes updates the table in this page. Don’t forget to click <b>Save settings</b> to store them.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
