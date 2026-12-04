export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="animate-pulse space-y-6 max-w-4xl mx-auto">
        <div className="h-8 bg-muted rounded w-1/3" />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded" />
            ))}
          </div>
          <div className="space-y-4">
            <div className="h-64 bg-muted rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}