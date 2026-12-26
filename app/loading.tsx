// পেজের ডেটা লোড হওয়ার সময় এই হালকা placeholder দেখানো হয়
import { Sprout } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Sprout className="size-6 animate-pulse" />
      </span>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="size-4 animate-spin rounded-full border-2 border-muted border-t-primary" />
        Loading fresh harvests...
      </div>
    </div>
  );
}
