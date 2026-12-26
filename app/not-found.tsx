// ভুল বা অস্তিত্বহীন রুটে এই farm-themed 404 পেজ দেখানো হয়
import Link from "next/link";
import { Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Sprout className="size-8" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        404 • Harvest not found
      </p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        This field seems empty
      </h1>
      <p className="max-w-md text-muted-foreground">
        The page you are looking for does not exist or has been moved. Let&apos;s get
        you back to fresh harvests.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-xl border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
        >
          Back to home
        </Link>
        <Link
          href="/batches"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Browse harvests
        </Link>
      </div>
    </section>
  );
}
