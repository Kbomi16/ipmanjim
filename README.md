# 입만짐 (Talk-Only Gym)

운동은 안 하지만 헬스장에는 같이 있고 싶은 사람들을 위한 3D 소셜 웹 서비스.

## 스택

- Next.js (App Router) + TypeScript
- React Three Fiber / Drei / GSAP
- Supabase Realtime (Presence · Broadcast) + Postgres
- Vercel

## 로컬 실행

```bash
pnpm install
cp .env.example .env.local
# NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY 채우기
pnpm dev
```

## 스키마

`supabase/migrations/` 참고. 카운터 증가는 `increment_counter(kind, n)` RPC만 사용합니다.

## 1차 범위

- 익명 입장, 방 자동 배정, 3D 헬스장, Presence, 이모지 리액션, 쉬는 날 / 진짜 1회
