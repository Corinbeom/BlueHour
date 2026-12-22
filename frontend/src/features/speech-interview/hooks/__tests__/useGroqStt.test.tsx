import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useGroqStt } from "../useGroqStt";

const originalMediaDevices = navigator.mediaDevices;

class FakeMediaRecorder {
  static isTypeSupported() { return true; }
  mimeType = "audio/webm";
  state: "inactive" | "recording" = "inactive";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start() { this.state = "recording"; }
  stop() {
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob(["recorded speech".repeat(20)]) });
    this.onstop?.();
  }
}

afterEach(() => {
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useGroqStt", () => {
  it("마이크 연결 실패를 알리고 같은 질문에서 다시 연결할 수 있다", async () => {
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    const getUserMedia = vi.fn().mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    const { result, unmount } = renderHook(() => useGroqStt());

    await act(async () => { await result.current.start(); });
    expect(result.current.isListening).toBe(false);
    expect(result.current.isSupported).toBe(true);
    expect(result.current.errorMessage).toContain("마이크 접근을 허용");

    const stopTrack = vi.fn();
    getUserMedia.mockResolvedValueOnce({ getTracks: () => [{ stop: stopTrack }] });
    await act(async () => { await result.current.start(); });
    expect(result.current.isListening).toBe(true);
    expect(result.current.errorMessage).toBe("");

    await act(async () => { await result.current.stop(); });
    expect(stopTrack).toHaveBeenCalled();
    unmount();
  });

  it("마지막 음성 인식이 끝난 뒤 최종 답변을 반환한다", async () => {
    vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: vi.fn() }] }) },
    });
    let finishRequest!: (value: unknown) => void;
    const response = new Promise((resolve) => { finishRequest = resolve; });
    const fetchMock = vi.fn().mockReturnValue(response);
    vi.stubGlobal("fetch", fetchMock);
    const { result, unmount } = renderHook(() => useGroqStt());

    await act(async () => { await result.current.start(); });
    let finalAnswer = "";
    await act(async () => {
      const stopping = result.current.stop().then((text) => { finalAnswer = text; });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(finalAnswer).toBe("");
      finishRequest({ ok: true, json: async () => ({ data: { text: "마지막 답변입니다" } }) });
      await stopping;
    });

    expect(finalAnswer).toBe("마지막 답변입니다");
    expect(result.current.transcript).toBe(finalAnswer);
    unmount();
  });
});
