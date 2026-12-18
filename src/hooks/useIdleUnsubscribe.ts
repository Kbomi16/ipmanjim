"use client";

import { useEffect, useState } from "react";
import { IDLE_UNSUBSCRIBE_MS } from "@/lib/constants";

/** Returns true when the tab should stay subscribed to realtime. */
export function useChannelActive(): boolean {
  const [active, setActive] = useState(true);

  useEffect(() => {
    let timer: number | null = null;

    const goIdle = () => setActive(false);
    const goActive = () => {
      setActive(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
    };

    const onVisibility = () => {
      if (document.hidden) {
        timer = window.setTimeout(goIdle, IDLE_UNSUBSCRIBE_MS);
      } else {
        goActive();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, []);

  return active;
}
