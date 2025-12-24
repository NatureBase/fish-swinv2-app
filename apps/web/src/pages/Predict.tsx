import { useEffect, useMemo, useRef, useState } from "react";
import { Image as ImageIcon, Trash2, Wand2 } from "lucide-react";
import Topbar from "../components/Topbar";
import StatCard from "../components/StatCard";
import { loadSettings } from "../lib/storage";
import { apiPredict } from "../lib/apiClient";
import type { PredictionResult } from "../lib/types";

function formatPct(x: number) {
  return `${(x * 100).toFixed(2)}%`;
}

export default function Predict() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [settingsVersion, setSettingsVersion] = useState(0);
  const settings = useMemo(() => loadSettings(), [settingsVersion]);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Replaces localStorage history block with "latest server prediction"
  const [lastSaved, setLastSaved] = useState<{
    createdAt: number;
    imageName: string;
    top1Label: string;
    top1Score: number;
  } | null>(null);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key?.includes("fish_swinv2_ui_settings")) setSettingsVersion((v) => v + 1);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function resetAll() {
    setErr(null);
    setLoading(false);
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setLastSaved(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleFile(f: File) {
    setErr(null);
    setLoading(true);

    setFile(f);
    setResult(null);
    setLastSaved(null);

    // preview (data URL)
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(f);
    });
    setPreviewUrl(dataUrl);

    try {
      // ✅ backend predict
      const pred = await apiPredict(f, settings.topK);

      // pred already matches PredictionResult: { top1, topK }
      const mapped: PredictionResult = {
        top1: pred.top1,
        topK: pred.topK
      };

      setResult(mapped);

      // server saves to SQLite during /predict; this is just UI display
      setLastSaved({
        createdAt: Date.now(),
        imageName: f.name,
        top1Label: mapped.top1.label,
        top1Score: mapped.top1.score
      });
    } catch (e: any) {
      setErr(e?.message ?? "Prediction failed");
    } finally {
      setLoading(false);
    }
  }

  function onPickClick() {
    fileInputRef.current?.click();
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) void handleFile(f);
  }

  const topLabel = result?.top1.label ?? "—";
  const topScore = result ? formatPct(result.top1.score) : "—";

  return (
    <div className="min-h-full">
      <Topbar
        title="Predict"
        subtitle="Upload an image and get predictions."
        onQuickUploadClick={onPickClick}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
        }}
      />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 p-5 lg:grid-cols-2">
        <div className="space-y-5">
          <div
            className="group relative rounded-2xl border border-dashed border-slate-700/70 bg-slate-900/20 p-5 transition hover:bg-slate-900/30"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
          >
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <div className="rounded-2xl border border-slate-800/70 bg-slate-900/40 p-3">
                <ImageIcon className="h-6 w-6 text-slate-200" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-50">Drag & drop an image</p>
                <p className="mt-1 text-xs text-slate-400">
                  or click upload to select from your device
                </p>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={onPickClick}
                  disabled={loading}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-white disabled:opacity-50"
                >
                  {loading ? "Predicting..." : "Upload image"}
                </button>
                <button
                  onClick={resetAll}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/30 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-900/60 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Reset
                </button>
              </div>

              <p className="mt-1 text-[11px] text-slate-500">
                Tip: Ensure backend labels.txt order matches training class index (86).
              </p>

              {err && (
                <div className="mt-2 w-full rounded-xl border border-red-900/40 bg-red-950/30 p-3 text-left text-xs text-red-200">
                  {err}
                </div>
              )}
            </div>

            {previewUrl && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-800/70">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-[320px] w-full object-contain bg-black/20"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              label="Top-1 prediction"
              value={topLabel}
              hint={result ? `Confidence: ${topScore}` : "Upload an image to see a prediction"}
              icon={<Wand2 className="h-5 w-5" />}
            />
            <StatCard
              label="Classes loaded"
              value={String(settings.classLabels.length)}
              hint={`Top-K shown: ${settings.topK}`}
              icon={<span className="text-xs font-semibold">K</span>}
            />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-50">Top-K scores</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Live scores from predicted image.
                </p>
              </div>
              {file && (
                <div className="text-right">
                  <p className="text-xs text-slate-400">Image</p>
                  <p className="text-xs font-semibold text-slate-200">{file.name}</p>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {!result ? (
                <div className="rounded-xl border border-slate-800/70 bg-slate-950/30 p-4 text-sm text-slate-400">
                  No prediction yet.
                </div>
              ) : (
                result.topK.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm text-slate-200">{row.label}</p>
                      <p className="text-xs font-semibold text-slate-200">{formatPct(row.score)}</p>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/70">
                      <div
                        className="h-full rounded-full bg-slate-100"
                        style={{ width: `${Math.max(0, Math.min(100, row.score * 100))}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-5">
            <h2 className="text-sm font-semibold text-slate-50">Latest prediction saved</h2>
            <p className="mt-1 text-xs text-slate-400">
              Use History page to review.
            </p>

            <div className="mt-4 rounded-xl border border-slate-800/70 bg-slate-950/20 p-4">
              {lastSaved ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {new Date(lastSaved.createdAt).toLocaleString()}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-100">
                      {lastSaved.top1Label}
                    </p>
                    <p className="text-xs text-slate-400">
                      Confidence: {formatPct(lastSaved.top1Score)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">File</p>
                    <p className="max-w-[240px] truncate text-xs font-semibold text-slate-200">
                      {lastSaved.imageName}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  {loading ? "Predicting..." : "Nothing saved yet."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
