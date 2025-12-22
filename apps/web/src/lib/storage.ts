import type { AppSettings, HistoryItem } from "./types";

const SETTINGS_KEY = "fish_swinv2_ui_settings_v1";
const HISTORY_KEY = "fish_swinv2_ui_history_v1";


const DEFAULT_LABELS = [
"Unknown",
"Tilapia",
"Catfish",
"Milkfish",
"Grouper",
"Mackerel",
"Tuna",
"Snapper",
"Carp",
"Sardine"
];

export const DEFAULT_SETTINGS: AppSettings = {
    classLabels: DEFAULT_LABELS,
    topK: 5,
    keepHistory: 25
};


export function loadSettings(): AppSettings {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        const parsed = JSON.parse(raw) as Partial<AppSettings>;


        const classLabels = Array.isArray(parsed.classLabels) && parsed.classLabels.length > 0
            ? parsed.classLabels.map(String)
            : DEFAULT_SETTINGS.classLabels;


        const topK = typeof parsed.topK === "number" && parsed.topK >= 1 && parsed.topK <= 20
            ? Math.floor(parsed.topK)
            : DEFAULT_SETTINGS.topK;


        const keepHistory = typeof parsed.keepHistory === "number" && parsed.keepHistory >= 0 && parsed.keepHistory <= 500
            ? Math.floor(parsed.keepHistory)
            : DEFAULT_SETTINGS.keepHistory;


        return { classLabels, topK, keepHistory };
    } catch {
        return DEFAULT_SETTINGS;
    }
}


export function saveSettings(settings: AppSettings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}


export function loadHistory(): HistoryItem[] {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as HistoryItem[];
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch {
        return [];
    }
}


export function saveHistory(items: HistoryItem[]) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
}


export function pushHistory(item: HistoryItem, keep: number) {
    const existing = loadHistory();
    const next = [item, ...existing].slice(0, Math.max(0, keep));
    saveHistory(next);
    return next;
}


export function clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
}