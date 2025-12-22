import { useMemo, useState } from "react";
import Topbar from "../components/Topbar";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../lib/storage";

function parseLabels(text: string) {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function SettingsPage() {
  const initial = useMemo(() => loadSettings(), []);

  const [labelsText, setLabelsText] = useState(initial.classLabels.join("\n"));
  const [topK, setTopK] = useState(String(initial.topK));
  const [keepHistory, setKeepHistory] = useState(String(initial.keepHistory));
  const [status, setStatus] = useState<string | null>(null);

  function onSave() {
    const labels = parseLabels(labelsText);
    const next = {
      classLabels: labels.length ? labels : DEFAULT_SETTINGS.classLabels,
      topK: Math.max(1, Math.min(20, Number(topK) || DEFAULT_SETTINGS.topK)),
      keepHistory: Math.max(0, Math.min(500, Number(keepHistory) || DEFAULT_SETTINGS.keepHistory))
    };

    saveSettings(next);
    setStatus(`Saved. Loaded ${next.classLabels.length} labels.`);
    setTimeout(() => setStatus(null), 2500);
  }

  function onReset() {
    setLabelsText(DEFAULT_SETTINGS.classLabels.join("\n"));
    setTopK(String(DEFAULT_SETTINGS.topK));
    setKeepHistory(String(DEFAULT_SETTINGS.keepHistory));
    setStatus("Reset to defaults (not saved yet).");
    setTimeout(() => setStatus(null), 2500);
  }

  return (
    <div className="min-h-full">
      <Topbar
        title="Settings"
        subtitle="Configure UI parameters. Paste your fish species labels here (one per line)."
      />

      <div className="mx-auto max-w-6xl p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
            <h2 className="text-sm font-semibold text-slate-50">Class labels</h2>
            <p className="mt-1 text-xs text-slate-400">
              One label per line. For your dataset, paste all 86 species names.
            </p>

            <textarea
              value={labelsText}
              onChange={(e) => setLabelsText(e.target.value)}
              rows={16}
              className="mt-3 w-full rounded-2xl border border-slate-800/70 bg-slate-950/30 p-3 text-xs text-slate-100 placeholder:text-slate-600 focus:border-slate-600"
              placeholder="e.g. Lemuru\nBandeng\nKerapu\n..."
            />

            <div className="mt-3 text-xs text-slate-400">
              Parsed labels: <span className="font-semibold text-slate-200">{parseLabels(labelsText).length}</span>
            </div>
          </div>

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
                This project intentionally contains <span className="font-semibold">no model API</span>. When you’re ready,
                replace the call to <span className="font-mono text-xs">mockPredict()</span> inside
                <span className="font-mono text-xs"> src/pages/Predict.tsx</span> with your backend request.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}