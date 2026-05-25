import { format } from "date-fns";

/** Locale-independent date string (avoids SSR/client hydration mismatches). */
export function formatDisplayDate(value: Date | string | number): string {
  return format(new Date(value), "dd MMM yyyy");
}
