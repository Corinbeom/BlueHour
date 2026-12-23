import { SunriseProgress } from "@/components/Sunrise";
import { cn } from "@/lib/utils";

export function SessionProgress({
  answered,
  total,
  className,
}: {
  answered: number;
  total: number;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end gap-3", className)}>
      <SunriseProgress value={answered} max={total} label="답변한 질문" className="flex-1" />
      <span className="shrink-0 text-xs leading-none tabular-nums text-muted-foreground">
        {total}개 중 {answered}개 답변
      </span>
    </div>
  );
}
