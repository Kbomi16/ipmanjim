"use client";

import { Canvas } from "@react-three/fiber";
import { GymScene } from "@/components/gym/GymScene";
import type { LocalSession } from "@/lib/session";
import type { Pose, PresenceState, PresenceStatus, ReactionEvent } from "@/types/gym";

interface GymCanvasProps {
  session: LocalSession;
  slotId: string;
  pose: Pose;
  status: PresenceStatus;
  peers: PresenceState[];
  reactions: ReactionEvent[];
  onSelectSlot: (slotId: string) => void;
  isMobile: boolean;
}

export function GymCanvas(props: GymCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [10, 9, 10], fov: 42, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <GymScene {...props} />
    </Canvas>
  );
}
