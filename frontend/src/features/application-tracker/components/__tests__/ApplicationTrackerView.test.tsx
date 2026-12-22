import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApplicationTrackerView } from "../ApplicationTrackerView";

vi.mock("../../hooks/useRecruitmentEntries", () => ({
  useRecruitmentEntries: () => ({
    data: [{ id: 1, memberId: 1, companyName: "샘플커머스", position: "백엔드", step: "APPLIED", platformType: "MANUAL", externalId: null, appliedDate: null }],
    isLoading: false,
    error: null,
  }),
}));
vi.mock("../../hooks/useRecruitmentEntryNotes", () => ({
  useRecruitmentEntryNotes: () => ({ data: [], isLoading: false, error: null }),
}));

afterEach(cleanup);

function renderView() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ApplicationTrackerView />
    </QueryClientProvider>,
  );
}

describe("ApplicationTrackerView", () => {
  it("메모 버튼은 상세 창을 열고 메모 입력에 포커스한다", async () => {
    renderView();
    fireEvent.click(screen.getByRole("button", { name: "샘플커머스 메모" }));

    expect(await screen.findByRole("dialog", { name: "지원 상세" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: "새 메모" })).toHaveFocus());
  });

  it("상세 창은 포커스를 안으로 옮기고 ESC로 닫는다", async () => {
    renderView();
    fireEvent.click(screen.getByText("샘플커머스"));

    const dialog = await screen.findByRole("dialog", { name: "지원 상세" });
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("카드 안의 단계 선택에서 누른 키로는 상세 창이 열리지 않는다", () => {
    renderView();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
