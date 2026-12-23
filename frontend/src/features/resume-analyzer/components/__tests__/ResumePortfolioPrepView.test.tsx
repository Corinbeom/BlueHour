import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResumePortfolioPrepView } from "../ResumePortfolioPrepView";

const mocks = vi.hoisted(() => ({ session: null as unknown, complete: vi.fn() }));

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("sessionId=1") }));
vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => ({ user: { targetRoles: [] } }) }));
vi.mock("@/features/profile/hooks/useResumeFiles", () => ({ useResumeFiles: () => ({ data: [], isLoading: false }) }));
vi.mock("../../hooks/useResumeSession", () => ({
  useResumeSession: () => ({ data: mocks.session, isFetching: false }),
  useSessionReport: () => ({ data: null }),
}));
vi.mock("../../hooks/useResumeMutations", () => {
  const idle = () => ({ mutateAsync: vi.fn(), isPending: false, error: null });
  return {
    useCreateResumeSession: idle,
    useCreateResumeFeedback: idle,
    useCompleteResumeSession: () => ({ mutateAsync: mocks.complete, isPending: false }),
  };
});

vi.stubGlobal("localStorage", { getItem: () => "true", setItem: vi.fn() });

function renderSession(answered: boolean[]) {
  mocks.session = {
    id: 1,
    title: "백엔드 이력서",
    positionType: "BE",
    status: "QUESTIONS_READY",
    questions: answered.map((done, i) => ({
      id: i + 1,
      badge: `유형 ${i + 1}`,
      question: `질문 내용 ${i + 1}`,
      likelihood: 80,
      intention: "의도",
      keywords: "캐시",
      modelAnswer: null,
      maxAttempts: 3,
      attempts: done ? [{ id: i + 1, answerText: "답변", strengths: [], improvements: [], suggestedAnswer: "", followups: [] }] : [],
    })),
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ResumePortfolioPrepView />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ResumePortfolioPrepView", () => {
  it("이어서 열면 아직 답하지 않은 첫 질문을 보여준다", () => {
    renderSession([true, false, false]);
    expect(screen.getByText("질문 2 / 3")).toBeInTheDocument();
  });

  it("모두 답했으면 마지막 질문의 버튼으로 세션을 완료한다", () => {
    renderSession([true, true]);
    fireEvent.click(screen.getByRole("button", { name: "다음 질문 →" }));
    fireEvent.click(screen.getAllByRole("button", { name: /세션 완료/ }).at(-1)!);
    expect(mocks.complete).toHaveBeenCalledWith(1);
  });

  it("마지막 질문까지 왔지만 남은 질문이 있으면 그 질문으로 간다", () => {
    renderSession([true, false, true]);
    fireEvent.click(screen.getByRole("button", { name: /유형 3/ }));
    fireEvent.click(screen.getByRole("button", { name: "남은 질문 풀기" }));
    expect(screen.getByText("질문 2 / 3")).toBeInTheDocument();
    expect(mocks.complete).not.toHaveBeenCalled();
  });
});
