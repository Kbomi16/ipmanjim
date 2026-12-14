import type { ReactionEmoji, SlotDef } from "@/types/gym";

export const ROOM_CAPACITY = 100;
export const MAX_ROOMS = 50;
export const CHANNEL_PREFIX = "gym:room-";

export const IDLE_UNSUBSCRIBE_MS = 30_000;
export const COUNTER_POLL_MS = 7_000;
export const HEARTBEAT_MS = 20_000;
export const REACTION_COOLDOWN_MS = 1_000;
export const REACTION_VISIBLE_MS = 2_000;
export const REP_FLUSH_MS = 3_000;
export const MAX_REP_BATCH = 20;

export const PASTEL_COLORS = [
  "#FF8A80",
  "#FFD54F",
  "#81C784",
  "#4FC3F7",
  "#CE93D8",
  "#F48FB1",
  "#80CBC4",
  "#FFAB91",
  "#AED581",
  "#90CAF9",
] as const;

export const NICKNAME_PREFIX = [
  "아가리",
  "입만",
  "말로만",
  "쉬는",
  "치킨",
  "폰질",
  "눕는",
  "게으른",
  "득근",
  "물만",
] as const;

export const NICKNAME_SUFFIX = [
  "햄찌",
  "곰돌",
  "펭귄",
  "토끼",
  "너굴",
  "오리",
  "고슴",
  "냥이",
  "멍멍",
  "쿼카",
] as const;

export const REACTIONS: { id: ReactionEmoji; label: string }[] = [
  { id: "득근", label: "💪 득근" },
  { id: "치킨", label: "🍗 치킨 시킴" },
  { id: "땀", label: "😅 땀" },
  { id: "하트", label: "❤️ 하트" },
  { id: "졸림", label: "😴 졸림" },
  { id: "물", label: "💧 물" },
  { id: "화이팅", label: "🔥 화이팅" },
  { id: "쉬는중", label: "🛋️ 쉬는중" },
];

/** Low-poly gym slot layout (isometric-friendly). */
export const SLOTS: SlotDef[] = [
  {
    id: "spawn",
    kind: "spawn",
    label: "입구",
    position: [0, 0, 6],
    rotationY: Math.PI,
    pose: "stand",
    status: "idle",
  },
  {
    id: "treadmill-1",
    kind: "treadmill",
    label: "러닝머신 1",
    position: [-5, 0, -2],
    rotationY: Math.PI / 2,
    pose: "stand",
    status: "exercising",
  },
  {
    id: "treadmill-2",
    kind: "treadmill",
    label: "러닝머신 2",
    position: [-5, 0, 0],
    rotationY: Math.PI / 2,
    pose: "stand",
    status: "exercising",
  },
  {
    id: "treadmill-3",
    kind: "treadmill",
    label: "러닝머신 3",
    position: [-5, 0, 2],
    rotationY: Math.PI / 2,
    pose: "stand",
    status: "exercising",
  },
  {
    id: "bench-1",
    kind: "bench",
    label: "벤치 1",
    position: [4.5, 0, -3],
    rotationY: -Math.PI / 2,
    pose: "sit",
    status: "exercising",
  },
  {
    id: "bench-2",
    kind: "bench",
    label: "벤치 2",
    position: [4.5, 0, -1],
    rotationY: -Math.PI / 2,
    pose: "sit",
    status: "exercising",
  },
  {
    id: "squat-1",
    kind: "squat",
    label: "스쿼트랙 1",
    position: [1.5, 0, -4.5],
    rotationY: 0,
    pose: "squat",
    status: "exercising",
  },
  {
    id: "squat-2",
    kind: "squat",
    label: "스쿼트랙 2",
    position: [-1.5, 0, -4.5],
    rotationY: 0,
    pose: "squat",
    status: "exercising",
  },
  {
    id: "mat-1",
    kind: "mat",
    label: "매트 1",
    position: [-2.5, 0, 4],
    rotationY: 0,
    pose: "lie",
    status: "resting",
  },
  {
    id: "mat-2",
    kind: "mat",
    label: "매트 2",
    position: [0, 0, 4],
    rotationY: 0,
    pose: "lie",
    status: "resting",
  },
  {
    id: "mat-3",
    kind: "mat",
    label: "매트 3",
    position: [2.5, 0, 4],
    rotationY: 0,
    pose: "lie",
    status: "resting",
  },
  {
    id: "vending",
    kind: "vending",
    label: "자판기",
    position: [5.5, 0, 4],
    rotationY: -Math.PI / 2,
    pose: "stand",
    status: "phone",
  },
];

export const SLOT_MAP = Object.fromEntries(SLOTS.map((s) => [s.id, s])) as Record<
  string,
  SlotDef
>;

export function channelName(roomId: number | string): string {
  return `${CHANNEL_PREFIX}${roomId}`;
}
