import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageBubble } from "../MessageBubble";

describe("MessageBubble", () => {
  it("AI 답변의 제목, 목록, 굵은 글씨를 마크다운으로 보여 준다", () => {
    render(
      <MessageBubble
        message={{ role: "assistant", content: "### 이번 주 계획\n\n* **이력서** 수정\n* 면접 연습" }}
      />,
    );

    expect(screen.getByRole("heading", { name: "이번 주 계획" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("이력서").tagName).toBe("STRONG");
  });

  it("괄호 뒤에 한글이 붙어도 굵게 표시하고 범위의 물결표는 그대로 둔다", () => {
    const { container } = render(
      <MessageBubble
        message={{ role: "assistant", content: "**195일 전(약 6개월 전)**에 분석했습니다. 1~2개를 골라 3~4일 연습하세요." }}
      />,
    );

    expect(screen.getByText("195일 전(약 6개월 전)").tagName).toBe("STRONG");
    expect(container).toHaveTextContent("1~2개를 골라 3~4일 연습하세요.");
    expect(container.querySelector("del")).toBeNull();
  });

  it("AI 답변의 HTML과 외부 이미지를 화면 요소로 만들지 않는다", () => {
    const { container } = render(
      <MessageBubble
        message={{ role: "assistant", content: "<script>alert(1)</script>\n\n![추적](https://example.com/a.png)\n\n[링크](javascript:alert(1))" }}
      />,
    );

    expect(container.querySelector("script, img")).toBeNull();
    expect(screen.getByText("링크")).not.toHaveAttribute("href", expect.stringContaining("javascript"));
  });

  it("사용자가 입력한 글은 바꾸지 않는다", () => {
    render(<MessageBubble message={{ role: "user", content: "**그대로** 보여 줘" }} />);

    expect(screen.getByText("**그대로** 보여 줘")).toBeInTheDocument();
  });
});
