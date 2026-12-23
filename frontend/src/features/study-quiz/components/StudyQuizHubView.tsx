"use client";

import { useState } from "react";
import Link from "next/link";
import { useCsQuizSessions } from "../hooks/useCsQuizSessions";
import { useDeleteCsQuizSession } from "../hooks/useCsQuizMutations";
import { useCsQuizStats } from "../hooks/useCsQuizStats";
import { TOPIC_LABEL, DIFFICULTY_META, findWeakestTopic } from "../constants";
import type { CsQuizSession } from "../api/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useResumeSessions } from "@/features/resume-analyzer/hooks/useResumeSessions";
import { LearningInsights } from "@/features/dashboard/components/LearningInsights";

/** 바로 풀 수 있는 세션은 표시하지 않고, 그렇지 않은 상태만 알린다. */
const STATUS_NOTE: Record<string, { label: string; className: string } | undefined> = {
  CREATED: { label: "생성 중", className: "text-amber-700 dark:text-amber-400" },
  FAILED: { label: "생성 실패", className: "text-destructive" },
};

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

const RECENT_COUNT = 5;

export function StudyQuizHubView() {
  const { data: sessions = [], isLoading, error } = useCsQuizSessions();
  const { data: resumeSessions = [] } = useResumeSessions();
  const [showAll, setShowAll] = useState(false);
  const deleteSession = useDeleteCsQuizSession();

  const { data: stats } = useCsQuizStats();
  const hasStats = stats != null && stats.totalAttempts > 0;
  const weakest = hasStats ? findWeakestTopic(stats.topicAccuracies) : null;

  function onDelete(sessionId: number) {
    if (!confirm("이 퀴즈를 삭제하시겠어요?")) return;
    deleteSession.mutate(sessionId);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Hero ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CS 퀴즈</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            객관식과 주관식으로 기본기를 점검하고 AI 피드백을 받아요
          </p>
        </div>
        <Link
          href="/study-quiz/practice"
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium transition-colors",
            weakest
              ? "border border-border bg-card text-foreground hover:bg-muted"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          )}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          새 퀴즈 만들기
        </Link>
      </div>

      {/* ── 다시 풀 토픽 ── */}
      {weakest && stats && (
        <section className="grid overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-[1fr_auto]">
          <div className="p-5 sm:p-6">
            <p className="text-sm font-medium text-primary">다시 풀면 좋은 토픽</p>
            <h2 className="mt-1.5 text-xl font-bold text-foreground">
              {TOPIC_LABEL[weakest.topic] ?? weakest.topic} 정답률이 {Math.round(weakest.accuracy * 100)}%예요
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              지금까지 {weakest.totalAttempts}번 풀어 {weakest.correctCount}번 맞혔어요
            </p>
            <Link
              href={`/study-quiz/practice?topic=${weakest.topic}`}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 max-sm:w-full"
            >
              {TOPIC_LABEL[weakest.topic] ?? weakest.topic} 퀴즈 풀기
            </Link>
          </div>
          <dl className="flex items-baseline gap-3 border-t border-border p-5 sm:min-w-44 sm:flex-col sm:justify-center sm:gap-1 sm:border-l sm:border-t-0 sm:p-6">
            <dt className="text-sm text-muted-foreground">전체 정답률</dt>
            <dd className="text-2xl font-bold tabular-nums text-foreground">{Math.round(stats.overallAccuracy * 100)}%</dd>
            <dd className="text-xs tabular-nums text-muted-foreground">
              {stats.totalAttempts}번 중 {stats.correctCount}번 정답
            </dd>
          </dl>
        </section>
      )}

      {/* ── Session list ── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">최근 퀴즈</h2>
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
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex h-[72px] flex-col justify-center gap-2 px-5">
                <div className="h-4 w-1/3 rounded bg-muted" />
                <div className="h-3 w-1/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-10 text-center">
            <span className="material-symbols-outlined text-4xl text-muted-foreground/40">
              quiz
            </span>
            <p className="text-sm text-muted-foreground">아직 퀴즈 기록이 없어요.</p>
            <Link
              href="/study-quiz/practice"
              className="text-sm font-medium text-primary hover:underline"
            >
              첫 퀴즈 시작하기
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {(showAll ? sessions : sessions.slice(0, RECENT_COUNT)).map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                onDelete={onDelete}
                isDeleting={deleteSession.isPending}
              />
            ))}
          </ul>
        )}
        {sessions.length > RECENT_COUNT && !showAll && (
          <Button variant="ghost" className="min-h-11 self-center px-4" onClick={() => setShowAll(true)}>
            {sessions.length - RECENT_COUNT}개 더 보기
          </Button>
        )}
      </div>

      <LearningInsights quizSessions={sessions} resumeSessions={resumeSessions} weakestTopic={weakest?.topic} />
    </div>
  );
}

function SessionRow({
  session,
  onDelete,
  isDeleting,
}: {
  session: CsQuizSession;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}) {
  const topics = Array.isArray(session.topics) ? session.topics : [];
  const difficulty = DIFFICULTY_META[session.difficulty]?.label;
  const note = STATUS_NOTE[session.status];
  const details = [
    // 제목에 토픽이 모두 들어 있으면 다시 쓰지 않는다.
    session.title !== topics.map((t) => TOPIC_LABEL[t] ?? t).join(" · ") &&
      topics.map((t) => TOPIC_LABEL[t] ?? t).join(", "),
    difficulty && `난이도 ${difficulty}`,
    `${session.questions.length}문항`,
  ].filter(Boolean);

  return (
    <li className="flex items-center gap-1 pr-2 transition-colors hover:bg-accent/30">
      <Link
        href={`/study-quiz/practice?sessionId=${session.id}`}
        className="flex min-h-[72px] min-w-0 flex-1 items-center gap-4 rounded-lg py-3 pl-5 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{session.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{details.join(" · ")}</p>
        </div>
        <div className="shrink-0 text-right text-xs">
          {note && <p className={cn("mb-0.5 font-medium", note.className)}>{note.label}</p>}
          <p className="text-muted-foreground">{formatLastActivity(session.updatedAt ?? session.createdAt)}</p>
        </div>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${session.title} 삭제`}
        className="size-11 text-muted-foreground hover:text-destructive"
        disabled={isDeleting}
        onClick={() => onDelete(session.id)}
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
      </Button>
    </li>
  );
}
