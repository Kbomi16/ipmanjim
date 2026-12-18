"use client";

import { SLOTS } from "@/lib/constants";

interface EquipmentProps {
  onSelectSlot: (slotId: string) => void;
}

export function Equipment({ onSelectSlot }: EquipmentProps) {
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 14]} />
        <meshStandardMaterial color="#E8F5E9" />
      </mesh>

      {/* Soft floor grid accent */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[15.2, 13.2]} />
        <meshStandardMaterial color="#C8E6C9" transparent opacity={0.45} />
      </mesh>

      {/* Walls */}
      <mesh position={[0, 2, -6.8]}>
        <boxGeometry args={[16, 4, 0.25]} />
        <meshStandardMaterial color="#FFF3E0" />
      </mesh>
      <mesh position={[-7.9, 2, 0]}>
        <boxGeometry args={[0.25, 4, 14]} />
        <meshStandardMaterial color="#E3F2FD" />
      </mesh>
      <mesh position={[7.9, 2, 0]}>
        <boxGeometry args={[0.25, 4, 14]} />
        <meshStandardMaterial color="#FCE4EC" />
      </mesh>

      {/* Entrance arch */}
      <group position={[0, 0, 6.5]} onClick={(e) => { e.stopPropagation(); onSelectSlot("spawn"); }}>
        <mesh position={[-1.4, 1.2, 0]}>
          <boxGeometry args={[0.25, 2.4, 0.25]} />
          <meshStandardMaterial color="#A5D6A7" />
        </mesh>
        <mesh position={[1.4, 1.2, 0]}>
          <boxGeometry args={[0.25, 2.4, 0.25]} />
          <meshStandardMaterial color="#A5D6A7" />
        </mesh>
        <mesh position={[0, 2.4, 0]}>
          <boxGeometry args={[3.1, 0.3, 0.3]} />
          <meshStandardMaterial color="#81C784" />
        </mesh>
      </group>

      {/* Treadmills */}
      {SLOTS.filter((s) => s.kind === "treadmill").map((slot) => (
        <group
          key={slot.id}
          position={slot.position}
          rotation={[0, slot.rotationY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSlot(slot.id);
          }}
        >
          {/* larger invisible hit area */}
          <mesh position={[0, 0.7, 0]} visible={false}>
            <boxGeometry args={[1.4, 1.6, 2.4]} />
            <meshBasicMaterial />
          </mesh>
          <mesh position={[0, 0.15, 0]} castShadow>
            <boxGeometry args={[1.1, 0.2, 2.2]} />
            <meshStandardMaterial color="#90A4AE" />
          </mesh>
          <mesh position={[0, 0.7, -0.9]}>
            <boxGeometry args={[1, 1.1, 0.12]} />
            <meshStandardMaterial color="#607D8B" />
          </mesh>
          <mesh position={[0, 0.22, 0.1]}>
            <boxGeometry args={[0.7, 0.05, 1.4]} />
            <meshStandardMaterial color="#455A64" />
          </mesh>
        </group>
      ))}

      {/* Benches */}
      {SLOTS.filter((s) => s.kind === "bench").map((slot) => (
        <group
          key={slot.id}
          position={slot.position}
          rotation={[0, slot.rotationY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSlot(slot.id);
          }}
        >
          <mesh position={[0, 0.7, 0]} visible={false}>
            <boxGeometry args={[1.2, 1.5, 2]} />
            <meshBasicMaterial />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.7, 0.18, 1.6]} />
            <meshStandardMaterial color="#EF9A9A" />
          </mesh>
          <mesh position={[0, 0.85, -0.55]}>
            <boxGeometry args={[0.7, 0.7, 0.15]} />
            <meshStandardMaterial color="#E57373" />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
            <meshStandardMaterial color="#B0BEC5" metalness={0.4} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Squat racks */}
      {SLOTS.filter((s) => s.kind === "squat").map((slot) => (
        <group
          key={slot.id}
          position={slot.position}
          rotation={[0, slot.rotationY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSlot(slot.id);
          }}
        >
          <mesh position={[0, 1, 0]} visible={false}>
            <boxGeometry args={[1.6, 2.2, 1.2]} />
            <meshBasicMaterial />
          </mesh>
          <mesh position={[-0.55, 1.1, 0]}>
            <boxGeometry args={[0.12, 2.2, 0.12]} />
            <meshStandardMaterial color="#90A4AE" />
          </mesh>
          <mesh position={[0.55, 1.1, 0]}>
            <boxGeometry args={[0.12, 2.2, 0.12]} />
            <meshStandardMaterial color="#90A4AE" />
          </mesh>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.5, 8]} />
            <meshStandardMaterial color="#78909C" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[-0.7, 1.2, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.28, 10]} />
            <meshStandardMaterial color="#424242" />
          </mesh>
          <mesh position={[0.7, 1.2, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.28, 10]} />
            <meshStandardMaterial color="#424242" />
          </mesh>
        </group>
      ))}

      {/* Mats */}
      {SLOTS.filter((s) => s.kind === "mat").map((slot) => (
        <group
          key={slot.id}
          position={[slot.position[0], 0, slot.position[2]]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSlot(slot.id);
          }}
        >
          <mesh position={[0, 0.4, 0]} visible={false}>
            <boxGeometry args={[2, 0.8, 1.4]} />
            <meshBasicMaterial />
          </mesh>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.8, 1.1]} />
            <meshStandardMaterial color="#80CBC4" />
          </mesh>
        </group>
      ))}

      {/* Vending machine */}
      {SLOTS.filter((s) => s.kind === "vending").map((slot) => (
        <group
          key={slot.id}
          position={slot.position}
          rotation={[0, slot.rotationY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectSlot(slot.id);
          }}
        >
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[1.1, 2.2, 0.8]} />
            <meshStandardMaterial color="#4DB6AC" />
          </mesh>
          <mesh position={[0, 1.3, 0.41]}>
            <boxGeometry args={[0.85, 1.2, 0.05]} />
            <meshStandardMaterial color="#E0F7FA" emissive="#B2EBF2" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
