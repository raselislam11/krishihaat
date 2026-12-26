"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/dashboard/panels";
import { BatchForm } from "@/components/operator/batch-form";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api-client";
import { useApiData } from "@/lib/use-api";
import type { Crop } from "@/lib/types";

// operator-এর নতুন ব্যাচ তৈরি করার পেজ
export default function AddBatchPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const isVerified = Boolean(
    (session?.user as { isVerified?: boolean } | undefined)?.isVerified
  );

  const { data, loading, error, reload } = useApiData<{
    success: boolean;
    crops: Crop[];
  }>("/api/crops");

  const crops = data?.crops ?? [];
  const activeCrops = crops.filter((crop) => crop.isActive);

  async function handleCreate(payload: Record<string, unknown>) {
    await apiFetch("/api/batches", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    toast.success("Batch created successfully");
    router.push("/dashboard/operator/my-batches");
    router.refresh();
  }

  if (isPending) return <LoadingPanel text="Loading..." />;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Add New Batch"
        description="List a fresh harvest for buyers to pre-order."
        action={
          <Link
            href="/dashboard/operator/my-batches"
            className="inline-flex h-10 items-center rounded-xl border bg-background px-4 text-sm font-semibold hover:bg-muted"
          >
            Back to My Batches
          </Link>
        }
      />

      {!isVerified ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Your operator account is not verified yet</p>
            <p className="mt-0.5 text-amber-800">
              Only verified operators can create batches. Please wait for an admin to verify
              your account, then come back to add your harvest.
            </p>
          </div>
        </div>
      ) : loading ? (
        <LoadingPanel text="Loading crops..." />
      ) : error ? (
        <ErrorPanel message={error} onRetry={reload} />
      ) : activeCrops.length === 0 ? (
        <EmptyPanel
          emoji="🌱"
          title="No active crops available"
          text="An admin needs to create or activate at least one crop before you can add a batch."
        />
      ) : (
        <BatchForm
          mode="create"
          crops={crops}
          submitLabel="Create Batch"
          onSubmit={handleCreate}
        />
      )}
    </div>
  );
}
