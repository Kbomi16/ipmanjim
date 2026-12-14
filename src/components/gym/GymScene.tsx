"use client";

import { useMemo } from "react";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Equipment } from "@/components/gym/Equipment";
import { Character } from "@/components/gym/Character";
import { SLOT_MAP } from "@/lib/constants";
import type { LocalSession } from "@/lib/session";
import type { Pose, PresenceState, PresenceStatus, ReactionEvent } from "@/types/gym";

interface GymSceneProps {
  session: LocalSession;
  slotId: string;
  pose: Pose;
  status: PresenceStatus;
  peers: PresenceState[];
  reactions: ReactionEvent[];
  onSelectSlot: (slotId: string) => void;
  isMobile: boolean;
}

export function GymScene({
  session,
  slotId,
  pose,
  status,
  peers,
  reactions,
  onSelectSlot,
  isMobile,
}: GymSceneProps) {
  const reactionMap = useMemo(() => {
    const map = new Map<string, ReactionEvent>();
    for (const r of reactions) map.set(r.sessionId, r);
    return map;
  }, [reactions]);

  const others = peers.filter((p) => p.sessionId !== session.sessionId);
  const selfSlot = SLOT_MAP[slotId] ?? SLOT_MAP.spawn!;

  return (
    <>
      <color attach="background" args={["#E3F2FD"]} />
      <ambientLight intensity={0.75} />
      <directionalLight
        castShadow
        position={[6, 10, 4]}
        intensity={1.1}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <hemisphereLight args={["#FFF8E1", "#A5D6A7", 0.45]} />

      <Equipment onSelectSlot={onSelectSlot} />

      <Character
        color={session.color}
        nickname={session.nickname}
        pose={pose}
        position={selfSlot.position}
        rotationY={selfSlot.rotationY}
        isSelf
        reaction={reactionMap.get(session.sessionId)?.emoji ?? null}
        statusLabel={status}
      />

      {others.map((peer) => {
        const slot = SLOT_MAP[peer.slotId] ?? SLOT_MAP.spawn!;
        return (
          <Character
            key={peer.sessionId}
            color={peer.color}
            nickname={peer.nickname}
            pose={peer.pose}
            position={slot.position}
            rotationY={slot.rotationY}
            simplified
            reaction={reactionMap.get(peer.sessionId)?.emoji ?? null}
            statusLabel={peer.status}
          />
        );
      })}

      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={18} blur={2.5} />

      <OrbitControls
        makeDefault
        enablePan={false}
        enableRotate={!isMobile}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.4}
        minDistance={8}
        maxDistance={18}
        target={[0, 0.5, 0]}
      />
    </>
  );
}
