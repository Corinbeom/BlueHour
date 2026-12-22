import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InterviewReportView } from "../InterviewReportView";

const mocks = vi.hoisted(() => ({ stats: vi.fn() }));

vi.mock("../../hooks/useResumeInterviewStats", () => ({
  useResumeInterviewStats: () => mocks.stats(),
}));
vi.mock("../../hooks/useCoachingReport", () => ({
  useCoachingReport: () => ({ data: null, isLoading: false }),
}));
vi.mock("../../hooks/useResumeMutations", () => ({
  useGenerateCoachingReport: () => ({ data: undefined, isPending: false, isError: false, mutate: vi.fn() }),
}));

const EMPTY_MESSAGE = "아직 면접 연습 데이터가 없습니다.";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("InterviewReportView", () => {
  it("통계 조회에 실패하면 빈 상태 대신 오류와 다시 시도 버튼을 표시한다", () => {
    const refetch = vi.fn();
    mocks.stats.mockReturnValue({ data: undefined, isPending: false, isError: true, refetch });

    render(<InterviewReportView />);

    expect(screen.getByRole("alert")).toHaveTextContent("면접 연습 통계를 불러오지 못했습니다.");
    expect(screen.queryByText(EMPTY_MESSAGE)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("조회에 성공했지만 데이터가 없으면 빈 상태를 표시한다", () => {
    mocks.stats.mockReturnValue({
      data: { badgeStats: [], attemptedQuestions: 0 },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    });

    render(<InterviewReportView />);

    expect(screen.getByText(EMPTY_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
