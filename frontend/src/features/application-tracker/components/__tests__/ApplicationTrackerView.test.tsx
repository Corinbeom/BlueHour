import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApplicationTrackerView } from "../ApplicationTrackerView";
import type { RecruitmentStep } from "../../api/types";

const mocks = vi.hoisted(() => ({
  step: "APPLIED" as RecruitmentStep,
  updateStep: vi.fn(),
}));

vi.mock("../../api/recruitmentEntryApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../api/recruitmentEntryApi")>()),
  updateRecruitmentEntryStep: mocks.updateStep,
}));

vi.mock("../../hooks/useRecruitmentEntries", () => ({
  useRecruitmentEntries: () => ({
    data: [{ id: 1, memberId: 1, companyName: "샘플커머스", position: "백엔드", step: mocks.step, platformType: "MANUAL", externalId: null, appliedDate: null }],
    isLoading: false,
    error: null,
  }),
}));
vi.mock("../../hooks/useRecruitmentEntryNotes", () => ({
  useRecruitmentEntryNotes: () => ({ data: [], isLoading: false, error: null }),
}));

afterEach(() => {
  cleanup();
  mocks.step = "APPLIED";
  mocks.updateStep.mockReset();
});

function dropCardOn(columnTitle: string) {
  const data = new Map<string, string>();
  const dataTransfer = {
    setData: (type: string, value: string) => data.set(type, value),
    getData: (type: string) => data.get(type) ?? "",
  };
  fireEvent.dragStart(screen.getByText("샘플커머스").closest("[draggable]")!, { dataTransfer });
  fireEvent.drop(screen.getByRole("region", { name: columnTitle }).lastElementChild!, { dataTransfer });
}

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

  it.each([
    ["최종 합격", "OFFERED"],
    ["불합격", "REJECTED"],
  ])("결과 칸에 놓고 %s을 고르면 %s로 저장한다", async (label, step) => {
    renderView();
    dropCardOn("결과");

    expect(await screen.findByRole("dialog", { name: "전형 결과 선택" })).toBeInTheDocument();
    expect(mocks.updateStep).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: label }));

    await waitFor(() => expect(mocks.updateStep).toHaveBeenCalledWith({ id: 1, step }));
    expect(mocks.updateStep).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each(["취소 버튼", "ESC"])("결과 선택을 %s로 닫으면 단계를 바꾸지 않는다", async (how) => {
    renderView();
    dropCardOn("결과");
    const dialog = await screen.findByRole("dialog", { name: "전형 결과 선택" });
    if (how === "ESC") fireEvent.keyDown(dialog, { key: "Escape" });
    else fireEvent.click(screen.getByRole("button", { name: "취소" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(mocks.updateStep).not.toHaveBeenCalled();
  });

  it.each([
    ["READY", "지원 완료"],
    ["TEST_PHASE", "전형 진행"],
    ["REJECTED", "결과"],
  ] as const)("%s 카드를 같은 칸(%s)에 다시 놓아도 단계를 바꾸지 않는다", async (step, column) => {
    mocks.step = step;
    renderView();
    dropCardOn(column);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(mocks.updateStep).not.toHaveBeenCalled();
  });

  it("모바일 단계 전환은 카드가 있는 단계부터 열고 고른 단계로 바뀐다", () => {
    mocks.step = "DOC_PASSED";
    renderView();
    expect(screen.getByRole("button", { name: /전형 진행/ })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: /결과/ }));
    expect(screen.getByRole("button", { name: /결과/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("region", { name: "전형 진행" })).toHaveClass("max-md:hidden");
    expect(screen.getByRole("region", { name: "결과" })).not.toHaveClass("max-md:hidden");
  });

  it("다른 진행 칸에 놓으면 선택 없이 바로 단계를 바꾼다", async () => {
    renderView();
    dropCardOn("전형 진행");

    await waitFor(() => expect(mocks.updateStep).toHaveBeenCalledWith({ id: 1, step: "DOC_PASSED" }));
  });
});
