import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

// লোডিং অবস্থায় দেখানোর সাধারণ প্যানেল
export function LoadingPanel({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-2xl border bg-card p-8 text-muted-foreground">
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

// Error অবস্থায় retry বাটনসহ প্যানেল
export function ErrorPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
      <p className="text-sm font-medium text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-9 items-center rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

// খালি তালিকার জন্য সুন্দর বার্তা
export function EmptyPanel({
  emoji = "🌱",
  title,
  text,
  action,
}: {
  emoji?: string;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-8 text-center">
      <span className="text-4xl">{emoji}</span>
      <h3 className="mt-3 text-base font-semibold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
