export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex items-start justify-center pt-24 px-4">
      <div className="w-full max-w-3xl space-y-4 animate-pulse">
        <div className="h-7 w-48 rounded-md bg-surface-muted" />
        <div className="h-4 w-80 max-w-full rounded-md bg-surface-muted" />
        <div className="grid gap-4 pt-4 sm:grid-cols-2">
          <div className="h-36 rounded-lg border border-border bg-surface" />
          <div className="h-36 rounded-lg border border-border bg-surface" />
        </div>
      </div>
    </div>
  );
}
