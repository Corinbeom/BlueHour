import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SunriseProgress } from "../Sunrise";

afterEach(cleanup);

describe("SunriseProgress", () => {
  it("진행 값을 보조 기술에 전달하고 그만큼 선을 채운다", () => {
    render(<SunriseProgress value={2} max={5} label="답변한 질문" />);

    const bar = screen.getByRole("progressbar", { name: "답변한 질문" });
    expect(bar).toHaveAttribute("aria-valuenow", "2");
    expect(bar).toHaveAttribute("aria-valuemax", "5");
    expect(bar.querySelector(".bg-primary")).toHaveStyle({ width: "40%" });
  });

  it("질문이 없으면 0에서 멈춘다", () => {
    render(<SunriseProgress value={0} max={0} label="답변한 질문" />);
    expect(screen.getByRole("progressbar").querySelector(".bg-primary")).toHaveStyle({ width: "0%" });
  });
});
