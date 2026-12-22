import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "../page";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  replace: vi.fn(),
  retry: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
}));

vi.mock("next/image", () => ({
  default: () => null,
}));

vi.mock("@vercel/analytics/react", () => ({ track: vi.fn() }));
vi.mock("@/lib/api", () => ({ apiBaseUrl: () => "http://api.test" }));
vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => mocks.auth() }));

afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockReturnValue({
    user: null,
    isLoading: true,
    serverStatus: "checking",
    retryConnection: mocks.retry,
  });
});

describe("LoginPage", () => {
  it("서버 확인 중에는 카드 안에 진행 상태를 표시하고 로그인을 비활성화한다", () => {
    render(<LoginPage />);

    expect(screen.getByText("서버 연결을 확인하고 있어요")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Google로 로그인" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "카카오로 로그인" })).toBeDisabled();
  });

  it("워밍업 상태를 카드 안에 표시한다", () => {
    mocks.auth.mockReturnValue({
      user: null,
      isLoading: true,
      serverStatus: "warming",
      retryConnection: mocks.retry,
    });

    render(<LoginPage />);

    expect(screen.getByText("서버가 시작되고 있어요")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Google로 로그인" })).toBeDisabled();
  });

  it("연결 실패 시 다시 연결할 수 있다", () => {
    mocks.auth.mockReturnValue({
      user: null,
      isLoading: false,
      serverStatus: "error",
      retryConnection: mocks.retry,
    });

    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: "다시 연결" }));

    expect(screen.getByRole("alert")).toHaveTextContent("서버에 연결할 수 없어요");
    expect(mocks.retry).toHaveBeenCalledOnce();
  });

  it("서버 준비 완료 시 OAuth 버튼을 활성화한다", () => {
    mocks.auth.mockReturnValue({
      user: null,
      isLoading: false,
      serverStatus: "ready",
      retryConnection: mocks.retry,
    });

    render(<LoginPage />);

    expect(screen.getByRole("button", { name: "Google로 로그인" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "카카오로 로그인" })).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("서버 준비 후 인증 확인 중에도 진행 상태를 유지한다", () => {
    mocks.auth.mockReturnValue({
      user: null,
      isLoading: true,
      serverStatus: "ready",
      retryConnection: mocks.retry,
    });

    render(<LoginPage />);

    expect(screen.getByText("로그인 상태를 확인하고 있어요")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Google로 로그인" })).toBeDisabled();
  });

  it("인증 사용자는 대시보드로 이동한다", async () => {
    mocks.auth.mockReturnValue({
      user: { id: 1, email: "user@example.com" },
      isLoading: false,
      serverStatus: "ready",
      retryConnection: mocks.retry,
    });

    render(<LoginPage />);

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/dashboard"));
  });
});
