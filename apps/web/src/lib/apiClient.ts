export type TopKItem = { label: string; score: number };
export type PredictResponse = { top1: TopKItem; topK: TopKItem[] };

export type HistoryItem = {
  id: number;
  created_at: string | null;
  image_name: string;
  top1_label: string;
  top1_score: number;
  topK: TopKItem[];
};

export async function apiHealth() {
  const r = await fetch("/api/health");
  if (!r.ok) throw new Error(`Health failed: ${r.status}`);
  return r.json();
}

export async function apiPredict(file: File, topk = 5): Promise<PredictResponse> {
  const fd = new FormData();
  fd.append("file", file);

  const r = await fetch(`/api/predict?topk=${topk}`, {
    method: "POST",
    body: fd
  });

  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`Predict failed: ${r.status} ${txt}`);
  }
  return r.json();
}

export async function apiHistory(limit = 50): Promise<HistoryItem[]> {
  const r = await fetch(`/api/predictions?limit=${limit}`);
  if (!r.ok) throw new Error(`History failed: ${r.status}`);
  return r.json();
}

export async function apiLabels(): Promise<{ count: number; labels: string[] }> {
  const r = await fetch("/api/labels");
  if (!r.ok) throw new Error(`Labels failed: ${r.status}`);
  return r.json();
}
