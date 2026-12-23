"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { isTechnicalTrack } from "@/features/member/roleCategory";
import { useRecruitmentEntries } from "@/features/application-tracker/hooks/useRecruitmentEntries";
import { stepColor, stepLabel } from "@/features/application-tracker/recruitmentStep";
import { useCsQuizSessions } from "@/features/study-quiz/hooks/useCsQuizSessions";
import { useResumeSessions } from "@/features/resume-analyzer/hooks/useResumeSessions";
import { cn } from "@/lib/utils";

// Hide panel on full-screen session pages
const SESSION_PATHS = ["/resume-analyzer/practice", "/study-quiz/practice"];

function ShortcutPanel() {
  const { user } = useAuth();
  const { data: entries = [] } = useRecruitmentEntries();

  const upcomingInterviews = entries.filter((e) => e.step === "INTERVIEWING").slice(0, 2);
  const technicalTrack = isTechnicalTrack(user?.targetRoles);
  const quickActions = [
    { icon: "support_agent", label: "AI 비서", href: "/assistant" },
    { icon: "upload_file", label: "이력서 분석 시작", href: "/resume-analyzer" },
    technicalTrack
      ? { icon: "code", label: "CS 퀴즈 세션", href: "/study-quiz" }
      : { icon: "folder_special", label: "포트폴리오/경험 정리", href: "/resume-analyzer/match" },
    { icon: "add_circle", label: "지원 현황 추가", href: "/application-tracker" },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Quick actions */}
      <div>
        <p className="mb-3 text-sm font-bold text-foreground">
          빠른 실행
        </p>
        <div className="flex flex-col gap-1.5">
          {quickActions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-border/80 hover:bg-accent hover:text-foreground"
            >
              <span className="material-symbols-outlined text-[18px]">{a.icon}</span>
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming interviews */}
      {upcomingInterviews.length > 0 && (
        <div>
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            면접 진행 중
          </p>
          <div className="flex flex-col gap-1.5">
            {upcomingInterviews.map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5"
              >
                <div
                  className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground"
                >
                  {e.companyName.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {e.companyName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {e.position ?? "포지션 미지정"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ActivityPanel() {
  const { user } = useAuth();
  const { data: resumeSessions = [] } = useResumeSessions();
  const { data: quizSessions = [] } = useCsQuizSessions();
  const { data: entries = [] } = useRecruitmentEntries();
  const technicalTrack = isTechnicalTrack(user?.targetRoles);

  const recentResume = resumeSessions.slice(0, 3);
  const recentEntries = entries.slice(0, 4);

  return (
    <div className="flex flex-col gap-5">
      {/* Recent resume sessions */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold text-foreground">
            최근 면접 세션
          </p>
          <Link href="/resume-analyzer" className="text-xs font-medium text-primary hover:underline">
            전체 보기
          </Link>
        </div>
        {recentResume.length === 0 ? (
          <p className="text-xs text-muted-foreground">세션이 없어요.</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {recentResume.map((s) => {
              const done = s.answeredQuestionCount;
              const total = s.totalQuestionCount;
              return (
                <Link
                  key={s.id}
                  href={`/resume-analyzer/practice?sessionId=${s.id}`}
                  className="rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:bg-accent/50"
                >
                  <p className="truncate text-sm font-medium text-foreground">
                    {s.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {s.positionType ?? "포지션 미지정"}
                    </span>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="text-xs text-muted-foreground">
                      {done}/{total}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent applications */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-bold text-foreground">
            최근 지원
          </p>
          <Link href="/application-tracker" className="text-xs font-medium text-primary hover:underline">
            전체 보기
          </Link>
        </div>
        {recentEntries.length === 0 ? (
          <p className="text-xs text-muted-foreground">지원 기록이 없어요.</p>
        ) : (
          <div className="flex flex-col">
            {recentEntries.map((e, i) => {
              const color = stepColor(e.step);
              return (
                <div
                  key={e.id}
                  className={cn(
                    "flex items-center gap-3 py-2.5",
                    i < recentEntries.length - 1 && "border-b border-border"
                  )}
                >
                  <div
                    className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground"
                  >
                    {e.companyName.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {e.companyName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {e.position ?? "포지션 미지정"}
                    </p>
                  </div>
                  <span
                    className="flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
                    style={{
                      color,
                      background: `color-mix(in oklab, ${color} 15%, transparent)`,
                    }}
                  >
                    {stepLabel(e.step)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CS Quiz stats */}
      {technicalTrack && quizSessions.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-bold text-foreground">
            퀴즈 현황
          </p>
          <div className="rounded-lg border border-border bg-card px-3 py-2.5">
            <p className="font-sans text-2xl font-bold">
              {quizSessions.length}
            </p>
            <p className="text-xs text-muted-foreground">총 세션 수</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function AppDetailPanel() {
  const pathname = usePathname();
  const [tab, setTab] = useState<"shortcuts" | "activity">("shortcuts");

  const isSessionPage = SESSION_PATHS.some((p) => pathname.startsWith(p));
  if (isSessionPage) return null;

  return (
    <aside className="hidden w-[300px] flex-shrink-0 flex-col border-l border-border bg-card xl:flex">
      {/* Tab bar */}
      <div className="flex gap-1.5 border-b border-border px-5 py-3.5">
        {(["shortcuts", "activity"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              tab === t
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t === "shortcuts" ? "바로가기" : "활동"}
          </button>
        ))}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
        {tab === "shortcuts" ? <ShortcutPanel /> : <ActivityPanel />}
      </div>
    </aside>
  );
}
