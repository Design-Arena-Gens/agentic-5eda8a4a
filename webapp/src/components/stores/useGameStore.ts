'use client';

import { create } from 'zustand';

type GameState = {
  speed: number;
  lap: number;
  bestLap: number | null;
  lapTime: number;
  elapsed: number;
  trackProgress: number;
  lastProgress: number;
  updateSpeed: (speed: number) => void;
  updateProgress: (progress: number) => void;
  tick: (delta: number) => void;
  resetLapTime: () => void;
};

const MIN_VALID_LAP_TIME = 4; // seconds to avoid counting the initial spawn as a lap

export const useGameStore = create<GameState>((set, get) => ({
  speed: 0,
  lap: 1,
  bestLap: null,
  lapTime: 0,
  elapsed: 0,
  trackProgress: 0,
  lastProgress: 0,
  updateSpeed: (speed) => set({ speed }),
  updateProgress: (progress) => {
    const state = get();
    const { lap, bestLap, lapTime, lastProgress } = state;
    let nextLap = lap;
    let nextBest = bestLap;
    let nextLapTime = lapTime;
    const crossingStart = lastProgress > 0.8 && progress < 0.2;

    if (crossingStart && lapTime > MIN_VALID_LAP_TIME) {
      nextBest = bestLap === null ? lapTime : Math.min(bestLap, lapTime);
      nextLap += 1;
      nextLapTime = 0;
    }

    set({
      trackProgress: progress,
      lap: nextLap,
      bestLap: nextBest,
      lapTime: nextLapTime,
      lastProgress: progress,
    });
  },
  tick: (delta) =>
    set((state) => ({
      lapTime: state.lapTime + delta,
      elapsed: state.elapsed + delta,
    })),
  resetLapTime: () => set({ lapTime: 0 }),
}));
