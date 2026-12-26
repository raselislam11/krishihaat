import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { PaymentSuccessClient } from "./payment-success-client";

export const metadata = { title: "Payment Success" };

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      }
    >
      <PaymentSuccessClient />
    </Suspense>
  );
}
