export interface BOQBenchmarkRates {
  cementPerBag: number; // e.g. 385
  steelPerKg: number; // e.g. 72
  sandPerCft: number; // e.g. 46
  aggregatePerCft: number; // e.g. 42
  bricksPerPiece: number; // e.g. 8.0
  tilesPerSqFt: number; // e.g. 58
  paintPerLitre: number; // e.g. 290
  puttyPerKg: number; // e.g. 24
  masonPerDay: number; // e.g. 900
  helperPerDay: number; // e.g. 600
  updatedAt: string;
  updatedBy?: string;
}

export const DEFAULT_BOQ_BENCHMARK_RATES: BOQBenchmarkRates = {
  cementPerBag: 385,
  steelPerKg: 72,
  sandPerCft: 46,
  aggregatePerCft: 42,
  bricksPerPiece: 8.0,
  tilesPerSqFt: 58,
  paintPerLitre: 290,
  puttyPerKg: 24,
  masonPerDay: 900,
  helperPerDay: 600,
  updatedAt: new Date().toISOString()
};

