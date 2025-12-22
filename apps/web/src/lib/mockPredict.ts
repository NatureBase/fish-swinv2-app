import type { PredictionResult, PredictionRow } from "./types";


function mulberry32(seed: number) {
    return function () {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}


function hashStringToSeed(s: string) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}


function normalize(scores: number[]) {
    const sum = scores.reduce((a, b) => a + b, 0);
    return sum > 0 ? scores.map((x) => x / sum) : scores.map(() => 0);
}


/**
* Mock predictor (NO MODEL):
* Produces deterministic pseudo-probabilities based on file metadata.
*/
export function mockPredict(params: {
    imageName: string;
    imageSize: number;
    labels: string[];
    topK: number;
}): PredictionResult {
    const { imageName, imageSize, labels, topK } = params;
    const seed = hashStringToSeed(`${imageName}::${imageSize}::${labels.length}`);
    const rnd = mulberry32(seed);


    const raw = labels.map(() => {
        // random-ish + slight bias so distribution is peaky
        const u = rnd();
        return Math.pow(u, 2.2) + 1e-6;
    });


    const probs = normalize(raw);
    const rows: PredictionRow[] = labels.map((label, i) => ({ label, score: probs[i] }));
    rows.sort((a, b) => b.score - a.score);


    const k = Math.max(1, Math.min(topK, rows.length));
    const topKRows = rows.slice(0, k);


    return {
        top1: topKRows[0],
        topK: topKRows
    };
}