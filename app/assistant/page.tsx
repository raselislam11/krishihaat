import { AssistantChat } from "./assistant-chat";
import { requireRole } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Farm Assistant | KrishiHaat",
  description: "Ask KrishiHaat AI assistant about available harvest batches.",
};

// শুধু buyer AI assistant ব্যবহার করতে পারবে
export default async function AssistantPage() {
  const session = await requireRole("user");
  return <AssistantChat userName={session.user.name} />;
}
