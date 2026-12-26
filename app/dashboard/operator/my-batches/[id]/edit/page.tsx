import { EditBatchClient } from "./edit-batch-client";

// dynamic route params থেকে batch id নিয়ে client component-এ পাঠাই
export default async function EditBatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditBatchClient batchId={id} />;
}
