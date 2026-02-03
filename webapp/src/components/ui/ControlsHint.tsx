'use client';

export function ControlsHint() {
  return (
    <div className="pointer-events-none absolute bottom-6 left-6 flex flex-col gap-2 text-sm text-slate-200">
      <div className="rounded-lg bg-black/50 px-4 py-2 backdrop-blur">
        <div className="text-[0.55rem] uppercase tracking-[0.35em] text-slate-300">Controls</div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium">
          <span>W / ↑ throttle</span>
          <span>S / ↓ reverse</span>
          <span>A / ← steer left</span>
          <span>D / → steer right</span>
          <span>Space brake</span>
          <span>Shift boost</span>
          <span>Q/E look back</span>
        </div>
      </div>
    </div>
  );
}
