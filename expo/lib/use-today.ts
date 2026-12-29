import { useNow } from "@/components/native";

import { keyOfDate } from "./tracker";

/** Today's day key on this phone, rolling over at midnight. */
export function useToday(): string {
  return keyOfDate(useNow("minute"));
}
