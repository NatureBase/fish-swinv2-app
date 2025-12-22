import { Search, UploadCloud } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
  onQuickUploadClick?: () => void;
};

export default function Topbar({ title, subtitle, onQuickUploadClick }: Props) {
  return (
    <header className="flex flex-col gap-3 border-b border-slate-800/80 bg-slate-950/40 px-5 py-4 backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-50">{title}</h1>
          {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-900/30 px-3 py-2 text-slate-300 md:flex">
            <Search className="h-4 w-4" />
            <span className="text-xs text-slate-500">UI only</span>
          </div>

          {onQuickUploadClick && (
            <button
              onClick={onQuickUploadClick}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-white"
            >
              <UploadCloud className="h-4 w-4" />
              Upload
            </button>
          )}
        </div>
      </div>
    </header>
  );
}