'use client';

import { useMemo } from 'react';
import { useGameStore } from '../stores/useGameStore';

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.floor((seconds % 1) * 1000);
  return `${mins}:${secs.toString().padStart(2, '0')}.${millis.toString().padStart(3, '0')}`;
}

export function HUD() {
  const { speed, lap, bestLap, lapTime, trackProgress } = useGameStore((state) => ({
    speed: state.speed,
    lap: state.lap,
    bestLap: state.bestLap,
    lapTime: state.lapTime,
    trackProgress: state.trackProgress,
  }));

  const formattedLapTime = useMemo(() => formatTime(lapTime), [lapTime]);
  const formattedBest = useMemo(() => (bestLap ? formatTime(bestLap) : '—'), [bestLap]);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-6 text-white">
      <div className="flex w-full items-start justify-between gap-4">
        <div className="rounded-2xl bg-black/55 px-6 py-4 shadow-2xl backdrop-blur-md">
          <div className="text-xs uppercase tracking-[0.35em] text-slate-300">Speed</div>
          <div className="text-[3.5rem] font-bold leading-none drop-shadow-lg">
            {Math.round(speed).toString().padStart(3, '0')}
            <span className="ml-2 text-base font-medium tracking-widest text-slate-200">km/h</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-black/45 px-4 py-3 backdrop-blur">
            <div className="text-[0.55rem] uppercase tracking-[0.25em] text-slate-300">Lap</div>
            <div className="text-2xl font-semibold">0{lap}</div>
          </div>
          <div className="rounded-xl bg-black/45 px-4 py-3 backdrop-blur">
            <div className="text-[0.55rem] uppercase tracking-[0.25em] text-slate-300">Best</div>
            <div className="text-xl font-semibold">{formattedBest}</div>
          </div>
          <div className="col-span-2 rounded-xl bg-black/55 px-4 py-3 backdrop-blur">
            <div className="text-[0.55rem] uppercase tracking-[0.25em] text-slate-300">Current Lap</div>
            <div className="text-xl font-semibold">{formattedLapTime}</div>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col items-center gap-3">
        <div className="text-xs uppercase tracking-[0.4em] text-slate-300">Hudson Loop Progress</div>
        <div className="h-3 w-3/5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3494e6] via-[#ec6ead] to-[#f6d365]"
            style={{ width: `${Math.min(100, Math.max(0, trackProgress * 100))}%` }}
          />
        </div>
        <div className="text-sm text-slate-200 drop-shadow">
          {Math.round(trackProgress * 100)}% of lap complete
        </div>
      </div>
    </div>
  );
}
