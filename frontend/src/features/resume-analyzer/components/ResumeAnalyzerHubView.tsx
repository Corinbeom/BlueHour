"use client";

import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { isTechnicalTrack } from "@/features/member/roleCategory";
import { useResumeSessions } from "../hooks/useResumeSessions";
import { useDeleteResumeSession } from "../hooks/useResumeMutations";
import type { ResumeSession } from "../api/types";
import { positionLabel } from "../constants";
import { findSessionInProgress } from "../sessionProgress";
import { SessionProgress } from "./SessionProgress";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
        textColor: "text-amber-700 dark:text-amber-400",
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

const METHODS = [
  { href: "/resume-analyzer/match", title: "공고 매칭", icon: "contract_edit", description: "공고와 이력서를 대조해 보완할 키워드를 찾습니다.", input: "이력서 + 채용공고" },
  { href: "/resume-analyzer/practice", title: "텍스트 면접", icon: "edit_note", description: "맞춤 질문에 글로 답하고 답변마다 피드백을 받습니다.", input: "이력서" },
  { href: "/speech-interview", title: "스피치 면접", icon: "record_voice_over", description: "AI 면접관과 말하며 연습하고 음성 피드백을 받습니다.", input: "질문이 생성된 텍스트 세션 + 마이크" },
  { href: "/culture-fit", title: "컬처핏", icon: "diversity_3", description: "기업의 가치와 일하는 방식에 맞춰 답변을 준비합니다.", input: "기업 문화 자료 (공고 선택)" },
];

export function ResumeAnalyzerHubView() {
  const { data: sessions = [], isLoading, error } = useResumeSessions();
  const deleteSession = useDeleteResumeSession();
  const { user } = useAuth();
  const technicalTrack = isTechnicalTrack(user?.targetRoles);
  const inProgress = findSessionInProgress(sessions);
  const secondaryLinks = [
    ...(technicalTrack ? [{ href: "/study-quiz", title: "CS 퀴즈", description: "기술 면접 기본기를 주제별로 점검" }] : []),
    { href: "/resume-analyzer/report", title: "누적 리포트", description: "완료한 연습의 흐름과 다음 연습 확인" },
  ];

  function onDelete(e: React.MouseEvent, sessionId: number) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("이 세션을 삭제하시겠어요?")) return;
    deleteSession.mutate(sessionId);
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-foreground">면접 준비</h1>
        <p className="mt-1 text-sm text-muted-foreground">하던 연습을 이어가거나 새 연습을 시작하세요.</p>
      </header>

      {inProgress && (
        <section
          aria-labelledby="in-progress-title"
          className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-primary">진행 중인 연습</p>
            <h2 id="in-progress-title" className="mt-1.5 text-xl font-bold text-foreground">{inProgress.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {positionLabel(inProgress.positionType)} · {formatLastActivity(inProgress.lastAttemptAt ?? inProgress.createdAt)}
            </p>
            <SessionProgress
              answered={inProgress.answeredQuestionCount}
              total={inProgress.totalQuestionCount}
              className="mt-4 sm:max-w-sm"
            />
          </div>
          <Link
            href={`/resume-analyzer/practice?sessionId=${inProgress.id}`}
            className={cn(buttonVariants({ size: "lg" }), "min-h-11 shrink-0 gap-1.5 px-5")}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">play_circle</span>
            이어서 연습하기
          </Link>
        </section>
      )}

      <section aria-labelledby="methods-title" className="flex flex-col gap-3">
        <h2 id="methods-title" className="text-sm font-medium text-foreground">면접 준비 방식</h2>
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {METHODS.map((method) => (
            <Link
              key={method.href}
              href={method.href}
              className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 sm:px-5"
            >
              <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">{method.icon}</span>
              <span className="grid min-w-0 flex-1 gap-1 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center lg:gap-6">
                <span>
                  <span className="block text-base font-medium text-foreground">{method.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{method.description}</span>
                </span>
                <span className="text-xs leading-5 text-muted-foreground">
                  <span className="mr-2 font-medium text-foreground">필요</span>
                  <span>{method.input}</span>
                </span>
              </span>
              <span className="material-symbols-outlined text-[18px] text-muted-foreground" aria-hidden="true">arrow_forward</span>
            </Link>
          ))}
        </div>
      </section>

      <div className={cn("grid gap-3", secondaryLinks.length > 1 && "sm:grid-cols-2")}>
        {secondaryLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3.5 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:px-5"
          >
            <span>
              <span className="block text-sm font-medium text-foreground">{link.title}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{link.description}</span>
            </span>
            <span className="material-symbols-outlined text-[18px] text-muted-foreground" aria-hidden="true">arrow_forward</span>
          </Link>
        ))}
      </div>

      {/* ── Session list ─────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">세션 이력</span>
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
              className="text-sm font-medium text-primary hover:underline"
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
            <span className={cn("text-xs font-medium", cfg.textColor)}>{cfg.label}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${session.title} 삭제`}
            className="size-6 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 max-md:-m-2.5 max-md:size-11 max-md:opacity-100 pointer-coarse:opacity-100 hover:text-destructive"
            disabled={isDeleting}
            onClick={(e) => onDelete(e, session.id)}
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
          </Button>
        </div>

        {/* Title */}
        <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
          {session.title}
        </p>

        {/* Position badge */}
        <div className="mt-2 min-h-[22px]">
          {session.positionType && (
            <span className="rounded-md bg-muted px-2 py-0.5 tabular-nums text-xs font-medium text-muted-foreground">
              {positionLabel(session.positionType)}
            </span>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-[width] duration-300", cfg.barColor)}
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
