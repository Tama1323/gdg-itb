export default function ListSkeleton({ rows = 6 }) {
  return (
    <div aria-busy="true" aria-label="Memuat peluang" className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 h-7 w-48 animate-pulse rounded-inner bg-surface" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid gap-2 border-b border-line py-4">
          <div className="h-3 w-32 animate-pulse rounded-inner bg-surface" />
          <div className="h-4 w-2/3 animate-pulse rounded-inner bg-surface" />
          <div className="h-3 w-40 animate-pulse rounded-inner bg-surface" />
        </div>
      ))}
    </div>
  );
}
