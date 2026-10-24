// Test fixture with intentional anti-patterns to verify scripts/lint.mjs catches violations

export function KnownBadPage() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F4F1EA] text-neutral-900">
      {/* Glow orb tell */}
      <div className="absolute top-0 right-0 w-96 h-96 blur-3xl bg-indigo-500/20" />

      {/* Italic heading tell */}
      <h1 className="text-3xl font-bold">
        Build <em>faster</em> with our AI platform
      </h1>

      {/* Unclamped arbitrary grid */}
      <div className="grid grid-cols-[1fr_300px] gap-6">
        <div>Content</div>
      </div>

      {/* Flat equal-weight 4-card grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white border border-neutral-200">
          <h3>Revenue</h3>
          {/* Missing tabular-nums */}
          <p className="text-2xl font-bold">$1.2M</p>
          <span>94.2% optimal</span>
        </div>
      </div>

      {/* Box-in-box nesting */}
      <div className="border border-neutral-300 p-6 rounded-xl">
        <h2>Parent Box</h2>
        <div className="border border-neutral-200 p-4 rounded-lg mt-4">
          <p>Nested Inner Box</p>
        </div>
      </div>
    </main>
  );
}
