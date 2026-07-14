export default function AdSlot({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-border bg-muted/50 flex items-center justify-center text-muted-foreground text-xs ${className}`}
    >
      Advertisement
    </div>
  );
}
