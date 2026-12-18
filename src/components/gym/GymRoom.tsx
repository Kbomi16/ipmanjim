"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GymHud } from "@/components/gym/GymHud";
import { useGymChannel } from "@/hooks/useGymChannel";
import { useOnlineStats } from "@/hooks/useOnlineStats";
import { useRepBatcher } from "@/hooks/useRepBatcher";
import { SLOT_MAP } from "@/lib/constants";
import { ensureSession, type LocalSession } from "@/lib/session";
import { createClient } from "@/lib/supabase/client";
import type { Pose, PresenceStatus } from "@/types/gym";

const GymCanvas = dynamic(
  () => import("@/components/gym/GymCanvas").then((m) => m.GymCanvas),
  {
    ssr: false,
    loading: () => <div className="gym-loading">헬스장 문 여는 중…</div>,
  },
);

interface GymRoomProps {
  roomId: number;
}

export function GymRoom({ roomId }: GymRoomProps) {
  const router = useRouter();
  const [session, setSession] = useState<LocalSession | null>(null);
  const [slotId, setSlotId] = useState("spawn");
  const [status, setStatus] = useState<PresenceStatus>("idle");
  const [pose, setPose] = useState<Pose>("stand");
  const [isMobile, setIsMobile] = useState(false);
  const { squatTotal, online } = useOnlineStats();
  const [localSquat, setLocalSquat] = useState<number | null>(null);
  const displaySquat = localSquat ?? squatTotal;
  const { addRep } = useRepBatcher((total) => setLocalSquat(total));

  useEffect(() => {
    setLocalSquat(null);
  }, [squatTotal]);

  useEffect(() => {
    setSession(ensureSession());
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => setIsMobile(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const channelSession = session ?? {
    sessionId: "pending",
    nickname: "…",
    color: "#AED581",
  };

  const { peers, reactions, restingCount, sendReaction, broadcastRep, active } =
    useGymChannel({
      roomId,
      session: channelSession,
      slotId,
      status,
      pose,
    });

  const peerCount = useMemo(() => {
    if (!session) return online || 1;
    const ids = new Set(peers.map((p) => p.sessionId));
    ids.add(session.sessionId);
    return ids.size;
  }, [peers, session, online]);

  const onSelectSlot = useCallback((nextSlot: string) => {
    const slot = SLOT_MAP[nextSlot];
    if (!slot) return;
    setSlotId(nextSlot);
    setPose(slot.pose);
    setStatus(slot.status);
  }, []);

  const onRest = useCallback(async () => {
    const mat =
      Object.values(SLOT_MAP).find((s) => s.kind === "mat" && s.id === "mat-2") ??
      Object.values(SLOT_MAP).find((s) => s.kind === "mat");
    if (mat) {
      setSlotId(mat.id);
      setPose("lie");
      setStatus("resting");
    }
    try {
      const supabase = createClient();
      await supabase.rpc("record_rest");
    } catch {
      // ignore
    }
  }, []);

  const onRep = useCallback(() => {
    const squat =
      Object.values(SLOT_MAP).find((s) => s.kind === "squat") ?? SLOT_MAP["squat-1"];
    if (squat) {
      setSlotId(squat.id);
      setPose("squat");
      setStatus("exercising");
    }
    addRep();
    broadcastRep(1);
  }, [addRep, broadcastRep]);

  if (!session) {
    return <div className="gym-loading">세션 준비 중…</div>;
  }

  return (
    <div className="gym-shell">
      <div className="gym-canvas-wrap">
        <GymCanvas
          session={session}
          slotId={slotId}
          pose={pose}
          status={status}
          peers={peers}
          reactions={reactions}
          onSelectSlot={onSelectSlot}
          isMobile={isMobile}
        />
      </div>
      <GymHud
        roomId={roomId}
        nickname={session.nickname}
        peerCount={peerCount}
        restingCount={restingCount}
        squatTotal={displaySquat}
        channelActive={active}
        onReaction={sendReaction}
        onRest={() => void onRest()}
        onRep={onRep}
        onLeave={() => router.push("/")}
      />
    </div>
  );
}
