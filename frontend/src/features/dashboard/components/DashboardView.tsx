"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useRecruitmentEntries } from "@/features/application-tracker/hooks/useRecruitmentEntries";
import { useCsQuizSessions } from "@/features/study-quiz/hooks/useCsQuizSessions";
import { useResumeSessions } from "@/features/resume-analyzer/hooks/useResumeSessions";
import type { ResumeSession } from "@/features/resume-analyzer/api/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PALETTE = {
  primary: "var(--color-primary)",
  green: "var(--color-teal)",
  amber: "var(--color-chart-3)",
  violet: "var(--color-chart-4)",
  red: "var(--color-destructive)",
};

function formatRelativeDate(isoString: string | null): string {
  if (!isoString) return "";
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "방금 전";
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;
  return date.toLocaleDateString("ko-KR");
}

function stepLabel(step: string) {
  switch (step) {
    case "READY": return "준비";
    case "APPLIED": return "지원";
    case "DOC_PASSED": return "서류 통과";
    case "TEST_PHASE": return "코딩테스트";
    case "INTERVIEWING": return "면접 진행";
    case "OFFERED": return "최종 합격";
    case "REJECTED": return "불합격";
    default: return step;
  }
}

function stepColor(step: string) {
  switch (step) {
    case "INTERVIEWING": return PALETTE.amber;
    case "OFFERED": return PALETTE.green;
    case "APPLIED":
    case "DOC_PASSED": return PALETTE.primary;
    case "TEST_PHASE": return PALETTE.violet;
    case "REJECTED": return PALETTE.red;
    default: return PALETTE.violet;
  }
}

function SummaryMetric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-5 py-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-foreground">{value}</p>
    </div>
  );
}

