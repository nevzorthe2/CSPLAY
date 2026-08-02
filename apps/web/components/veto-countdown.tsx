"use client";

import { useEffect, useState } from "react";
import { VETO_TURN_SECONDS } from "@csplay/shared";

export function VetoCountdown({ deadline }: { deadline: string | null }) {
  const [remainingMs, setRemainingMs] = useState(0);

  useEffect(() => {
    if (!deadline) return;
    const target = new Date(deadline).getTime();
    const tick = () => setRemainingMs(Math.max(0, target - Date.now()));
    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [deadline]);

  if (!deadline) return null;

  const totalMs = VETO_TURN_SECONDS * 1000;
  const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const seconds = Math.ceil(remainingMs / 1000);

  return (
    <div className="w-full max-w-sm">
      <div className="mb-1 flex justify-between text-xs text-foreground/50">
        <span>Tempo do turno</span>
        <span className={seconds <= 5 ? "font-semibold text-danger" : ""}>{seconds}s</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-panel">
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${seconds <= 5 ? "bg-danger" : "bg-accent"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
