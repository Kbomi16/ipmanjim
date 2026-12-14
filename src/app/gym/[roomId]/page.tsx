import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GymRoom } from "@/components/gym/GymRoom";

interface PageProps {
  params: Promise<{ roomId: string }>;
}

async function GymRoomLoader({ params }: PageProps) {
  const { roomId: raw } = await params;
  const roomId = Number(raw);

  if (!Number.isInteger(roomId) || roomId < 1 || roomId > 200) {
    notFound();
  }

  return <GymRoom roomId={roomId} />;
}

export default function GymRoomPage({ params }: PageProps) {
  return (
    <Suspense fallback={<div className="gym-loading">헬스장 문 여는 중…</div>}>
      <GymRoomLoader params={params} />
    </Suspense>
  );
}
