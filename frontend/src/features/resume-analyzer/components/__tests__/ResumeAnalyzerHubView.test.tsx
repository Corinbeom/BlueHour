import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResumeAnalyzerHubView } from "../ResumeAnalyzerHubView";

const mocks = vi.hoisted(() => ({ targetRoles: ["백엔드 개발자"], sessions: [] as unknown[] }));

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({ user: { targetRoles: mocks.targetRoles } }),
}));

vi.mock("../../hooks/useResumeSessions", () => ({
  useResumeSessions: () => ({ data: mocks.sessions, isLoading: false, error: null }),
}));
vi.mock("../../hooks/useResumeMutations", () => ({
  useDeleteResumeSession: () => ({ mutate: vi.fn(), isPending: false }),
}));

afterEach(() => {
  cleanup();
  mocks.sessions = [];
});

describe("ResumeAnalyzerHubView", () => {
  it("네 가지 방식을 같은 선택 영역에 보여주고 기록과 리포트를 뒤에 둔다", () => {
    render(<ResumeAnalyzerHubView />);

    const choices = within(screen.getByRole("region", { name: "면접 준비 방식" })).getAllByRole("link");
    expect(choices).toHaveLength(4);
    expect(choices.map((choice) => choice.getAttribute("href"))).toEqual([
      "/resume-analyzer/match",
      "/resume-analyzer/practice",
      "/speech-interview",
      "/culture-fit",
    ]);
    expect(screen.getByText("이력서 + 채용공고")).toBeInTheDocument();
    expect(screen.getByText("질문이 생성된 텍스트 세션 + 마이크")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /누적 리포트/ })).toHaveAttribute("href", "/resume-analyzer/report");
    expect(screen.getByText("세션 이력")).toBeInTheDocument();
  });

  it("CS 퀴즈 링크는 개발 직무에게만 보여준다", () => {
    mocks.targetRoles = ["백엔드 개발자"];
    render(<ResumeAnalyzerHubView />);
    expect(screen.getByRole("link", { name: /CS 퀴즈/ })).toHaveAttribute("href", "/study-quiz");
    cleanup();

    mocks.targetRoles = ["브랜드 디자이너"];
    render(<ResumeAnalyzerHubView />);
    expect(screen.queryByRole("link", { name: /CS 퀴즈/ })).not.toBeInTheDocument();
  });

  it("답하지 않은 질문이 남은 세션을 맨 위에서 이어갈 수 있다", () => {
    const base = { positionType: "BE", questions: [], totalQuestionCount: 5, lastAttemptAt: null, completedAt: null, createdAt: "2026-08-19T00:00:00Z" };
    mocks.sessions = [
      { ...base, id: 1, title: "끝낸 세션", status: "COMPLETED", answeredQuestionCount: 5 },
      { ...base, id: 2, title: "하던 세션", status: "QUESTIONS_READY", answeredQuestionCount: 2 },
    ];
    render(<ResumeAnalyzerHubView />);

    const current = within(screen.getByRole("region", { name: "하던 세션" }));
    expect(current.getByRole("link", { name: /이어서 연습하기/ })).toHaveAttribute("href", "/resume-analyzer/practice?sessionId=2");
    expect(current.getByRole("progressbar", { name: "답변한 질문" })).toHaveAttribute("aria-valuenow", "2");
  });

  it("진행 중인 세션이 없으면 이어하기 영역을 숨긴다", () => {
    render(<ResumeAnalyzerHubView />);
    expect(screen.queryByText("진행 중인 연습")).not.toBeInTheDocument();
  });
});
