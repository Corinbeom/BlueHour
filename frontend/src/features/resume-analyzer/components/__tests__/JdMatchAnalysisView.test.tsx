import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { JdMatchAnalysis } from "../../api/types";
import { JdMatchAnalysisView } from "../JdMatchAnalysisView";

const mocks = vi.hoisted(() => ({ result: null as JdMatchAnalysis | null }));

vi.mock("@/features/profile/hooks/useResumeFiles", () => ({
  useResumeFiles: () => ({ data: [] }),
}));
vi.mock("../../hooks/useJdMatchAnalysis", () => ({
  useJdMatchAnalysis: () => ({ data: mocks.result, mutate: vi.fn(), isPending: false, isError: false }),
}));

afterEach(() => {
  cleanup();
  mocks.result = null;
});

describe("JdMatchAnalysisView", () => {
  it("이력서가 없으면 등록 경로를 안내한다", () => {
    render(<JdMatchAnalysisView />);
    expect(screen.getByRole("link", { name: "이력서 등록하기" })).toHaveAttribute("href", "/profile");
  });

  it("분석 후 결과와 보완 키워드를 먼저 보여준다", () => {
    mocks.result = {
      matchRate: 72,
      summary: "핵심 역량이 일부 맞습니다.",
      missingKeywords: [{ keyword: "운영 경험", importance: "HIGH", suggestion: "성과를 추가하세요." }],
      matchedKeywords: [{ keyword: "React", category: "기술" }],
      recommendations: [],
    };
    render(<JdMatchAnalysisView />);

    const result = screen.getByRole("region", { name: "공고 매칭 결과" });
    const formTitle = screen.getByRole("heading", { name: "다른 공고 분석하기" });
    expect(result.compareDocumentPosition(formTitle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const missing = screen.getByRole("heading", { name: "보완 필요 키워드" });
    const matched = screen.getByRole("heading", { name: "매칭 키워드" });
    expect(missing.compareDocumentPosition(matched) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText("운영 경험")).toBeInTheDocument();
  });
});
