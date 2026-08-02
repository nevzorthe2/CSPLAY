"use client";

import { useEffect, useState } from "react";

export function LobbyCountdown({ endsAt }: { endsAt: string }) {
  const [remainingMs, setRemainingMs] = useState(0);

  useEffect(() => {
    const target = new Date(endsAt).getTime();
    const tick = () => setRemainingMs(Math.max(0, target - Date.now()));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  const minutes = Math.floor(remainingMs / 60000);
  const seconds = Math.floor((remainingMs % 60000) / 1000);

  return (
    <span className={`text-3xl font-bold tabular-nums ${remainingMs < 30000 ? "text-danger" : "text-foreground"}`}>
      {minutes}:{seconds.toString().padStart(2, "0")}
    </span>
  );
}
