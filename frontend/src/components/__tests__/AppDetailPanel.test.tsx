import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppDetailPanel } from "../AppDetailPanel";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => ({ user: { targetRoles: ["백엔드 개발자"] } }) }));
vi.mock("@/features/application-tracker/hooks/useRecruitmentEntries", () => ({
  useRecruitmentEntries: () => ({ data: [{ id: 1, companyName: "샘플커머스", position: "백엔드", step: "DOC_PASSED" }] }),
}));
vi.mock("@/features/study-quiz/hooks/useCsQuizSessions", () => ({ useCsQuizSessions: () => ({ data: [] }) }));
vi.mock("@/features/resume-analyzer/hooks/useResumeSessions", () => ({
  useResumeSessions: () => ({
    data: [{ id: 7, title: "백엔드 이력서", status: "QUESTIONS_READY", positionType: "BE", answeredQuestionCount: 2, totalQuestionCount: 5 }],
  }),
}));

afterEach(cleanup);

describe("AppDetailPanel", () => {
  it("본문의 다음 할 일을 반복하지 않고 바로가기만 보여 준다", () => {
    render(<AppDetailPanel />);

    expect(screen.getByRole("link", { name: /AI 비서/ })).toHaveAttribute("href", "/assistant");
    expect(screen.queryByText("백엔드 이력서")).not.toBeInTheDocument();
  });

  it("전형 단계를 지원 현황과 같은 이름으로 보여 준다", () => {
    render(<AppDetailPanel />);
    fireEvent.click(screen.getByRole("button", { name: "활동" }));

    expect(screen.getByText("서류 합격")).toBeInTheDocument();
  });
});
