import { createRealtimeClient } from "@neon/realtime/client";

export const getRealtimeClient = () => {
  const url = process.env.NEXT_PUBLIC_NEON_REALTIME_URL || "";
  return createRealtimeClient({ url });
};