function ResumeSessionRow({ session }: { session: ResumeSession }) {
  const done = session.answeredQuestionCount;
  const total = session.totalQuestionCount;
  const progressPct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <Link
      href={`/resume-analyzer/practice?sessionId=${session.id}`}
      className="block min-h-14 border-b border-border px-5 py-3.5 transition-colors last:border-b-0 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{session.title}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {session.positionType ?? "포지션 미지정"} · {formatRelativeDate(session.lastAttemptAt ?? session.completedAt ?? session.createdAt)}
          </p>
        </div>
        <span className="shrink-0 text-xs font-medium text-muted-foreground">{progressPct}%</span>
      </div>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="대시보드 불러오는 중">
      <div className="h-36 animate-pulse rounded-xl bg-muted" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

export function DashboardView() {
  const { user } = useAuth();
  const entriesQuery = useRecruitmentEntries();
  const quizQuery = useCsQuizSessions();
  const resumeQuery = useResumeSessions();
  const entries = entriesQuery.data ?? [];
  const resumeSessions = resumeQuery.data ?? [];

  const displayName = user?.displayName ?? user?.email?.split("@")[0] ?? "사용자";
  const failedQueries = [entriesQuery, quizQuery, resumeQuery].filter((query) => query.error);
  const isPending = entriesQuery.isPending || resumeQuery.isPending;
  // 이전에 받아 둔 데이터가 없는 실패만 "불러오지 못함"으로 본다.
  const entriesUnavailable = !!entriesQuery.error && !entriesQuery.data;
  const resumeUnavailable = !!resumeQuery.error && !resumeQuery.data;
  const hasDashboardData = entries.length > 0 || resumeSessions.length > 0;
  const isNewUser = !hasDashboardData && !entriesUnavailable && !resumeUnavailable;
  const interviewingCount = entries.filter((entry) => entry.step === "INTERVIEWING").length;
  const recentEntries = entries.slice(0, 3);
  const recentResumeSessions = resumeSessions.slice(0, 3);
  const incompleteResume = resumeSessions.find(
    (session) =>
      session.status === "QUESTIONS_READY" &&
      session.answeredQuestionCount < session.totalQuestionCount
  );
  const focusHref = incompleteResume
    ? `/resume-analyzer/practice?sessionId=${incompleteResume.id}`
    : "/resume-analyzer";
  const today = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  return (
    <>
      {failedQueries.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/50 bg-destructive/5 px-4 py-3" role="alert">
          <span className="material-symbols-outlined text-xl text-destructive" aria-hidden="true">warning</span>
          <p className="text-sm text-destructive">일부 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
          <Button
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => failedQueries.forEach((query) => void query.refetch())}
          >
            다시 시도
          </Button>
        </div>
      )}

      <header>
        <h1 className="text-xl font-bold tracking-[-0.02em] text-foreground">{displayName}님, 안녕하세요</h1>
        <p className="mt-1 text-sm text-muted-foreground">{today}</p>
      </header>

      {isPending ? <DashboardSkeleton /> : (
      <section
        className={cn(
          "rounded-xl border p-5 sm:p-6",
          isNewUser ? "border-primary/20 bg-primary/[0.035]" : "border-border bg-card"
        )}
        aria-labelledby="next-action-title"
      >
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-muted-foreground">오늘의 다음 행동</p>
            <h2 id="next-action-title" className="mt-2 text-lg font-bold tracking-[-0.02em] text-foreground">
              {incompleteResume
                ? incompleteResume.title
                : isNewUser
                  ? "첫 번째 면접 준비를 시작하세요"
                  : "새로운 면접 준비를 시작하세요"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {incompleteResume
                ? `${incompleteResume.positionType ?? "포지션 미지정"} · 남은 질문 ${incompleteResume.totalQuestionCount - incompleteResume.answeredQuestionCount}개`
                : "이력서를 분석해 예상 질문을 만들고 답변 피드백까지 한 흐름으로 연습할 수 있어요."}
            </p>
          </div>
          <Link
            href={focusHref}
            className={cn(buttonVariants({ size: "lg" }), "min-h-11 w-full shrink-0 gap-1.5 sm:w-auto")}
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">play_circle</span>
            {incompleteResume ? "이어서 연습하기" : "면접 준비 시작하기"}
          </Link>
        </div>
      </section>
      )}

      {!isPending && hasDashboardData && (
        <>
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="활동 요약">
            <SummaryMetric label="총 지원" value={entriesUnavailable ? "–" : entries.length} />
            <SummaryMetric label="면접 진행" value={entriesUnavailable ? "–" : interviewingCount} />
            <SummaryMetric label="면접 세션" value={resumeUnavailable ? "–" : resumeSessions.length} />
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-label="최근 활동">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex min-h-14 items-center justify-between border-b border-border px-5">
                <h2 className="text-sm font-semibold text-foreground">최근 지원</h2>
                <Link href="/application-tracker" className="inline-flex min-h-11 items-center text-xs font-medium text-primary hover:underline">
                  전체 보기
                </Link>
              </div>
              {recentEntries.length > 0 ? (
                recentEntries.map((entry) => {
                  const color = stepColor(entry.step);
                  return (
                    <Link
                      key={entry.id}
                      href="/application-tracker"
                      className="flex min-h-16 items-center gap-3 border-b border-border px-5 py-3 last:border-b-0 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground">
                        {entry.companyName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">{entry.companyName}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{entry.position ?? "포지션 미지정"}</p>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold"
                        style={{ color, background: `color-mix(in oklab, ${color} 13%, transparent)` }}
                      >
                        {stepLabel(entry.step)}
                      </span>
                    </Link>
                  );
                })
              ) : (
                <p className="px-5 py-8 text-sm text-muted-foreground">
                  {entriesUnavailable ? "지원 기록을 불러오지 못했어요." : "최근 지원 기록이 없어요."}
                </p>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex min-h-14 items-center justify-between border-b border-border px-5">
                <h2 className="text-sm font-semibold text-foreground">최근 면접 연습</h2>
                <Link href="/resume-analyzer" className="inline-flex min-h-11 items-center text-xs font-medium text-primary hover:underline">
                  전체 보기
                </Link>
              </div>
              {recentResumeSessions.length > 0 ? (
                recentResumeSessions.map((session) => (
                  <ResumeSessionRow key={session.id} session={session} />
                ))
              ) : (
                <p className="px-5 py-8 text-sm text-muted-foreground">
                  {resumeUnavailable ? "면접 연습을 불러오지 못했어요." : "최근 면접 연습이 없어요."}
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
