"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { isTechnicalTrack } from "@/features/member/roleCategory";
import { useResumeSessions } from "../hooks/useResumeSessions";
import { useDeleteResumeSession } from "../hooks/useResumeMutations";
import type { ResumeSession } from "../api/types";
import { ALL_POSITIONS } from "../constants";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function positionLabel(type: string | null) {
  if (!type) return "미지정";
  return ALL_POSITIONS.find((p) => p.id === type)?.label ?? type;
}

type StatusConfig = {
  label: string;
  dotColor: string;
  barColor: string;
  textColor: string;
};

function statusConfig(status: string): StatusConfig {
  switch (status) {
    case "COMPLETED":
      return {
        label: "완료",
        dotColor: "bg-teal",
        barColor: "bg-teal",
        textColor: "text-teal",
      };
    case "QUESTIONS_READY":
      return {
        label: "연습 가능",
        dotColor: "bg-primary",
        barColor: "bg-primary",
        textColor: "text-primary",
      };
    case "CREATED":
      return {
        label: "생성 중",
        dotColor: "bg-amber-500",
        barColor: "bg-amber-500",
        textColor: "text-amber-600",
      };
    case "FAILED":
      return {
        label: "실패",
        dotColor: "bg-destructive",
        barColor: "bg-destructive",
        textColor: "text-destructive",
      };
    default:
      return {
        label: status,
        dotColor: "bg-muted-foreground/40",
        barColor: "bg-muted",
        textColor: "text-muted-foreground",
      };
  }
}

