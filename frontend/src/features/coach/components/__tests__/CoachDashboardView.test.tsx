import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoachDashboardView } from "../CoachDashboardView";
import type { CoachAnalysis, CoachSummary } from "../../api/types";

const mocks = vi.hoisted(() => ({
  summary: vi.fn(),
  analysis: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("../../hooks/useCoach", () => ({
  useCoachSummary: () => mocks.summary(),
  useCoachAnalysis: () => mocks.analysis(),
  useRefreshCoachAnalysis: () => mocks.refresh(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function summary(overrides: Partial<CoachSummary> = {}): CoachSummary {
  return {
    targetRoles: ["백엔드 개발자"],
    inferredFrom: "TARGET_ROLES",
    roleCategory: "DEVELOPER",
    technicalTrack: true,
    recruitment: {
      totalApplications: 1,
      statusBreakdown: { APPLIED: 1 },
      recentJdTitles: ["백엔드 개발자"],
    },
    resume: {
      uploadedCount: 1,
      lastAnalyzedAt: null,
    },
    interview: {
      totalSessions: 1,
      completedSessions: 1,
      averageTurns: 4,
    },
    quiz: {
      totalAttempts: 10,
      topicAccuracy: { OS: 0.4 },
      topicAttempts: { OS: 10 },
    },
    ...overrides,
  };
}

const analysis: CoachAnalysis = {
  score: 70,
  primary: "백엔드 개발자",
  strengths: ["지원 시작"],
  gaps: ["면접 부족"],
  plan: [{ d: 1, do: "이력서 보강" }],
  today: "이력서 보강",
  needsTargetRoles: false,
};

function mockCoach(data: CoachSummary) {
  mocks.summary.mockReturnValue({ data, isLoading: false, isError: false });
  mocks.analysis.mockReturnValue({ data: analysis, isLoading: false, isError: false });
  mocks.refresh.mockReturnValue({ mutate: vi.fn(), isPending: false });
}

describe("CoachDashboardView", () => {
  it("오늘 할 일과 판단 근거를 한 번씩 보여주고 점수와 통계를 숨긴다", () => {
    mockCoach(summary());

    render(<CoachDashboardView />);

    expect(screen.getAllByText("이력서 보강")).toHaveLength(2);
    expect(screen.getByText("지원 시작")).toBeInTheDocument();
    expect(screen.getByText("면접 부족")).toBeInTheDocument();
    expect(screen.getByText("이어서 할 일 · 3일 계획")).toBeInTheDocument();
    expect(screen.queryByText("준비도 점수")).not.toBeInTheDocument();
    expect(screen.queryByText("역량 레이더")).not.toBeInTheDocument();
    expect(screen.queryByText("활동 요약")).not.toBeInTheDocument();
    expect(screen.queryByText("액션 바로가기")).not.toBeInTheDocument();
  });

  it("활동이 없으면 직무 설정 한 가지만 안내한다", () => {
    mockCoach(summary({
      recruitment: { totalApplications: 0, statusBreakdown: {}, recentJdTitles: [] },
      resume: { uploadedCount: 0, lastAnalyzedAt: null },
      interview: { totalSessions: 0, completedSessions: 0, averageTurns: 0 },
      quiz: { totalAttempts: 0, topicAccuracy: {}, topicAttempts: {} },
    }));
    mocks.analysis.mockReturnValue({ data: { ...analysis, needsTargetRoles: true }, isLoading: false, isError: false });

    render(<CoachDashboardView />);

    expect(screen.getByRole("link", { name: /직무 설정하기/ })).toHaveAttribute("href", "/profile");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByText("3일 계획")).not.toBeInTheDocument();
  });

  it("직무가 있고 활동이 없으면 이력서 등록을 안내한다", () => {
    mockCoach(summary({
      recruitment: { totalApplications: 0, statusBreakdown: {}, recentJdTitles: [] },
      resume: { uploadedCount: 0, lastAnalyzedAt: null },
      interview: { totalSessions: 0, completedSessions: 0, averageTurns: 0 },
      quiz: { totalAttempts: 0, topicAccuracy: {}, topicAttempts: {} },
    }));
    render(<CoachDashboardView />);
    expect(screen.getByRole("link", { name: /이력서 등록하기/ })).toHaveAttribute("href", "/profile");
  });
});
