import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppFrame } from "../AppFrame";

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  pathname: vi.fn(() => "/dashboard"),
}));

const storage = new Map<string, string>();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
  usePathname: () => mocks.pathname(),
}));

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: 1, email: "user@example.com", displayName: "사용자" },
    isLoading: false,
    serverStatus: "ready",
    retryConnection: vi.fn(),
  }),
}));

vi.mock("../AppSidebar", () => ({ AppSidebar: () => <aside>사이드바</aside> }));
vi.mock("../AppBottomNav", () => ({ AppBottomNav: () => <nav>하단 내비게이션</nav> }));
vi.mock("../AppDetailPanel", () => ({ AppDetailPanel: () => <aside>상세 패널</aside> }));
vi.mock("../AppHeader", () => ({
  AppHeader: ({ detailOpen, onToggleDetail }: { detailOpen: boolean; onToggleDetail?: () => void }) => (
    onToggleDetail ? <button type="button" onClick={onToggleDetail}>{detailOpen ? "패널 숨기기" : "패널 보기"}</button> : null
  ),
}));

beforeEach(() => {
  mocks.pathname.mockReturnValue("/dashboard");
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      clear: () => storage.clear(),
      getItem: (key: string) => storage.get(key) ?? null,
      removeItem: (key: string) => storage.delete(key),
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
  localStorage.clear();
  vi.clearAllMocks();
});

afterEach(cleanup);

describe("AppFrame", () => {
  it("저장값이 없으면 기존처럼 상세 패널을 열고 토글 상태를 저장한다", async () => {
    render(<AppFrame><div>본문</div></AppFrame>);

    expect(screen.getByText("상세 패널")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "패널 숨기기" }));

    expect(screen.queryByText("상세 패널")).not.toBeInTheDocument();
    expect(localStorage.getItem("detailPanelOpen")).toBe("false");
  });

  it("저장된 열림 상태를 새 렌더에서 복원한다", async () => {
    localStorage.setItem("detailPanelOpen", "true");

    render(<AppFrame><div>본문</div></AppFrame>);

    await waitFor(() => expect(screen.getByText("상세 패널")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "패널 숨기기" }));
    expect(localStorage.getItem("detailPanelOpen")).toBe("false");
  });

  it("코치와 면접 준비 화면에서는 상세 패널을 숨긴다", () => {
    localStorage.setItem("detailPanelOpen", "true");
    mocks.pathname.mockReturnValue("/coach");
    const { rerender } = render(<AppFrame><div>코치 본문</div></AppFrame>);
    expect(screen.queryByText("상세 패널")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "패널 숨기기" })).not.toBeInTheDocument();

    mocks.pathname.mockReturnValue("/resume-analyzer");
    rerender(<AppFrame><div>면접 본문</div></AppFrame>);
    expect(screen.queryByText("상세 패널")).not.toBeInTheDocument();
  });
});