function formatLastActivity(isoString: string | null): string {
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

export function ResumeAnalyzerHubView() {
  const { data: sessions = [], isLoading, error } = useResumeSessions();
  const deleteSession = useDeleteResumeSession();
  const { user } = useAuth();
  const technicalTrack = isTechnicalTrack(user?.targetRoles);

  function onDelete(e: React.MouseEvent, sessionId: number) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("이 세션을 삭제하시겠어요?")) return;
    deleteSession.mutate(sessionId);
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-wide text-primary">CHOOSE YOUR PRACTICE</p>
        <h1 className="mt-1 text-2xl font-bold text-foreground">면접 준비</h1>
        <p className="mt-1 text-sm text-muted-foreground">필요한 자료와 연습 방식을 보고 지금 할 일을 선택하세요.</p>
      </header>

      <section aria-label="면접 준비 방식" className="grid gap-3 sm:grid-cols-2">
        {[
          { href: "/resume-analyzer/match", title: "공고 매칭", icon: "contract_edit", tone: "teal", description: "공고와 이력서를 대조해 지원 전에 보완할 내용을 찾습니다.", input: "이력서 + 채용공고", output: "핵심 매칭 결과 · 보완 키워드" },
          { href: "/resume-analyzer/practice", title: "텍스트 면접", icon: "edit_note", tone: "violet", description: "질문에 글로 답하고 표현과 내용에 대한 피드백을 받습니다.", input: "이력서", output: "맞춤 질문 · 답변별 피드백" },
          { href: "/speech-interview", title: "스피치 면접", icon: "record_voice_over", tone: "blue", description: "AI 면접관과 실제로 말하며 답변을 연습합니다.", input: "질문이 생성된 텍스트 세션 + 마이크", output: "대화 기록 · 음성 피드백" },
          { href: "/culture-fit", title: "컬처핏", icon: "diversity_3", tone: "amber", description: "기업의 가치와 일하는 방식에 맞춰 답변을 준비합니다.", input: "기업 문화 자료 (공고 선택)", output: "문화 질문 · 답변 피드백" },
        ].map((method) => (
          <Link key={method.href} href={method.href} className={cn(
            "group flex min-h-56 flex-col rounded-2xl border bg-card p-5 transition-colors hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2",
            method.tone === "teal" && "border-teal/30 focus-visible:ring-teal",
            method.tone === "violet" && "border-violet-500/30 focus-visible:ring-violet-500",
            method.tone === "blue" && "border-blue-500/30 focus-visible:ring-blue-500",
            method.tone === "amber" && "border-amber-500/30 focus-visible:ring-amber-500",
          )}>
            <div className="flex items-center justify-between">
              <span className={cn("material-symbols-outlined rounded-xl p-2.5 text-2xl",
                method.tone === "teal" && "bg-teal/10 text-teal",
                method.tone === "violet" && "bg-violet-500/10 text-violet-600",
                method.tone === "blue" && "bg-blue-500/10 text-blue-500",
                method.tone === "amber" && "bg-amber-500/10 text-amber-600",
              )}>{method.icon}</span>
              <span className="material-symbols-outlined text-lg text-muted-foreground transition-transform group-hover:translate-x-1">arrow_forward</span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-foreground">{method.title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{method.description}</p>
            <dl className="mt-auto space-y-1 border-t border-border pt-3 text-xs leading-5">
              <div className="flex gap-2"><dt className="w-10 shrink-0 font-semibold text-foreground">필요</dt><dd className="text-muted-foreground">{method.input}</dd></div>
              <div className="flex gap-2"><dt className="w-10 shrink-0 font-semibold text-foreground">결과</dt><dd className="text-muted-foreground">{method.output}</dd></div>
            </dl>
          </Link>
        ))}
      </section>

      {technicalTrack && (
        <Link href="/study-quiz" className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4 text-sm font-semibold text-foreground hover:bg-accent/40">
          <span>CS 퀴즈 <span className="ml-2 font-normal text-muted-foreground">기술 면접에 필요한 기본기를 주제별로 점검하세요</span></span>
          <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</span>
        </Link>
      )}

      <Link href="/resume-analyzer/report" className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4 text-sm font-semibold text-foreground hover:bg-accent/40">
        <span>누적 리포트 <span className="ml-2 font-normal text-muted-foreground">완료한 연습의 흐름과 다음 연습을 확인하세요</span></span>
        <span className="material-symbols-outlined text-lg">arrow_forward</span>
      </Link>

      {/* ── Session list ─────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">세션 이력</span>
          {sessions.length > 0 && (
            <span className="text-xs text-muted-foreground">{sessions.length}개</span>
          )}
        </div>

        {error ? (
          <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
            <span className="material-symbols-outlined text-destructive">error</span>
            <p className="text-sm text-destructive">
              세션 목록을 불러오지 못했습니다.{" "}
              {error instanceof Error ? error.message : ""}
            </p>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-xl border border-border bg-card p-4"
              >
                <div className="h-3 w-1/2 rounded bg-muted" />
                <div className="mt-3 h-4 w-3/4 rounded bg-muted" />
                <div className="mt-4 h-1 w-full rounded-full bg-muted" />
                <div className="mt-4 h-px w-full bg-muted" />
                <div className="mt-3 h-3 w-1/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-10 text-center">
            <span className="material-symbols-outlined text-4xl text-muted-foreground/40">
              description
            </span>
            <p className="text-sm text-muted-foreground">아직 면접 연습 기록이 없어요.</p>
            <Link
              href="/resume-analyzer/practice"
              className="text-sm font-semibold text-primary hover:underline"
            >
              첫 세션 시작하기
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onDelete={onDelete}
                isDeleting={deleteSession.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SessionCard({
  session,
  onDelete,
  isDeleting,
}: {
  session: ResumeSession;
  onDelete: (e: React.MouseEvent, id: number) => void;
  isDeleting: boolean;
}) {
  const total = session.totalQuestionCount ?? session.questions.length;
  const answered = session.answeredQuestionCount ?? 0;
  const progressPercent = total > 0 ? (answered / total) * 100 : 0;
  const lastActivityLabel = formatLastActivity(
    session.lastAttemptAt ?? session.completedAt ?? session.createdAt
  );
  const cfg = statusConfig(session.status);

  return (
    <Link
      href={`/resume-analyzer/practice?sessionId=${session.id}`}
      className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      <div
        className={cn(
          "flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/30"
        )}
      >
        {/* Status row */}
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className={cn("size-1.5 rounded-full", cfg.dotColor)} />
            <span className={cn("text-xs font-semibold", cfg.textColor)}>{cfg.label}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-6 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
            disabled={isDeleting}
            onClick={(e) => onDelete(e, session.id)}
          >
            <span className="material-symbols-outlined text-sm">delete</span>
          </Button>
        </div>

        {/* Title */}
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
          {session.title}
        </p>

        {/* Position badge */}
        <div className="mt-2 min-h-[22px]">
          {session.positionType && (
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
              {positionLabel(session.positionType)}
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-all duration-300", cfg.barColor)}
              style={{ width: `${Math.max(progressPercent, answered > 0 ? 3 : 0)}%` }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3 mt-3">
          <span className="text-xs tabular-nums text-muted-foreground">{answered}/{total} 답변</span>
          <span className="text-xs text-muted-foreground">{lastActivityLabel}</span>
        </div>
      </div>
    </Link>
  );
}
