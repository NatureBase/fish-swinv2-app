import Topbar from "../components/Topbar";

export default function AboutPage() {
  return (
    <div className="min-h-full">
      <Topbar
        title="About"
        subtitle="A system app that allows users to classify fish species."
      />

      <div className="mx-auto max-w-4xl p-5">
        <div className="rounded-2xl border border-slate-800/70 bg-slate-900/20 p-6">
          <h2 className="text-base font-semibold text-slate-50">What this app is</h2>
          <p className="mt-2 text-sm text-slate-300">
            This app provides a demo for fish classification for thesis purposes. Developed by Fauzan Adzhima Alamsyah.
          </p>
        </div>
      </div>
    </div>
  );
}