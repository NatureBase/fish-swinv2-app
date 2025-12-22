import { NavLink } from "react-router-dom";
import { Fish, Sparkles, History, Settings, Info } from "lucide-react";

function NavItem({
  to,
  label,
  icon: Icon
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition",
          isActive
            ? "bg-slate-800/80 text-white shadow"
            : "text-slate-300 hover:bg-slate-900/50 hover:text-white"
        ].join(" ")
      }
    >
      <Icon className="h-5 w-5 shrink-0" />
      <span className="truncate">{label}</span>
    </NavLink>
  );
}

export default function Sidebar() {
  return (
    <aside className="sticky top-0 h-screen w-[260px] border-r border-slate-800/80 bg-slate-950/60 backdrop-blur">
      <div className="flex h-full flex-col p-3">
        <div className="mb-3 flex items-center gap-2 rounded-xl bg-slate-900/40 px-3 py-2">
          <Fish className="h-5 w-5" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-5">SwinV2 UI</span>
            <span className="text-[11px] text-slate-400">Fish Species</span>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          <NavItem to="/" label="Predict" icon={Sparkles} />
          <NavItem to="/history" label="History" icon={History} />
          <NavItem to="/settings" label="Settings" icon={Settings} />
          <NavItem to="/about" label="About" icon={Info} />
        </nav>

        <div className="mt-auto rounded-xl border border-slate-800/60 bg-slate-900/20 p-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-200">No API mode</p>
            <p className="text-xs text-slate-400">
              This UI uses a mock predictor only. Plug your SwinV2 API later.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
