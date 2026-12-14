"use client";

import { REACTIONS } from "@/lib/constants";
import type { ReactionEmoji } from "@/types/gym";

interface GymHudProps {
  roomId: number;
  nickname: string;
  peerCount: number;
  restingCount: number;
  squatTotal: number;
  channelActive: boolean;
  onReaction: (emoji: ReactionEmoji) => void;
  onRest: () => void;
  onRep: () => void;
  onLeave: () => void;
}

export function GymHud({
  roomId,
  nickname,
  peerCount,
  restingCount,
  squatTotal,
  channelActive,
  onReaction,
  onRest,
  onRep,
  onLeave,
}: GymHudProps) {
  return (
    <div className="gym-hud">
      <header className="gym-top">
        <div>
          <p className="gym-brand">입만짐</p>
          <p className="gym-meta">
            {nickname} · 방 {roomId} · {peerCount}명
            {!channelActive ? " · 자리 비움" : ""}
          </p>
        </div>
        <button type="button" className="ghost-btn" onClick={onLeave}>
          나가기
        </button>
      </header>

      <div className="gym-stats">
        <div>
          <span className="stat-label">전 세계 진짜 1회</span>
          <strong>{squatTotal.toLocaleString("ko-KR")}</strong>
        </div>
        <div>
          <span className="stat-label">지금 쉬는 중</span>
          <strong>{restingCount}</strong>
        </div>
      </div>

      <div className="gym-actions">
        <button type="button" className="action-btn rest" onClick={onRest}>
          오늘은 쉬는 날
        </button>
        <button type="button" className="action-btn rep" onClick={onRep}>
          진짜 1회
        </button>
      </div>

      <div className="reaction-bar" aria-label="이모지 리액션">
        {REACTIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            className="reaction-btn"
            onClick={() => onReaction(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <p className="gym-hint">기구를 눌러 앉거나 눕거나, 어설프게 운동해 보세요.</p>
    </div>
  );
}
