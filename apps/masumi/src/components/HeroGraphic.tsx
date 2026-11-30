// Decorative hero illustration for the Explorer.
// Conveys the page story: agents are listed in a trusted registry, then
// transact with escrow-backed payments settling on-chain.

const REGISTRY = [
  { name: "Research Assistant", color: "#460A23", txns: "1.2k" },
  { name: "Ad Visuals Generator", color: "#171717", txns: "892" },
  { name: "Website Audit", color: "#FF6400", txns: "567" },
];

export default function HeroGraphic() {
  return (
    <div className="relative w-full max-w-[460px] mx-auto lg:ml-auto">
      <style>{`
        @keyframes pulseFlow {
          0% { left: 4%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { left: 92%; opacity: 0; }
        }
      `}</style>

      {/* soft brand backdrop */}
      <div className="absolute -inset-6 bg-gradient-to-br from-[#FA008C]/[0.10] via-[#FF6ED2]/[0.05] to-[#FF6400]/[0.06] blur-3xl rounded-full pointer-events-none" />

      <div className="relative bg-white shadow-(--shadow-panel) rounded-(--radius-xl) shadow-[0_30px_80px_-40px_rgba(0,0,0,0.30)] p-5 flex flex-col gap-4">
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="btn btn--primary w-7 h-7 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3h4" />
              </svg>
            </div>
            <span className="text-(length:--text-sm) font-medium text-(--color-ink)">Masumi registry</span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-(length:--text-xs) font-medium text-(--color-ink-3)">
            <span className="relative flex h-1.5 w-1.5">
              <span className="btn btn--primary inline-flex h-full w-full opacity-70" />
              <span className="btn btn--primary inline-flex h-1.5 w-1.5" />
            </span>
            on-chain
          </span>
        </div>

        {/* escrow transaction flow: Buyer -> escrow -> Agent */}
        <div className="rounded-(--radius-xl) bg-(--color-fill) shadow-(--shadow-panel) p-4">
          <div className="flex items-center justify-between">
            {/* Buyer */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full bg-[#460A23] flex items-center justify-center text-white text-(length:--text-sm) font-medium">A</div>
              <span className="text-(length:--text-xs) text-(--color-ink-3)">Buyer</span>
            </div>

            {/* connector with escrow lock + flowing dot */}
            <div className="flex-1 px-3">
              <div className="btn btn--dark h-[2px]">
                <span
                  className="btn btn--primary w-2 h-2"
                  style={{ animation: "pulseFlow 2.4s ease-in-out infinite" }}
                />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-(--color-rule) flex items-center justify-center">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d="M8 11V8a4 4 0 018 0v3" />
                  </svg>
                </div>
              </div>
              <p className="text-center text-(length:--text-xs) text-(--color-ink-3) mt-2">escrow</p>
            </div>

            {/* Agent */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="btn btn--primary w-10 h-10 flex items-center justify-center">B</div>
              <span className="text-(length:--text-xs) text-(--color-ink-3)">Agent</span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between bg-(--color-fill) rounded-lg px-3 py-2">
            <span className="text-(length:--text-xs) font-medium text-(--color-ink)">Payment released</span>
            <span className="inline-flex items-center gap-1.5 text-(length:--text-xs) font-medium text-(--color-ink)">
              +2.50 USDM
              <svg width="12" height="12" viewBox="0 0 12 12" fill="#171717">
                <circle cx="6" cy="6" r="6" />
                <path d="M3.5 6l1.5 1.5 3-3.5" stroke="white" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </div>

        {/* registry entries */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-(length:--text-sm) font-medium text-(--color-ink-3)">Registry</span>
            <span className="text-(length:--text-xs) text-(--color-ink-3)">verified agents</span>
          </div>
          {REGISTRY.map((a) => (
            <div key={a.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-(length:--text-xs) font-medium" style={{ backgroundColor: a.color }}>
                  {a.name[0]}
                </div>
                <span className="text-(length:--text-xs) text-(--color-ink)">{a.name}</span>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="#171717">
                  <circle cx="6" cy="6" r="6" />
                  <path d="M3.5 6l1.5 1.5 3-3.5" stroke="white" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-(length:--text-xs) text-(--color-ink-3)">{a.txns} txns</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
