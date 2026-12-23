"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const ANSWER =
  "조회가 쓰기보다 9배 많아 캐시를 도입했습니다. TTL을 두고, 주문 상태가 바뀌면 이벤트로 캐시를 지웠습니다.";
const FEEDBACK = [
  { label: "잘한 점", tone: "text-emerald-300", text: "도입 이유를 조회 비율로 설명해 설득력이 있어요." },
  { label: "보완할 점", tone: "text-amber-300", text: "캐시가 내려갔을 때 어떻게 대응했는지 더해 보세요." },
];

const START_MS = 1600;
const TYPE_MS = 45;
/** 답변을 다 쓴 뒤 피드백이 하나씩 나오기까지의 글자 수 단위 대기 */
const FEEDBACK_AT = [ANSWER.length + 26, ANSWER.length + 44];
const LAST_TICK = FEEDBACK_AT[FEEDBACK_AT.length - 1];

/** 답변이 써지고 피드백이 돌아오는 과정을 한 번 보여주는 랜딩 미리보기 */
export function InterviewDemo() {
  const reducedMotion = useReducedMotion();
  const [playedTick, setTick] = useState(0);
  const tick = reducedMotion ? LAST_TICK : playedTick;

  useEffect(() => {
    if (reducedMotion) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        setTick((prev) => {
          if (prev + 1 >= LAST_TICK) clearInterval(interval);
          return Math.min(prev + 1, LAST_TICK);
        });
      }, TYPE_MS);
    }, START_MS);
    return () => {
      clearTimeout(start);
      clearInterval(interval);
    };
  }, [reducedMotion]);

  const typing = tick < ANSWER.length;
  const reading = !typing && tick < FEEDBACK_AT[0];

  // 아직 안 나온 글도 투명하게 두어 높이가 변하지 않고 화면 낭독기는 전체를 읽는다.
  return (
    <div className="w-full overflow-hidden rounded-xl border border-white/12 bg-[#0d1b30] text-left shadow-[0_24px_60px_rgba(4,10,20,0.45)]">
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-3">
        <span className="text-xs font-medium text-white/70">백엔드 이력서 · 텍스트 면접</span>
        <span className="text-xs tabular-nums text-white/60">질문 2 / 5</span>
      </div>
      <div className="grid sm:grid-cols-[1.35fr_1fr]">
        <div className="p-5 sm:p-7">
          <p className="text-xs font-medium text-blue-300">이력서에서 나온 질문</p>
          <p className="mt-2 text-lg font-bold leading-7 text-white sm:text-xl sm:leading-8">
            주문 서비스에 Redis 캐시를 도입한 이유와 무효화 전략을 설명해 주세요.
          </p>
          <p className="mt-5 text-xs text-white/60">내 답변</p>
          <p
            className={cn(
              "mt-2 rounded-lg border bg-white/[0.035] p-4 text-sm leading-6 text-white/80 transition-colors duration-300",
              typing ? "border-blue-400/50" : "border-white/10"
            )}
          >
            {ANSWER.slice(0, tick)}
            {typing && <span className="-mr-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-blue-300" aria-hidden="true" />}
            <span className="opacity-0">{ANSWER.slice(tick)}</span>
          </p>
        </div>
        <div className="relative border-t border-white/8 bg-white/[0.02] p-5 sm:border-l sm:border-t-0 sm:p-7">
          <p className="text-sm font-medium text-white">AI 피드백</p>
          <p
            className={cn("absolute mt-4 text-sm text-white/70 transition-opacity duration-200", reading ? "opacity-100" : "opacity-0")}
            aria-hidden="true"
          >
            답변을 읽고 있어요
          </p>
          {FEEDBACK.map((item, index) => (
            <div
              key={item.label}
              className={cn(
                "mt-4 transition-[opacity,transform] duration-500 ease-out",
                tick >= FEEDBACK_AT[index] ? "opacity-100" : "translate-y-2 opacity-0"
              )}
            >
              <p className={cn("text-xs font-medium", item.tone)}>{item.label}</p>
              <p className="mt-1.5 text-sm leading-6 text-white/75">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
