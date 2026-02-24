export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header skeleton */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-muted animate-pulse" />
            <div className="w-28 h-6 rounded bg-muted animate-pulse" />
          </div>
          <div className="flex-1 w-full md:max-w-md">
            <div className="h-10 rounded-md bg-muted animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-md bg-muted animate-pulse" />
            <div className="w-24 h-10 rounded-md bg-muted animate-pulse" />
          </div>
        </div>

        {/* Main content skeleton */}
        <main>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Current weather skeleton */}
            <div className="lg:col-span-8">
              <div className="bg-card rounded-xl p-6 border shadow-sm h-full space-y-6">
                <div className="space-y-2">
                  <div className="w-40 h-6 rounded bg-muted animate-pulse" />
                  <div className="w-20 h-4 rounded bg-muted animate-pulse" />
                </div>
                <div className="flex items-center gap-6">
                  <div className="w-32 h-20 rounded bg-muted animate-pulse" />
                  <div className="space-y-2">
                    <div className="w-28 h-6 rounded bg-muted animate-pulse" />
                    <div className="w-24 h-4 rounded bg-muted animate-pulse" />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-6 border-t border-border/50">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="w-12 h-3 rounded bg-muted animate-pulse" />
                      <div className="w-16 h-5 rounded bg-muted animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Map skeleton */}
            <div className="lg:col-span-4 h-[300px] lg:h-auto rounded-xl overflow-hidden border shadow-sm">
              <div className="w-full h-full bg-muted animate-pulse flex items-center justify-center">
                <p className="text-muted-foreground text-sm">Loading map...</p>
              </div>
            </div>
          </div>

          {/* Chart skeleton */}
          <div className="mt-6">
            <div className="bg-card p-6 rounded-xl border shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-6 rounded bg-muted animate-pulse" />
                <div className="flex gap-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="w-24 h-8 rounded-full bg-muted animate-pulse" />
                  ))}
                </div>
              </div>
              <div className="h-[250px] w-full bg-muted/30 rounded-lg animate-pulse" />
            </div>
          </div>

          {/* Daily forecast skeleton */}
          <div className="mt-6">
            <div className="bg-card p-6 rounded-xl border shadow-sm space-y-4">
              <div className="w-32 h-6 rounded bg-muted animate-pulse" />
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between py-3">
                  <div className="w-20 h-4 rounded bg-muted animate-pulse" />
                  <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-4 rounded bg-muted animate-pulse" />
                    <div className="w-20 h-1.5 rounded-full bg-muted animate-pulse hidden md:block" />
                    <div className="w-8 h-4 rounded bg-muted animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
