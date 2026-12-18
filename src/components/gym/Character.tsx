"use client";

import { useEffect, useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import gsap from "gsap";
import type { Group, Mesh } from "three";
import type { Pose, ReactionEmoji } from "@/types/gym";

interface CharacterProps {
  color: string;
  nickname: string;
  pose: Pose;
  position: [number, number, number];
  rotationY: number;
  isSelf?: boolean;
  simplified?: boolean;
  reaction?: ReactionEmoji | null;
  statusLabel?: string;
}

export function Character({
  color,
  nickname,
  pose,
  position,
  rotationY,
  isSelf = false,
  simplified = false,
  reaction = null,
  statusLabel,
}: CharacterProps) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftLeg = useRef<Mesh>(null);
  const rightLeg = useRef<Mesh>(null);
  const walkTween = useRef<gsap.core.Timeline | null>(null);

  const target = useMemo(
    () => ({ x: position[0], z: position[2], ry: rotationY }),
    [position, rotationY],
  );

  // Move by slot id interpolation (clientside only)
  useEffect(() => {
    const group = root.current;
    if (!group) return;

    const dist = Math.hypot(group.position.x - target.x, group.position.z - target.z);
    const duration = Math.min(1.6, Math.max(0.35, dist * 0.28));

    walkTween.current?.kill();
    const tl = gsap.timeline();
    walkTween.current = tl;

    if (dist > 0.05 && pose !== "lie") {
      tl.to(
        group.position,
        {
          x: target.x,
          z: target.z,
          duration,
          ease: "power1.inOut",
        },
        0,
      );
      tl.to(group.rotation, { y: target.ry, duration: Math.min(0.5, duration), ease: "sine.out" }, 0);

      if (leftLeg.current && rightLeg.current && !simplified) {
        tl.to(
          leftLeg.current.rotation,
          { x: 0.55, yoyo: true, repeat: Math.ceil(duration / 0.25), duration: 0.25, ease: "sine.inOut" },
          0,
        );
        tl.to(
          rightLeg.current.rotation,
          { x: -0.55, yoyo: true, repeat: Math.ceil(duration / 0.25), duration: 0.25, ease: "sine.inOut" },
          0,
        );
      }
    } else {
      gsap.to(group.position, { x: target.x, z: target.z, duration: 0.2 });
      gsap.to(group.rotation, { y: target.ry, duration: 0.2 });
    }

    return () => {
      tl.kill();
    };
  }, [target, pose, simplified]);

  // Pose tweens
  useEffect(() => {
    const b = body.current;
    if (!b) return;

    const ctx = gsap.context(() => {
      gsap.killTweensOf(b.position);
      gsap.killTweensOf(b.rotation);
      if (leftLeg.current) gsap.killTweensOf(leftLeg.current.rotation);
      if (rightLeg.current) gsap.killTweensOf(rightLeg.current.rotation);

      if (pose === "sit") {
        gsap.to(b.position, { y: -0.25, duration: 0.35, ease: "power2.out" });
        gsap.to(b.rotation, { x: 0.15, duration: 0.35 });
        if (leftLeg.current) gsap.to(leftLeg.current.rotation, { x: -1.1, duration: 0.35 });
        if (rightLeg.current) gsap.to(rightLeg.current.rotation, { x: -1.1, duration: 0.35 });
      } else if (pose === "lie") {
        gsap.to(b.position, { y: -0.55, duration: 0.45, ease: "power2.out" });
        gsap.to(b.rotation, { x: -1.35, z: 0.15, duration: 0.45 });
      } else if (pose === "squat") {
        gsap.to(b.position, { y: -0.35, duration: 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
        gsap.to(b.rotation, { x: 0.25, duration: 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
        if (leftLeg.current) gsap.to(leftLeg.current.rotation, { x: -0.9, duration: 0.4, yoyo: true, repeat: -1 });
        if (rightLeg.current) gsap.to(rightLeg.current.rotation, { x: -0.9, duration: 0.4, yoyo: true, repeat: -1 });
      } else {
        gsap.to(b.position, { y: 0, duration: 0.3 });
        gsap.to(b.rotation, { x: 0, z: 0, duration: 0.3 });
        if (leftLeg.current) gsap.to(leftLeg.current.rotation, { x: 0, duration: 0.3 });
        if (rightLeg.current) gsap.to(rightLeg.current.rotation, { x: 0, duration: 0.3 });
      }
    });

    return () => ctx.revert();
  }, [pose]);

  const scale = simplified ? 0.9 : 1;

  return (
    <group ref={root} position={[position[0], 0, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      <group ref={body}>
        {/* legs */}
        {!simplified && (
          <>
            <mesh ref={leftLeg} position={[-0.18, 0.28, 0]} castShadow>
              <capsuleGeometry args={[0.1, 0.22, 4, 8]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <mesh ref={rightLeg} position={[0.18, 0.28, 0]} castShadow>
              <capsuleGeometry args={[0.1, 0.22, 4, 8]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </>
        )}

        {/* torso */}
        <mesh position={[0, simplified ? 0.55 : 0.75, 0]} castShadow>
          <sphereGeometry args={[simplified ? 0.42 : 0.38, 12, 12]} />
          <meshStandardMaterial color={color} roughness={0.55} />
        </mesh>

        {/* head */}
        <mesh position={[0, simplified ? 1.05 : 1.28, 0]} castShadow>
          <sphereGeometry args={[simplified ? 0.28 : 0.3, 12, 12]} />
          <meshStandardMaterial color="#FFE0C2" roughness={0.7} />
        </mesh>

        {/* cheeks */}
        {!simplified && (
          <>
            <mesh position={[-0.16, 1.22, 0.22]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#FF8A9B" />
            </mesh>
            <mesh position={[0.16, 1.22, 0.22]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#FF8A9B" />
            </mesh>
          </>
        )}

        {/* phone prop when phone status */}
        {statusLabel === "phone" && (
          <mesh position={[0.35, 0.95, 0.2]} rotation={[0.2, 0, 0.4]}>
            <boxGeometry args={[0.14, 0.24, 0.03]} />
            <meshStandardMaterial color="#263238" />
          </mesh>
        )}
      </group>

      <Html center position={[0, simplified ? 1.55 : 1.85, 0]} distanceFactor={10} style={{ pointerEvents: "none" }}>
        <div className="char-label">
          {reaction ? <div className="char-bubble">{reactionLabel(reaction)}</div> : null}
          <div className={`char-name ${isSelf ? "self" : ""}`}>{nickname}</div>
          {statusLabel ? <div className="char-status">{statusText(statusLabel)}</div> : null}
        </div>
      </Html>
    </group>
  );
}

function reactionLabel(emoji: ReactionEmoji): string {
  const map: Record<ReactionEmoji, string> = {
    득근: "💪 득근",
    치킨: "🍗 치킨",
    땀: "😅",
    하트: "❤️",
    졸림: "😴",
    물: "💧",
    화이팅: "🔥",
    쉬는중: "🛋️",
  };
  return map[emoji];
}

function statusText(status: string): string {
  switch (status) {
    case "exercising":
      return "운동 중";
    case "phone":
      return "폰 보는 중";
    case "resting":
      return "쉬는 중";
    default:
      return "서성이는 중";
  }
}
