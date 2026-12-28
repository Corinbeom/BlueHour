import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { streamAssistantChat } from "../../api/assistantApi";
import { useAssistantChat } from "../useAssistantChat";

vi.mock("../../api/assistantApi", () => ({ streamAssistantChat: vi.fn() }));

it("답이 중간에 끊기면 받은 글은 남기고 안내를 보여 준다", async () => {
  vi.mocked(streamAssistantChat).mockImplementation(async (_request, handlers) => {
    handlers.onToken("데이터를");
    handlers.onError("incomplete");
    handlers.onDone();
  });
  const { result } = renderHook(() => useAssistantChat());

  await act(() => result.current.sendMessage("질문"));

  expect(result.current.messages.at(-1)).toEqual({ role: "assistant", content: "데이터를" });
  expect(result.current.error).toBe("답변이 중간에 끊겼습니다. 다시 시도해 주세요.");
  expect(result.current.isStreaming).toBe(false);
});

it("다시 요청한 답이 오면 끊긴 글을 지우고 새 답만 보여 준다", async () => {
  vi.mocked(streamAssistantChat).mockImplementation(async (_request, handlers) => {
    handlers.onToken("데이터를");
    handlers.onReset();
    handlers.onToken("새 답");
    handlers.onDone();
  });
  const { result } = renderHook(() => useAssistantChat());

  await act(() => result.current.sendMessage("질문"));

  expect(result.current.messages).toEqual([
    { role: "user", content: "질문" },
    { role: "assistant", content: "새 답" },
  ]);
  expect(result.current.error).toBeNull();
});
