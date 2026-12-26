// পেজের ডেটা লোড হওয়ার সময় এই প্লেসহোল্ডার দেখানো হয়
export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <div className="size-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}
