export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0B1220" />
      <path d="M11.5 29.5A12 12 0 1 1 28.5 29.5" fill="none" stroke="#F6F6F2" strokeOpacity=".18" strokeWidth="3" strokeLinecap="round" />
      <path d="M11.5 29.5A12 12 0 1 1 28.5 29.5" fill="none" stroke="#12A26B" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray="78 100" />
      <path d="M14.5 21.5l4 4 7.5-8.5" fill="none" stroke="#F6F6F2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="CarWise">
      <LogoMark size={size} />
      <span className="font-display text-[1.3rem] font-bold leading-none tracking-tight">
        Car<span className="text-signal">Wise</span>
      </span>
    </span>
  );
}
