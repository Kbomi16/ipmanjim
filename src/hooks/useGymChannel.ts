"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  HEARTBEAT_MS,
  REACTION_COOLDOWN_MS,
  channelName,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { LocalSession } from "@/lib/session";
import type {
  Pose,
  PresenceState,
  PresenceStatus,
  ReactionEmoji,
  ReactionEvent,
  RepEvent,
} from "@/types/gym";
import { useChannelActive } from "@/hooks/useIdleUnsubscribe";

interface UseGymChannelArgs {
  roomId: number;
  session: LocalSession;
  slotId: string;
  status: PresenceStatus;
  pose: Pose;
}

export function useGymChannel({
  roomId,
  session,
  slotId,
  status,
  pose,
}: UseGymChannelArgs) {
  const active = useChannelActive();
  const [peers, setPeers] = useState<PresenceState[]>([]);
  const [reactions, setReactions] = useState<ReactionEvent[]>([]);
  const [restingCount, setRestingCount] = useState(0);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const lastReactionAt = useRef(0);
  const trackKey = useRef("");

  const selfState = useMemo<PresenceState>(
    () => ({
      sessionId: session.sessionId,
      nickname: session.nickname,
      color: session.color,
      slotId,
      status,
      pose,
      updatedAt: Date.now(),
    }),
    [session, slotId, status, pose],
  );

  const syncPeers = useCallback((channel: RealtimeChannel) => {
    const state = channel.presenceState<PresenceState>();
    const list: PresenceState[] = [];
    for (const key of Object.keys(state)) {
      const rows = state[key];
      if (!rows?.length) continue;
      const latest = rows[rows.length - 1]!;
      list.push(latest);
    }
    setPeers(list);
    setRestingCount(list.filter((p) => p.status === "resting").length);
  }, []);

  useEffect(() => {
    if (!active) {
      if (channelRef.current) {
        const supabase = createClient();
        void supabase.removeChannel(channelRef.current);
        channelRef.current = null;
        trackKey.current = "";
      }
      return;
    }

    const supabase = createClient();
    const channel = supabase.channel(channelName(roomId), {
      config: { presence: { key: session.sessionId } },
    });
    channelRef.current = channel;

    channel
      .on("presence", { event: "sync" }, () => syncPeers(channel))
      .on("broadcast", { event: "reaction" }, ({ payload }) => {
        const event = payload as ReactionEvent;
        setReactions((prev) => [...prev.filter((r) => r.sessionId !== event.sessionId), event]);
        window.setTimeout(() => {
          setReactions((prev) => prev.filter((r) => r.at !== event.at));
        }, 2200);
      })
      .on("broadcast", { event: "rep" }, (_payload) => {
        // Visual-only: peers can hear the vibe; totals come from polling.
        void _payload;
      })
      .subscribe(async (subStatus) => {
        if (subStatus === "SUBSCRIBED") {
          trackKey.current = "";
          await channel.track(selfState);
          trackKey.current = JSON.stringify({
            slotId: selfState.slotId,
            status: selfState.status,
            pose: selfState.pose,
            nickname: selfState.nickname,
            color: selfState.color,
          });
        }
      });

    return () => {
      void supabase.removeChannel(channel);
      if (channelRef.current === channel) channelRef.current = null;
    };
    // Re-join only when room/session/active changes — presence updates via track effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, roomId, session.sessionId, syncPeers]);

  // Track presence only when identity/slot/status changes (not every frame).
  useEffect(() => {
    const channel = channelRef.current;
    if (!channel || !active) return;

    const key = JSON.stringify({
      slotId: selfState.slotId,
      status: selfState.status,
      pose: selfState.pose,
      nickname: selfState.nickname,
      color: selfState.color,
    });
    if (key === trackKey.current) return;
    trackKey.current = key;
    void channel.track({ ...selfState, updatedAt: Date.now() });
  }, [selfState, active]);

  // Heartbeat for room occupancy
  useEffect(() => {
    if (!active) return;

    const beat = () => {
      void fetch("/api/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.sessionId, roomId }),
      });
    };

    beat();
    const id = window.setInterval(beat, HEARTBEAT_MS);
    return () => window.clearInterval(id);
  }, [active, roomId, session.sessionId]);

  const sendReaction = useCallback(
    (emoji: ReactionEmoji) => {
      const now = Date.now();
      if (now - lastReactionAt.current < REACTION_COOLDOWN_MS) return false;
      lastReactionAt.current = now;

      const channel = channelRef.current;
      const event: ReactionEvent = {
        sessionId: session.sessionId,
        emoji,
        at: now,
      };

      // Optimistic local show
      setReactions((prev) => [...prev.filter((r) => r.sessionId !== event.sessionId), event]);
      window.setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.at !== event.at));
      }, 2200);

      if (channel) {
        void channel.send({
          type: "broadcast",
          event: "reaction",
          payload: event,
        });
      }
      return true;
    },
    [session.sessionId],
  );

  const broadcastRep = useCallback(
    (n = 1) => {
      const channel = channelRef.current;
      if (!channel) return;
      const event: RepEvent = {
        sessionId: session.sessionId,
        n,
        at: Date.now(),
      };
      void channel.send({ type: "broadcast", event: "rep", payload: event });
    },
    [session.sessionId],
  );

  return {
    active,
    peers,
    reactions,
    restingCount,
    sendReaction,
    broadcastRep,
  };
}
