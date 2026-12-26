// ফুটারের প্লেসহোল্ডার; পরে প্রয়োজন অনুযায়ী লিংক যোগ করা যাবে
export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
        <p>Fresh from the farm, straight to you.</p>
      </div>
    </footer>
  );
}
