"use client";

import { useEffect, useState } from "react";
import { COUNTER_POLL_MS } from "@/lib/constants";

interface OnlineStats {
  squatTotal: number;
  online: number;
  loading: boolean;
}

export function useOnlineStats(): OnlineStats {
  const [squatTotal, setSquatTotal] = useState(0);
  const [online, setOnline] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/counters", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          squatTotal?: number;
          online?: number;
        };
        if (cancelled) return;
        setSquatTotal(Number(data.squatTotal ?? 0));
        setOnline(Number(data.online ?? 0));
      } catch {
        // ignore transient network errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void poll();
    const id = window.setInterval(() => void poll(), COUNTER_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return { squatTotal, online, loading };
}
