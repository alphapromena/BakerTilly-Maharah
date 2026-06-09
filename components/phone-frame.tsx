import { cn } from "@/lib/utils";

/** Realistic iPhone-15-class device frame with a Dynamic Island and side buttons. */
export function PhoneFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      {/* side buttons */}
      <div className="absolute -start-[3px] top-28 h-9 w-[3px] rounded-s-sm bg-zinc-700" />
      <div className="absolute -start-[3px] top-40 h-14 w-[3px] rounded-s-sm bg-zinc-700" />
      <div className="absolute -start-[3px] top-[14.5rem] h-14 w-[3px] rounded-s-sm bg-zinc-700" />
      <div className="absolute -end-[3px] top-36 h-20 w-[3px] rounded-e-sm bg-zinc-700" />

      {/* outer body: gradient bezel + reflective inner ring */}
      <div
        className="relative h-[700px] w-[340px] rounded-[50px] p-[12px] shadow-soft-lg"
        style={{
          background: "linear-gradient(160deg, #1a1a1a 0%, #2a2a2a 100%)",
        }}
      >
        <div className="pointer-events-none absolute inset-[2px] rounded-[48px] ring-1 ring-inset ring-white/10" />

        {/* screen */}
        <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-background">
          {/* Dynamic Island — physically centered regardless of RTL/LTR */}
          <div className="absolute left-1/2 top-[10px] z-30 h-[28px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
          {children}
        </div>
      </div>
    </div>
  );
}

/** iOS-style status bar that sits in the safe area below the Dynamic Island. */
export function PhoneStatusBar({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "relative z-20 flex h-12 items-end justify-between px-7 pb-1.5 text-[13px] font-semibold",
        dark ? "text-white" : "text-foreground",
      )}
    >
      <span className="tabular">9:41</span>
      <div className="flex items-center gap-1.5">
        {/* signal dots */}
        <span className="flex items-end gap-[2px]">
          <span className="block h-1 w-[3px] rounded-[1px] bg-current" />
          <span className="block h-1.5 w-[3px] rounded-[1px] bg-current" />
          <span className="block h-2 w-[3px] rounded-[1px] bg-current" />
          <span className="block h-2.5 w-[3px] rounded-[1px] bg-current opacity-40" />
        </span>
        <span className="text-[11px] font-medium">5G</span>
        {/* battery glyph */}
        <span className="flex items-center gap-[1px]">
          <span className="relative inline-block h-3 w-6 rounded-[3px] border border-current p-[1.5px]">
            <span className="block h-full w-3/4 rounded-[1px] bg-current" />
          </span>
          <span className="block h-1.5 w-[1.5px] rounded-e-[1px] bg-current opacity-70" />
        </span>
      </div>
    </div>
  );
}
