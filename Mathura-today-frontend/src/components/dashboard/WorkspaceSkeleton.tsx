export function WorkspaceSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading workspace data">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-2 rounded-md border border-[#E5E2DA] bg-white p-3 sm:p-4"
          >
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-[#ECE9E1]" />
              <div className="h-6 w-12 rounded bg-[#E5E2DA]" />
            </div>
            <div className="h-9 w-9 rounded-md bg-[#F3F1EC] sm:h-10 sm:w-10" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, cardIdx) => (
          <div
            key={cardIdx}
            className="space-y-3 rounded-md border border-[#E5E2DA] bg-white p-4 sm:p-5"
          >
            <div className="h-5 w-48 rounded bg-[#E5E2DA]" />
            <div className="h-16 rounded bg-[#F5F3EE]" />
            <div className="h-16 rounded bg-[#F5F3EE]" />
            <div className="h-16 rounded bg-[#F5F3EE]" />
          </div>
        ))}
      </div>
    </div>
  );
}
