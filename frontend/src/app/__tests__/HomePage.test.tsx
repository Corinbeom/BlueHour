import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "../page";

vi.mock("next/image", () => ({
  default: () => null,
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  useReducedMotion: () => true,
  useScroll: () => ({ scrollYProgress: 0 }),
  useTransform: (_value: unknown, _input: unknown, output: unknown[]) => output[0],
  motion: {
    div: ({ children, className, style, id, ref }: ComponentProps<"div"> & Record<string, unknown>) => (
      <div ref={ref} id={id} className={className} style={style}>{children}</div>
    ),
    article: ({ children, className }: ComponentProps<"article"> & Record<string, unknown>) => (
      <article className={className}>{children}</article>
    ),
  },
}));

vi.mock("@vercel/analytics/react", () => ({ track: vi.fn() }));

afterEach(cleanup);

describe("Home", () => {
  it("대표 기능 3개와 로그인 CTA를 노출한다", () => {
    render(<Home />);

    expect(screen.getAllByRole("heading", { name: "AI 면접 준비" })).toHaveLength(2);
    expect(screen.getAllByRole("heading", { name: "CS 퀴즈" })).toHaveLength(2);
    expect(screen.getAllByRole("heading", { name: "지원 현황 관리" })).toHaveLength(2);
    expect(screen.getByRole("heading", { name: "스크롤하며 확인하는 BlueHour" })).toBeInTheDocument();

    const ctas = screen.getAllByRole("link", { name: /무료로 시작하기/ });
    expect(ctas).toHaveLength(3);
    ctas.forEach((cta) => expect(cta).toHaveAttribute("href", "/login"));
  });

  it("동작하지 않는 정책 링크를 노출하지 않는다", () => {
    render(<Home />);

    expect(screen.queryByRole("link", { name: "이용약관" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "개인정보처리방침" })).not.toBeInTheDocument();
  });
});
