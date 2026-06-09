import { cn } from "@/lib/utils";

/** Landscape iPad-style device frame with a thin bezel and front-camera dot. */
export function TabletFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <div
        className="relative aspect-[4/3] w-full max-w-[860px] rounded-[28px] p-[8px] shadow-soft-lg"
        style={{
          background: "linear-gradient(160deg, #1a1a1a 0%, #2a2a2a 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-[2px] rounded-[26px] ring-1 ring-inset ring-white/10" />

        {/* front camera — physically centered regardless of RTL/LTR */}
        <div className="absolute left-1/2 top-[3px] z-20 size-[5px] -translate-x-1/2 rounded-full bg-zinc-600 ring-1 ring-black/40" />

        <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-background">
          {children}
        </div>
      </div>
    </div>
  );
}
