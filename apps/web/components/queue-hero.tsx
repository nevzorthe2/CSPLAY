"use client";

import { useState } from "react";
import { QueueMode } from "@csplay/shared";
import { useQueue } from "@/hooks/use-queue";

const MODES: { value: QueueMode; label: string }[] = [
  { value: QueueMode.FIVE_V_FIVE, label: "5v5" },
  { value: QueueMode.TWO_V_TWO, label: "2v2" },
  { value: QueueMode.ONE_V_ONE, label: "1v1" },
];

export function QueueHero() {
  const [mode, setMode] = useState<QueueMode>(QueueMode.FIVE_V_FIVE);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const { join, leave } = useQueue();

  const searching = join.isPending || ticketId !== null;

  async function handleClick() {
    if (ticketId) {
      await leave.mutateAsync(ticketId);
      setTicketId(null);
      return;
    }
    const ticket = await join.mutateAsync({ mode, region: "EU" });
    setTicketId(ticket.id);
  }

  return (
    <div className="panel-raised flex flex-col items-center gap-6 py-16 text-center">
      <div className="flex gap-2">
        {MODES.map((m) => (
          <button
            key={m.value}
            onClick={() => setMode(m.value)}
            disabled={searching}
            className={`rounded-panel px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === m.value ? "bg-accent text-background" : "bg-panel text-foreground/60 hover:text-foreground"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <button onClick={handleClick} className={searching ? "btn-secondary min-w-64" : "btn-primary min-w-64"}>
        {searching ? "A procurar partida... (cancelar)" : "Jogar"}
      </button>

      {join.isError && <p className="text-sm text-danger">Não foi possível entrar na fila. Tenta novamente.</p>}
    </div>
  );
}
