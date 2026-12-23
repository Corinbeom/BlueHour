"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { CsQuizSession } from "@/features/study-quiz/api/types";
import type { ResumeSession } from "@/features/resume-analyzer/api/types";
import { TOPICS } from "@/features/study-quiz/constants";
import { useCsQuizStats } from "@/features/study-quiz/hooks/useCsQuizStats";
import { cn } from "@/lib/utils";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

interface LearningInsightsProps {
  quizSessions: CsQuizSession[];
  resumeSessions: ResumeSession[];
  weakestTopic?: string;
}

export function LearningInsights({ quizSessions, resumeSessions, weakestTopic }: LearningInsightsProps) {
  const { data: stats } = useCsQuizStats();
  const hasStats = stats != null && stats.totalAttempts > 0;

  if (quizSessions.length === 0 && resumeSessions.length === 0) return null;

  return (
    <div className={cn("grid items-start gap-4", hasStats && "lg:grid-cols-[1.4fr_1fr]")}>
      {hasStats && <TopicAccuracyList accuracies={stats.topicAccuracies} weakestTopic={weakestTopic} />}
      <WeeklyActivity quizSessions={quizSessions} resumeSessions={resumeSessions} />
    </div>
  );
}

function TopicAccuracyList({
  accuracies,
  weakestTopic,
}: {
  accuracies: { topic: string; totalAttempts: number; accuracy: number }[];
  weakestTopic?: string;
}) {
  const byTopic = new Map(accuracies.filter((a) => a.totalAttempts > 0).map((a) => [a.topic, a]));
  const solved = TOPICS.flatMap((t) => {
    const stat = byTopic.get(t.id);
    return stat ? [{ ...t, attempts: stat.totalAttempts, percent: Math.round(stat.accuracy * 100) }] : [];
  }).sort((a, b) => a.percent - b.percent);
  const unsolved = TOPICS.filter((t) => !byTopic.has(t.id));

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-bold text-foreground">토픽별 정답률</h2>
      <p className="mt-1 text-xs text-muted-foreground">낮은 순서예요. 토픽을 누르면 바로 풀 수 있어요</p>
      <ul className="mt-3">
        {solved.map((t) => (
          <li key={t.id}>
            <Link
              href={`/study-quiz/practice?topic=${t.id}`}
              className="-mx-2 grid min-h-11 grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 rounded-lg px-2 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-sm text-foreground">{t.label}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <span
                  className={cn("block h-full rounded-full", t.id === weakestTopic ? "bg-primary" : "bg-muted-foreground/40")}
                  style={{ width: `${t.percent}%` }}
                />
              </span>
              <span
                className={cn(
                  "text-right text-sm tabular-nums",
                  t.id === weakestTopic ? "font-bold text-primary" : "text-foreground"
                )}
              >
                {t.percent}%
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {unsolved.length > 0 && (
        <div className="mt-3 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">아직 안 풀어본 토픽</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {unsolved.map((t) => (
              <Link
                key={t.id}
                href={`/study-quiz/practice?topic=${t.id}`}
                className="inline-flex min-h-9 items-center rounded-lg border border-border px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted max-md:min-h-11"
              >
                {t.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function countOn(day: Date, sessions: { createdAt: string }[]) {
  const key = day.toDateString();
  return sessions.filter((s) => new Date(s.createdAt).toDateString() === key).length;
}

function WeeklyActivity({ quizSessions, resumeSessions }: Omit<LearningInsightsProps, "weakestTopic">) {
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return { date, quiz: countOn(date, quizSessions), interview: countOn(date, resumeSessions) };
      }),
    [quizSessions, resumeSessions]
  );

  const streak = useMemo(() => {
    const active = new Set(
      [...quizSessions, ...resumeSessions].map((s) => new Date(s.createdAt).toDateString())
    );
    const d = new Date();
    // 오늘 아직 안 했어도 어제까지의 연속 기록은 유지한다.
    if (!active.has(d.toDateString())) d.setDate(d.getDate() - 1);
    let count = 0;
    while (active.has(d.toDateString())) {
      count++;
      d.setDate(d.getDate() - 1);
    }
    return count;
  }, [quizSessions, resumeSessions]);

  const total = days.reduce((sum, d) => sum + d.quiz + d.interview, 0);
  const max = Math.max(1, ...days.map((d) => d.quiz + d.interview));

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-bold text-foreground">최근 7일</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {total}번 연습했어요{streak > 1 && ` · ${streak}일 연속`}
      </p>
      <ol className="mt-5 flex gap-2">
        {days.map(({ date, quiz, interview }, i) => {
          const count = quiz + interview;
          const isToday = i === days.length - 1;
          return (
            <li key={date.toDateString()} className="relative flex flex-1 flex-col items-center gap-1.5">
              <span className="sr-only">
                {date.getMonth() + 1}월 {date.getDate()}일, CS 퀴즈 {quiz}번, 면접 연습 {interview}번
              </span>
              <div className="flex h-28 w-full flex-col items-center justify-end gap-1" aria-hidden="true">
                {count > 0 && <span className="text-xs tabular-nums text-foreground">{count}</span>}
                <div
                  className="flex w-full max-w-7 flex-col justify-end gap-0.5"
                  style={{ height: count > 0 ? `${(count / max) * 78}%` : "4px" }}
                >
                  {count === 0 && <div className="h-1 rounded-sm bg-muted" />}
                  {interview > 0 && <div className="rounded-sm bg-primary/35" style={{ flexGrow: interview }} />}
                  {quiz > 0 && <div className="rounded-sm bg-primary" style={{ flexGrow: quiz }} />}
                </div>
              </div>
              <span
                className={cn("text-xs", isToday ? "font-bold text-foreground" : "text-muted-foreground")}
                aria-hidden="true"
              >
                {isToday ? "오늘" : DAY_LABELS[date.getDay()]}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex gap-4 text-xs text-muted-foreground" aria-hidden="true">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-primary" />CS 퀴즈</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm bg-primary/35" />면접 연습</span>
      </div>
    </section>
  );
}
