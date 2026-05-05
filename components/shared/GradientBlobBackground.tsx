import { cn } from "@/lib/utils";

interface GradientBlobBackgroundProps {
  className?: string;
  children?: React.ReactNode;
}

export function GradientBlobBackground({
  className,
  children,
}: GradientBlobBackgroundProps) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Blob 1 — amber */}
      <div
        aria-hidden
        className="animate-blob animation-delay-0 pointer-events-none absolute -top-16 -left-16 h-72 w-72 rounded-full bg-blob-1 opacity-60 blur-3xl"
      />
      {/* Blob 2 — rose */}
      <div
        aria-hidden
        className="animate-blob animation-delay-2000 pointer-events-none absolute top-1/3 -right-16 h-64 w-64 rounded-full bg-blob-2 opacity-50 blur-3xl"
      />
      {/* Blob 3 — purple */}
      <div
        aria-hidden
        className="animate-blob animation-delay-4000 pointer-events-none absolute -bottom-16 left-1/3 h-80 w-80 rounded-full bg-blob-3 opacity-40 blur-3xl"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
