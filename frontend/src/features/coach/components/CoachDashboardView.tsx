"use client";

import Link from "next/link";
import { SunMark } from "@/components/Sunrise";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCoachAnalysis, useCoachSummary, useRefreshCoachAnalysis } from "../hooks/useCoach";
import type { CoachAnalysis } from "../api/types";

export function CoachDashboardView() {
  const summary = useCoachSummary();
  const analysis = useCoachAnalysis();
  const refresh = useRefreshCoachAnalysis();
  const summaryData = summary.data;
  const analysisData = analysis.data;
  const hasActivity = !!summaryData && (
    summaryData.recruitment.totalApplications > 0 ||
    summaryData.resume.uploadedCount > 0 ||
    summaryData.interview.totalSessions > 0 ||
    (summaryData.technicalTrack && summaryData.quiz.totalAttempts > 0)
  );

  if (summary.isLoading || analysis.isLoading) {
    return <div className="space-y-4" aria-label="코치 분석 불러오는 중"><div className="h-24 animate-pulse rounded-xl bg-muted" /><div className="h-72 animate-pulse rounded-xl bg-muted" /></div>;
  }
  if (summary.isError || analysis.isError) {
    return (
      <section className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
        <p className="text-sm font-medium text-destructive">코치 데이터를 불러오지 못했습니다.</p>
        <button type="button" onClick={() => { void summary.refetch(); void analysis.refetch(); }} className="mt-3 text-sm font-medium text-foreground underline">다시 시도</button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI 코치</h1>
          <p className="mt-1 text-sm text-muted-foreground">지원 활동과 연습 기록을 바탕으로 다음 행동을 제안합니다.</p>
        </div>
        <button type="button" onClick={() => refresh.mutate()} disabled={refresh.isPending} className={cn(buttonVariants({ variant: "outline" }), "self-start gap-1.5")}>
          <span className="material-symbols-outlined text-[18px]">refresh</span>분석 새로고침
        </button>
      </header>

      {!hasActivity ? (
        <EmptyCoachState needsTargetRoles={!!analysisData?.needsTargetRoles} />
      ) : (
        <>
          <section className="rounded-xl border border-primary/20 bg-card p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-primary">
              <span className="material-symbols-outlined text-[18px]">north_east</span>오늘 할 일
              {analysisData?.primary && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-foreground">{analysisData.primary}</span>}
            </div>
            <h2 className="mt-4 text-xl font-bold leading-relaxed text-foreground sm:text-2xl">
              {analysisData?.today || "활동 기록을 바탕으로 다음 행동을 분석하고 있습니다."}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">지금 가장 먼저 해볼 한 가지입니다.</p>
            <div className="mt-6 grid gap-3 border-t border-border pt-5 sm:grid-cols-2">
              <InsightList title="잘하고 있는 점" items={analysisData?.strengths ?? []} tone="good" />
              <InsightList title="보완할 점" items={analysisData?.gaps ?? []} tone="warn" />
            </div>
          </section>
          <ThreeDayPlan plan={analysisData?.plan ?? []} />
        </>
      )}
    </div>
  );
}

function InsightList({ title, items, tone }: { title: string; items: string[]; tone: "good" | "warn" }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      {items.length ? (
        <ul className="mt-2 space-y-2">
          {items.map((item, index) => (
            <li key={`${item}-${index}`} className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
              <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", tone === "good" ? "bg-teal" : "bg-amber-500")} />{item}
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-muted-foreground">기록이 쌓이면 분석할 수 있습니다.</p>}
    </div>
  );
}

function ThreeDayPlan({ plan }: { plan: CoachAnalysis["plan"] }) {
  if (!plan.length) return null;
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h2 className="text-base font-medium text-foreground">이어서 할 일 · 3일 계획</h2>
      <ol className="mt-4 divide-y divide-border">
        {plan.map((item, index) => (
          <li key={`${item.d}-${index}`} className="flex items-center gap-3 py-3 text-sm">
            <SunMark level={(index + 1) / plan.length} delay={0.2 + index * 0.25} className="size-6" />
            <span className="w-12 shrink-0 font-medium text-foreground">{item.d}일차</span>
            <span className="text-foreground">{item.do}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function EmptyCoachState({ needsTargetRoles }: { needsTargetRoles: boolean }) {
  const action = needsTargetRoles
    ? { title: "관심 직무를 설정해 주세요", description: "목표 직무를 알면 준비 기록에 맞는 첫 권고를 드릴 수 있습니다.", label: "직무 설정하기", href: "/profile" }
    : { title: "이력서를 등록해 주세요", description: "이력서가 첫 분석의 기준이 됩니다.", label: "이력서 등록하기", href: "/profile" };
  return (
    <section className="rounded-xl border border-primary/20 bg-card p-6 sm:p-8">
      <p className="text-xs font-medium text-primary">첫 번째 할 일</p>
      <h2 className="mt-3 text-xl font-bold text-foreground">{action.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{action.description}</p>
      <Link href={action.href} className={cn(buttonVariants(), "mt-5")}>{action.label}<span className="material-symbols-outlined ml-2 text-[18px]">arrow_forward</span></Link>
    </section>
  );
}
