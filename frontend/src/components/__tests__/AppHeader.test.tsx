import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "../AppHeader";

const mocks = vi.hoisted(() => ({ logout: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }) }));
vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => ({ logout: mocks.logout }) }));

afterEach(cleanup);

describe("AppHeader", () => {
  it("모바일 계정 메뉴에서 프로필과 로그아웃을 제공한다", async () => {
    render(<AppHeader />);

    const trigger = screen.getByRole("button", { name: "계정 메뉴" });
    expect(trigger).toHaveClass("md:hidden");
    fireEvent.click(trigger);

    expect(await screen.findByRole("menuitem", { name: "프로필 관리" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "AI 비서" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("menuitem", { name: "로그아웃" }));
    expect(mocks.logout).toHaveBeenCalledOnce();
  });
});
