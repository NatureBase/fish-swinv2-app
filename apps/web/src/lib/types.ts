export type PredictionRow = {
label: string;
score: number; // 0..1
};


export type PredictionResult = {
top1: PredictionRow;
topK: PredictionRow[]; // sorted desc
};


export type HistoryItem = {
id: string;
createdAt: number; // epoch ms
imageName: string;
imageDataUrl?: string; // optional thumbnail
top1Label: string;
top1Score: number;
topK: PredictionRow[];
};


export type AppSettings = {
classLabels: string[];
topK: number;
keepHistory: number;
};