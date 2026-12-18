export type PresenceStatus = "idle" | "exercising" | "phone" | "resting";

export type Pose = "stand" | "walk" | "sit" | "lie" | "squat";

export type ReactionEmoji =
  | "득근"
  | "치킨"
  | "땀"
  | "하트"
  | "졸림"
  | "물"
  | "화이팅"
  | "쉬는중";

export interface CharacterConfig {
  nickname: string;
  color: string;
}

export interface PresenceState {
  sessionId: string;
  nickname: string;
  color: string;
  slotId: string;
  status: PresenceStatus;
  pose: Pose;
  updatedAt: number;
}

export interface ReactionEvent {
  sessionId: string;
  emoji: ReactionEmoji;
  at: number;
}

export interface RepEvent {
  sessionId: string;
  n: number;
  at: number;
}

export interface SlotDef {
  id: string;
  kind: "spawn" | "treadmill" | "bench" | "squat" | "mat" | "vending";
  label: string;
  position: [number, number, number];
  rotationY: number;
  pose: Pose;
  status: PresenceStatus;
}
