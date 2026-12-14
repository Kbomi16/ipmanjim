import {
  NICKNAME_PREFIX,
  NICKNAME_SUFFIX,
  PASTEL_COLORS,
} from "@/lib/constants";
import type { CharacterConfig } from "@/types/gym";

const STORAGE_KEY = "ipmanjim:session";

export interface LocalSession extends CharacterConfig {
  sessionId: string;
}

function randomItem<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

export function createRandomIdentity(): CharacterConfig {
  const nickname = `${randomItem(NICKNAME_PREFIX)}${randomItem(NICKNAME_SUFFIX)}${Math.floor(
    Math.random() * 90 + 10,
  )}`;
  const color = randomItem(PASTEL_COLORS);
  return { nickname, color };
}

export function createSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function loadSession(): LocalSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalSession;
    if (!parsed.sessionId || !parsed.nickname || !parsed.color) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: LocalSession): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function ensureSession(): LocalSession {
  const existing = loadSession();
  if (existing) return existing;
  const identity = createRandomIdentity();
  const session: LocalSession = {
    sessionId: createSessionId(),
    ...identity,
  };
  saveSession(session);
  return session;
}

export function rerollIdentity(sessionId: string): LocalSession {
  const identity = createRandomIdentity();
  const session: LocalSession = { sessionId, ...identity };
  saveSession(session);
  return session;
}
