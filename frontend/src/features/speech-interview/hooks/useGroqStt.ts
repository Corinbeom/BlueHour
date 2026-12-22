"use client";

import { useCallback, useRef, useState } from "react";
import type { SpeechRecognitionHook } from "./useSpeechRecognition";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const INTERVAL_MS = 4000;

function detectMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) return "audio/webm;codecs=opus";
  if (MediaRecorder.isTypeSupported("audio/webm")) return "audio/webm";
  if (MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")) return "audio/ogg;codecs=opus";
  return "";
}

export function useGroqStt(): SpeechRecognitionHook {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSupported] = useState(() =>
    typeof navigator !== "undefined" &&
    typeof MediaRecorder !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const transcriptRef = useRef("");
  const generationRef = useRef(0);
  const requestIdRef = useRef(0);
  const appliedRequestIdRef = useRef(0);
  const pendingRef = useRef<Promise<string> | null>(null);
  const stopPromiseRef = useRef<Promise<string> | null>(null);
  const micRequestRef = useRef(0);

  const sendChunks = useCallback(async (): Promise<string> => {
    if (chunksRef.current.length === 0) return transcriptRef.current;
    const mimeType = mediaRecorderRef.current?.mimeType ?? "audio/webm";
    const blob = new Blob(chunksRef.current, { type: mimeType });
    if (blob.size < 100) return transcriptRef.current;
    const generation = generationRef.current;
    const requestId = ++requestIdRef.current;

    const formData = new FormData();
    formData.append("audio", blob, "audio.webm");

    const request = (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/stt/transcribe`, {
          method: "POST",
          credentials: "include",
          body: formData,
        });
        if (!res.ok) throw new Error("STT request failed");
        const json = await res.json();
        const text: string = json?.data?.text?.trim() ?? "";
        if (generation === generationRef.current && requestId >= appliedRequestIdRef.current) {
          appliedRequestIdRef.current = requestId;
          if (text) {
            transcriptRef.current = text;
            setTranscript(text);
            setErrorMessage("");
          } else if (!transcriptRef.current) {
            setErrorMessage("음성 인식에 실패했습니다. 마이크 상태를 확인한 뒤 다시 시도해 주세요.");
          }
        }
      } catch {
        if (generation === generationRef.current && requestId >= appliedRequestIdRef.current && !transcriptRef.current) {
          setErrorMessage("음성 인식에 실패했습니다. 마이크 상태를 확인한 뒤 다시 시도해 주세요.");
        }
      }
      return transcriptRef.current;
    })();
    pendingRef.current = request;
    return request;
  }, []);

  const start = useCallback(async () => {
    if (!isSupported) {
      setErrorMessage("이 브라우저에서는 마이크 녹음을 사용할 수 없습니다.");
      return;
    }
    if (mediaRecorderRef.current) return;
    const micRequest = ++micRequestRef.current;
    setErrorMessage("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (micRequest !== micRequestRef.current || mediaRecorderRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;

      const mimeType = detectMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      generationRef.current++;
      chunksRef.current = [];
      setErrorMessage("");

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.start(1000);
      intervalRef.current = setInterval(() => { void sendChunks(); }, INTERVAL_MS);
      setIsListening(true);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      mediaRecorderRef.current = null;
      setIsListening(false);
      setErrorMessage(
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "브라우저에서 마이크 접근을 허용한 뒤 다시 시작해 주세요."
          : "마이크를 시작하지 못했습니다. 입력 장치 연결을 확인해 주세요.",
      );
    }
  }, [isSupported, sendChunks]);

  const stop = useCallback((): Promise<string> => {
    micRequestRef.current++;
    if (stopPromiseRef.current) return stopPromiseRef.current;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      stopPromiseRef.current = new Promise<string>((resolve) => {
        recorder.onstop = () => {
          void sendChunks().then(resolve).finally(() => {
            streamRef.current?.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
            mediaRecorderRef.current = null;
            stopPromiseRef.current = null;
          });
        };
        recorder.stop();
      });
    } else {
      mediaRecorderRef.current = null;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      stopPromiseRef.current = pendingRef.current ?? Promise.resolve(transcriptRef.current);
      void stopPromiseRef.current.finally(() => { stopPromiseRef.current = null; });
    }

    setIsListening(false);
    return stopPromiseRef.current;
  }, [sendChunks]);

  const resetTranscript = useCallback(() => {
    generationRef.current++;
    chunksRef.current = [];
    transcriptRef.current = "";
    setTranscript("");
    setErrorMessage("");
  }, []);

  return {
    start,
    stop,
    isListening,
    isSupported,
    transcript,
    interimTranscript: "",
    errorMessage,
    resetTranscript,
  };
}
