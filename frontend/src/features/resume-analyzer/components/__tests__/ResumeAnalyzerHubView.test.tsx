import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResumeAnalyzerHubView } from "../ResumeAnalyzerHubView";

vi.mock("../../hooks/useResumeSessions", () => ({
  useResumeSessions: () => ({ data: [], isLoading: false, error: null }),
}));
vi.mock("../../hooks/useResumeMutations", () => ({
  useDeleteResumeSession: () => ({ mutate: vi.fn(), isPending: false }),
}));

afterEach(cleanup);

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
});
