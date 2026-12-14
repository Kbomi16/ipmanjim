"use client";

import { useCallback, useEffect, useRef } from "react";
import { MAX_REP_BATCH, REP_FLUSH_MS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";

export function useRepBatcher(onFlushed?: (total: number) => void) {
  const pending = useRef(0);
  const timer = useRef<number | null>(null);

  const flush = useCallback(async () => {
    const n = Math.min(pending.current, MAX_REP_BATCH);
    pending.current = 0;
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    if (n <= 0) return;

    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("increment_counter", {
        p_kind: "squat",
        p_n: n,
      });
      if (!error && typeof data === "number") {
        onFlushed?.(data);
      }
    } catch {
      // swallow — next flush can retry new presses
    }
  }, [onFlushed]);

  const addRep = useCallback(() => {
    pending.current = Math.min(pending.current + 1, MAX_REP_BATCH);
    if (timer.current === null) {
      timer.current = window.setTimeout(() => {
        void flush();
      }, REP_FLUSH_MS);
    }
  }, [flush]);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      if (pending.current > 0) void flush();
    };
  }, [flush]);

  return { addRep, flush };
}
