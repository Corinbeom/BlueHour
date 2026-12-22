import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardView } from "../DashboardView";
import type { RecruitmentEntry } from "@/features/application-tracker/api/types";
import type { ResumeSession, ResumeSessionStatus } from "@/features/resume-analyzer/api/types";

const mocks = vi.hoisted(() => ({
  entries: vi.fn(),
  quizzes: vi.fn(),
  resumes: vi.fn(),
}));

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({
    user: {
      id: 1,
      email: "blue@example.com",
      displayName: "블루",
      photoUrl: null,
      onboardingCompleted: true,
      targetRoles: ["백엔드 개발자"],
    },
  }),
}));

vi.mock("@/features/application-tracker/hooks/useRecruitmentEntries", () => ({
  useRecruitmentEntries: () => mocks.entries(),
}));
vi.mock("@/features/study-quiz/hooks/useCsQuizSessions", () => ({
  useCsQuizSessions: () => mocks.quizzes(),
}));
vi.mock("@/features/resume-analyzer/hooks/useResumeSessions", () => ({
  useResumeSessions: () => mocks.resumes(),
}));

function entry(id: number, step: RecruitmentEntry["step"] = "APPLIED"): RecruitmentEntry {
  return {
    id,
    memberId: 1,
    companyName: `회사 ${id}`,
    position: "백엔드 개발자",
    step,
    platformType: "MANUAL",
    externalId: null,
  };
}

function session(
  id: number,
  status: ResumeSessionStatus = "COMPLETED",
  answeredQuestionCount = 5,
  totalQuestionCount = 5
): ResumeSession {
  return {
    id,
    title: `면접 세션 ${id}`,
    positionType: "BACKEND",
    portfolioUrl: null,
    status,
    questions: [],
    totalQuestionCount,
    answeredQuestionCount,
    lastAttemptAt: null,
    createdAt: "2026-08-19T00:00:00Z",
    updatedAt: "2026-08-19T00:00:00Z",
    completedAt: status === "COMPLETED" ? "2026-08-19T00:00:00Z" : null,
    hasReport: status === "COMPLETED",
  };
}

beforeEach(() => {
  mocks.entries.mockReturnValue({ data: [], error: null });
  mocks.quizzes.mockReturnValue({ data: [], error: null });
  mocks.resumes.mockReturnValue({ data: [], error: null });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("DashboardView", () => {
  it("데이터가 없으면 하나의 첫 단계 안내만 표시한다", () => {
    render(<DashboardView />);

    expect(screen.getByRole("heading", { name: "첫 번째 면접 준비를 시작하세요" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /면접 준비 시작하기/ })).toHaveAttribute("href", "/resume-analyzer");
    expect(screen.queryByLabelText("활동 요약")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "최근 지원" })).not.toBeInTheDocument();
  });

  it("데이터가 있으면 3개 지표와 최근 항목을 최대 3개씩 표시한다", () => {
    mocks.entries.mockReturnValue({
      data: [entry(1, "INTERVIEWING"), entry(2), entry(3), entry(4)],
      error: null,
    });
    mocks.resumes.mockReturnValue({
      data: [session(1), session(2), session(3), session(4)],
      error: null,
    });

    render(<DashboardView />);

    const summary = screen.getByLabelText("활동 요약");
    expect(within(summary).getByText("총 지원")).toBeInTheDocument();
    expect(within(summary).getByText("면접 진행")).toBeInTheDocument();
    expect(within(summary).getByText("면접 세션")).toBeInTheDocument();
    expect(screen.getByText("회사 3")).toBeInTheDocument();
    expect(screen.queryByText("회사 4")).not.toBeInTheDocument();
    expect(screen.getByText("면접 세션 3")).toBeInTheDocument();
    expect(screen.queryByText("면접 세션 4")).not.toBeInTheDocument();
  });

  it("데이터 오류 배너를 유지한다", () => {
    mocks.entries.mockReturnValue({ data: [], error: new Error("failed") });

    render(<DashboardView />);

    expect(screen.getByRole("alert")).toHaveTextContent("일부 데이터를 불러오지 못했습니다");
  });

  it.each(["entries", "resumes"] as const)("%s 로딩 중에는 신규 사용자 안내 대신 스켈레톤을 표시한다", (key) => {
    mocks[key].mockReturnValue({ data: undefined, error: null, isPending: true });

    render(<DashboardView />);

    expect(screen.getByRole("status", { name: "대시보드 불러오는 중" })).toBeInTheDocument();
    expect(screen.queryByText("첫 번째 면접 준비를 시작하세요")).not.toBeInTheDocument();
  });

  it("조회에 실패하면 신규 사용자로 안내하지 않고 실패한 조회만 다시 시도한다", () => {
    const refetchEntries = vi.fn();
    const refetchResumes = vi.fn();
    mocks.entries.mockReturnValue({ data: [], error: null, refetch: refetchEntries });
    mocks.resumes.mockReturnValue({ data: undefined, error: new Error("failed"), refetch: refetchResumes });

    render(<DashboardView />);

    expect(screen.queryByText("첫 번째 면접 준비를 시작하세요")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(refetchResumes).toHaveBeenCalledTimes(1);
    expect(refetchEntries).not.toHaveBeenCalled();
  });

  it("일부 조회만 실패하면 실패한 항목을 0건으로 표시하지 않는다", () => {
    mocks.entries.mockReturnValue({ data: undefined, error: new Error("failed"), refetch: vi.fn() });
    mocks.resumes.mockReturnValue({ data: [session(1)], error: null });

    render(<DashboardView />);

    expect(within(screen.getByLabelText("활동 요약")).getAllByText("–")).toHaveLength(2);
    expect(screen.getByText("지원 기록을 불러오지 못했어요.")).toBeInTheDocument();
    expect(screen.getByText("면접 세션 1")).toBeInTheDocument();
  });

  it("미완료 세션이 있으면 이어서 연습하는 링크를 제공한다", () => {
    mocks.resumes.mockReturnValue({
      data: [session(7, "QUESTIONS_READY", 2, 5)],
      error: null,
    });

    render(<DashboardView />);

    expect(screen.getByRole("link", { name: /이어서 연습하기/ })).toHaveAttribute(
      "href",
      "/resume-analyzer/practice?sessionId=7"
    );
    expect(screen.getByText(/남은 질문 3개/)).toBeInTheDocument();
  });
});
