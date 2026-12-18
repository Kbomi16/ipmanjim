import { MAX_ROOMS, ROOM_CAPACITY } from "@/lib/constants";
import { createServerClient } from "@/lib/supabase/server";

export async function assignRoom(sessionId: string): Promise<{
  roomId: number;
  channel: string;
  occupants: number;
}> {
  const supabase = createServerClient();

  const { data, error } = await supabase.rpc("get_room_occupancy", {
    p_max_rooms: MAX_ROOMS,
  });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as { room_id: number; occupants: number }[];
  const available =
    rows.find((r) => r.occupants < ROOM_CAPACITY) ??
    ({ room_id: 1, occupants: 0 } as const);

  const roomId = available.room_id;

  const { error: hbError } = await supabase.rpc("upsert_room_heartbeat", {
    p_session_id: sessionId,
    p_room_id: roomId,
  });

  if (hbError) {
    throw new Error(hbError.message);
  }

  // Fire-and-forget visit counter
  void supabase.rpc("record_visit");

  return {
    roomId,
    channel: `gym:room-${roomId}`,
    occupants: available.occupants + 1,
  };
}
