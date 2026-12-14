import { NextResponse } from "next/server";
import { assignRoom } from "@/lib/rooms";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { sessionId?: string };
    const sessionId = body.sessionId?.trim();

    if (!sessionId) {
      return NextResponse.json({ error: "sessionId required" }, { status: 400 });
    }

    const result = await assignRoom(sessionId);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "enter failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
