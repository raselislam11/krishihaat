import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PaymentProblemClient } from "@/components/payment-problem-client";

export const metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <PaymentProblemClient variant="cancelled" />
    </Suspense>
  );
}
