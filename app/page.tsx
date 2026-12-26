import { getHealth } from "@/lib/api";

// প্রতি রিকোয়েস্টে সার্ভারের সর্বশেষ অবস্থা দেখাতে dynamic রাখা হয়েছে
export const dynamic = "force-dynamic";

export default async function Home() {
  // সার্ভারের health API কল করি
  const health = await getHealth();

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-16">
      <div className="max-w-2xl space-y-4">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Farm to market
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Fresh from the farm, straight to you.
        </h1>
        <p className="text-lg text-muted-foreground">
          KrishiHaat connects farmers and buyers directly, so everyone gets a
          fair deal.
        </p>
      </div>

      {/* সার্ভার health চেকের ফলাফল এখানে দেখানো হয় */}
      <div className="max-w-xl rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="text-lg font-semibold">Server health</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Live result from GET /api/health
        </p>

        {health.ok ? (
          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="mt-1 font-medium capitalize">
                {health.data.status}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Server</dt>
              <dd className="mt-1 font-medium">{health.data.server}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Database</dt>
              <dd className="mt-1 font-medium">
                {health.data.db.status.replace("_", " ")}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Uptime</dt>
              <dd className="mt-1 font-medium">{health.data.uptime}s</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-5 text-sm text-destructive">
            Server unreachable: {health.error}
          </p>
        )}
      </div>
    </section>
  );
}
