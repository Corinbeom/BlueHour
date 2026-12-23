import { cn } from "@/lib/utils";

/** 로고의 수평선과 해. level이 0이면 해가 수평선에 걸치고 1이면 다 떠오른다. */
export function SunMark({ level, delay = 0.15, className }: { level: number; delay?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} aria-hidden="true">
      {/* 안쪽 svg의 아래 경계가 수평선 밑으로 내려간 해를 가린다 */}
      <svg width="24" height="17">
        <circle cx="12" cy={20 - level * 9.5} r="5.5" className="sun-lift fill-gold" style={{ animationDelay: `${delay}s` }} />
      </svg>
      <path d="M3 18h18" strokeWidth="2" strokeLinecap="round" className="stroke-primary" />
    </svg>
  );
}

/** 진행한 만큼 해가 수평선을 따라가며 떠오르는 진행선 */
export function SunriseProgress({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const percent = ratio * 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative h-5", className)}
    >
      <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden rounded-full bg-border">
        <div className="sun-fill h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
      </div>
      <div
        className="sun-travel absolute bottom-1 size-4 overflow-hidden transition-[left] duration-700 ease-out"
        style={{ left: `calc((100% - 1rem) * ${ratio})` }}
      >
        <div
          className="ml-px transition-transform duration-700 ease-out"
          style={{ transform: `translateY(${(1 - ratio) * 9 + 1}px)` }}
        >
          <div className="sun-lift size-3.5 rounded-full bg-gold" />
        </div>
      </div>
    </div>
  );
}
