import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CultureFitSession } from "../../api/types";
import { CultureFitView } from "../CultureFitView";

const mocks = vi.hoisted(() => ({
  feedback: vi.fn(),
}));

const session: CultureFitSession = {
  id: 1,
  companyName: "테스트 회사",
  status: "IN_PROGRESS",
  positionType: null,
  questionCount: 2,
  createdAt: null,
  completedAt: null,
  questions: [
    { id: 1, orderIndex: 1, badge: "협업", likelihood: 80, questionText: "첫 질문", intention: null, keywords: null, modelAnswer: null, answerText: "저장된 답변", feedbackStatus: "PENDING", feedback: null },
    { id: 2, orderIndex: 2, badge: "성장", likelihood: 70, questionText: "다음 질문", intention: null, keywords: null, modelAnswer: null, answerText: "저장된 답변", feedbackStatus: "PENDING", feedback: null },
  ],
};

vi.mock("../../hooks/useCultureFitSession", () => ({
  useCultureFitSessions: () => ({ data: [session], isLoading: false, isError: false }),
  useCultureFitSession: () => ({ data: session, isLoading: false, isError: false }),
  useScrapeCultureFitUrl: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useCreateCultureFitSession: () => ({ mutateAsync: vi.fn(), isPending: false, error: null }),
  useSubmitCultureFitAnswer: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useGenerateCultureFitFeedback: () => ({ mutateAsync: mocks.feedback, isPending: false }),
  useCompleteCultureFitSession: () => ({ mutate: vi.fn(), isPending: false, error: null }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CultureFitView", () => {
  it("피드백 실패를 해당 질문에 표시하고 재시도할 수 있다", async () => {
    mocks.feedback.mockRejectedValueOnce(new Error("AI 요청 실패")).mockResolvedValueOnce(undefined);
    render(<CultureFitView />);

    fireEvent.click(screen.getAllByRole("button", { name: /피드백 생성/ })[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent("AI 요청 실패");
    expect(screen.getByRole("alert")).toHaveTextContent("다시 시도하세요");

    fireEvent.click(screen.getAllByRole("button", { name: /피드백 생성/ })[0]);
    await waitFor(() => expect(mocks.feedback).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
