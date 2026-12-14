"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useOnlineStats } from "@/hooks/useOnlineStats";
import {
  ensureSession,
  rerollIdentity,
  type LocalSession,
} from "@/lib/session";

export function EnterScreen() {
  const router = useRouter();
  const { squatTotal, online, loading } = useOnlineStats();
  const [session, setSession] = useState<LocalSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setSession(ensureSession());
  }, []);

  const onReroll = () => {
    if (!session) return;
    setSession(rerollIdentity(session.sessionId));
  };

  const onEnter = () => {
    if (!session) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch("/api/enter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session.sessionId }),
        });
        const data = (await res.json()) as { roomId?: number; error?: string };
        if (!res.ok || !data.roomId) {
          throw new Error(data.error ?? "입장에 실패했어요");
        }
        router.push(`/gym/${data.roomId}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "입장에 실패했어요");
      }
    });
  };

  return (
    <main className="landing">
      <div className="landing-atmosphere" aria-hidden />
      <div className="landing-content">
        <p className="landing-eyebrow">Talk-Only Gym</p>
        <h1 className="landing-logo">입만짐</h1>
        <p className="landing-tagline">
          운동은 안 해도 헬스장에는 같이 있고 싶은 사람들의 3D 공간
        </p>

        <div className="landing-stats">
          <div>
            <span>지금 접속</span>
            <strong>{loading ? "…" : `${online.toLocaleString("ko-KR")}명`}</strong>
          </div>
          <div>
            <span>전 세계 진짜 1회</span>
            <strong>{loading ? "…" : squatTotal.toLocaleString("ko-KR")}</strong>
          </div>
        </div>

        {session ? (
          <div className="identity-card">
            <div
              className="identity-swatch"
              style={{ backgroundColor: session.color }}
              aria-hidden
            />
            <div>
              <p className="identity-label">오늘의 닉네임</p>
              <p className="identity-name">{session.nickname}</p>
            </div>
            <button type="button" className="ghost-btn" onClick={onReroll}>
              다시 뽑기
            </button>
          </div>
        ) : null}

        <button
          type="button"
          className="enter-btn"
          onClick={onEnter}
          disabled={!session || pending}
        >
          {pending ? "방 배정 중…" : "입장하기"}
        </button>

        {error ? <p className="landing-error">{error}</p> : null}

        <p className="landing-foot">가입 없이 바로 입장 · 채팅 없이 함께 있기</p>
      </div>
    </main>
  );
}
