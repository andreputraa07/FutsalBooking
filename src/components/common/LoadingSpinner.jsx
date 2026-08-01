export function LoadingSpinner({ label = "Memuat..." }) {
  return (
    <div className="flex min-h-40 items-center justify-center gap-3 text-slate-500">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return (
    <div className={`animate-pulse rounded-2xl bg-slate-200 ${className}`} />
  );
}
