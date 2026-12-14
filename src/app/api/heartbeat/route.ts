import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      sessionId?: string;
      roomId?: number;
    };
    const sessionId = body.sessionId?.trim();
    const roomId = Number(body.roomId);

    if (!sessionId || !Number.isFinite(roomId) || roomId < 1) {
      return NextResponse.json({ error: "invalid payload" }, { status: 400 });
    }

    const supabase = createServerClient();
    const { error } = await supabase.rpc("upsert_room_heartbeat", {
      p_session_id: sessionId,
      p_room_id: roomId,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "heartbeat failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
