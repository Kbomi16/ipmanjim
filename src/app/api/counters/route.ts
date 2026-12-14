import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createServerClient();

    const [{ data: counter, error: cErr }, { data: online, error: oErr }] =
      await Promise.all([
        supabase.from("counters").select("total").eq("kind", "squat").maybeSingle(),
        supabase.rpc("count_online"),
      ]);

    if (cErr) {
      return NextResponse.json({ error: cErr.message }, { status: 500 });
    }
    if (oErr) {
      return NextResponse.json({ error: oErr.message }, { status: 500 });
    }

    return NextResponse.json({
      squatTotal: counter?.total ?? 0,
      online: online ?? 0,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "counters failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
