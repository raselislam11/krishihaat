"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { BatchForm } from "@/components/operator/batch-form";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api-client";
import { useApiData } from "@/lib/use-api";
import type { Batch } from "@/lib/types";

// নিজের open ব্যাচ এডিট করার client অংশ
export function EditBatchClient({ batchId }: { batchId: string }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user?.email;

  const {
    data,
    loading,
    error,
    reload,
  } = useApiData<{ success: boolean; batch: Batch }>(`/api/batches/${batchId}`);

  async function handleUpdate(payload: Record<string, unknown>) {
    await apiFetch(`/api/batches/${batchId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    toast.success("Batch updated successfully");
    router.push(`/dashboard/operator/my-batches/${batchId}`);
    router.refresh();
  }

  if (isPending) return <LoadingPanel text="Loading..." />;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Edit Batch"
        description="Update the details of your open harvest batch."
        action={
          <Link
            href={`/dashboard/operator/my-batches/${batchId}`}
            className="inline-flex h-10 items-center rounded-xl border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            Back to Batch
          </Link>
        }
      />

      {loading && <LoadingPanel text="Loading batch..." />}
      {!loading && error && <ErrorPanel message={error} onRetry={reload} />}

      {!loading && !error && data?.batch && (
        <>
          {data.batch.operatorEmail !== email ? (
            <EmptyPanel
              emoji="🔒"
              title="You cannot edit this batch"
              text="This batch belongs to another operator."
              action={
                <Link
                  href="/dashboard/operator/my-batches"
                  className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                >
                  Back to My Batches
                </Link>
              }
            />
          ) : data.batch.status !== "open" ? (
            <EmptyPanel
              emoji="🚚"
              title="This batch can no longer be edited"
              text={`Only open batches can be edited. This batch is currently ${data.batch.status}.`}
              action={
                <Link
                  href={`/dashboard/operator/my-batches/${batchId}`}
                  className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                >
                  View Batch
                </Link>
              }
            />
          ) : (
            <BatchForm
              mode="edit"
              initialBatch={data.batch}
              submitLabel="Save Changes"
              onSubmit={handleUpdate}
            />
          )}
        </>
      )}
    </div>
  );
}
