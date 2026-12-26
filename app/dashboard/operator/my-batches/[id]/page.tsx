import { OperatorBatchDetail } from "./operator-batch-detail";

// dynamic route params থেকে batch id নিয়ে detail component দেখাই
export default async function OperatorBatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OperatorBatchDetail batchId={id} />;
}
