"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { track } from "@vercel/analytics/react";
import { DawnScene } from "@/components/DawnScene";
import { InterviewDemo } from "@/components/InterviewDemo";
import { SunMark } from "@/components/Sunrise";

const FEATURES = [
  {
    id: "interview",
    number: "01",
    icon: "record_voice_over",
    eyebrow: "이력서에서 질문으로",
    title: "AI 면접 준비",
    description: "내 이력서와 목표 직무를 바탕으로 실제 면접처럼 질문을 받고, 답변마다 구체적인 피드백을 확인합니다.",
    outcome: "이력서 업로드부터 최종 피드백까지 한 흐름으로 이어져요.",
    points: ["직무별 맞춤 질문", "답변 강점과 개선점", "세션별 성장 기록"],
  },
  {
    id: "quiz",
    number: "02",
    icon: "quiz",
    eyebrow: "부족한 기본기를 채우는",
    title: "CS 퀴즈",
    description: "운영체제, 네트워크, 데이터베이스 등 핵심 주제를 난이도별로 풀며 기술 면접의 빈틈을 찾습니다.",
    outcome: "정답 확인에서 끝나지 않고 취약한 주제를 다음 학습으로 연결해요.",
    points: ["9개 핵심 CS 주제", "객관식·주관식 문제", "주제별 학습 현황"],
  },
  {
    id: "tracker",
    number: "03",
    icon: "work_history",
    eyebrow: "지원부터 면접까지",
    title: "지원 현황 관리",
    description: "지원한 회사와 현재 전형 단계를 한눈에 정리하고, 지금 준비해야 할 다음 일정을 놓치지 않습니다.",
    outcome: "분산된 지원 기록을 모아 오늘 해야 할 준비에 집중할 수 있어요.",
    points: ["전형 단계 한눈에 보기", "회사·직무별 기록", "면접 일정과 준비 연결"],
  },
] as const;

type Feature = (typeof FEATURES)[number];

function InterviewPreview() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-blue-400/12 px-2.5 py-1 text-xs font-medium text-blue-300">기술 심화</span>
        <span className="text-xs text-white/60">질문 2 / 5</span>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
        <p className="text-xs text-white/60">예상 질문</p>
        <p className="mt-2 text-sm font-medium leading-6 text-white/88 sm:text-base">
          트래픽이 급증했을 때 현재 시스템의 병목을 어떻게 찾고 개선하시겠어요?
        </p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
        <p className="text-xs text-white/60">AI 피드백</p>
        <div className="mt-3 flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-emerald-400" aria-hidden="true">check_circle</span>
          <p className="text-xs leading-5 text-white/64">측정 지표와 개선 순서가 명확해요. 실제 장애 경험을 더하면 답변이 단단해집니다.</p>
        </div>
      </div>
    </div>
  );
}

function QuizPreview() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {['운영체제', '네트워크', '데이터베이스'].map((topic) => (
            <span key={topic} className="rounded-md bg-blue-400/10 px-2 py-1 text-xs font-medium text-blue-300">{topic}</span>
          ))}
        </div>
        <span className="text-xs text-white/60">7 / 10</span>
      </div>
      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
        <p className="text-sm font-medium leading-6 text-white/88">TCP와 UDP의 차이로 올바른 설명은?</p>
        <div className="mt-4 space-y-2">
          {["TCP는 비연결형 프로토콜이다", "TCP는 신뢰성 있는 전송을 보장한다", "UDP는 흐름 제어를 지원한다"].map((choice, index) => (
            <div
              key={choice}
              className={index === 1
                ? "flex min-h-11 items-center rounded-lg border border-emerald-400/30 bg-emerald-400/8 px-3 text-xs text-emerald-300"
                : "flex min-h-11 items-center rounded-lg border border-white/8 bg-white/[0.02] px-3 text-xs text-white/60"}
            >
              {String.fromCharCode(65 + index)}. {choice}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TrackerPreview() {
  const entries = [
    { company: "Blue Labs", role: "Backend Engineer", status: "면접", color: "text-amber-300 bg-amber-300/10" },
    { company: "Orbit", role: "Platform Engineer", status: "서류 합격", color: "text-blue-300 bg-blue-300/10" },
    { company: "Daybreak", role: "Software Engineer", status: "지원", color: "text-white/60 bg-white/6" },
  ];

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {[["전체", "8"], ["진행 중", "3"], ["면접", "2"]].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-white/8 bg-white/[0.025] p-3">
            <p className="text-xs text-white/60">{label}</p>
            <p className="mt-1 text-lg font-medium text-white">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
        {entries.map((entry) => (
          <div key={entry.company} className="flex min-h-16 items-center gap-3 border-b border-white/8 px-4 last:border-0">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/7 text-xs font-bold text-white/70">
              {entry.company.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white/82">{entry.company}</p>
              <p className="mt-0.5 truncate text-xs text-white/60">{entry.role}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${entry.color}`}>{entry.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeaturePreview({ feature, reducedMotion }: { feature: Feature; reducedMotion: boolean | null }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b192d]/95 shadow-[0_28px_90px_rgba(0,0,0,0.24)]">
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5">
        <span className="text-xs font-medium text-white/70">{feature.title}</span>
        <span className="text-xs text-white/60">{feature.number} / 03</span>
      </div>
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={feature.id}
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {feature.id === "interview" && <InterviewPreview />}
            {feature.id === "quiz" && <QuizPreview />}
            {feature.id === "tracker" && <TrackerPreview />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function FeatureCopy({ feature }: { feature: Feature }) {
  return (
    <div>
      <div className="flex items-center gap-3 text-blue-300">
        <span className="tabular-nums text-xs">{feature.number}</span>
        <span className="h-px w-8 bg-blue-300/45" />
        <span className="text-xs font-medium">{feature.eyebrow}</span>
      </div>
      <h3 className="mt-5 text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">{feature.title}</h3>
      <p className="mt-5 max-w-lg text-sm leading-7 text-white/60 sm:text-base">{feature.description}</p>
      <p className="mt-4 max-w-lg text-sm font-medium leading-6 text-white/82">{feature.outcome}</p>
      <ul className="mt-7 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
        {feature.points.map((point) => (
          <li key={point} className="flex items-center gap-2 text-sm text-white/60">
            <span className="material-symbols-outlined text-[18px] text-blue-300" aria-hidden="true">check</span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const [closingSeen, setClosingSeen] = useState(false);
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const initial = prefersReducedMotion ? false : { opacity: 0, y: 16 };
  const activeFeature = FEATURES[activeFeatureIndex];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#081426] text-white">
      <DawnScene />

      <header className="relative z-20 border-b border-white/8">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
          <Image src="/logos/bluehour-wordmark-white.png" alt="BlueHour" width={132} height={33} priority />
          <Link
            href="/login"
            onClick={() => track("CTA_Start_Free_Click", { location: "header" })}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/8 px-4 text-sm font-medium text-white transition-colors hover:bg-white/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            무료로 시작하기
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        <section className="mx-auto flex max-w-6xl flex-col items-center px-5 pb-20 pt-14 text-center sm:min-h-[max(calc(100svh-4rem),656px)] sm:px-6 sm:pb-28 sm:pt-20">
          <motion.div
            initial={initial}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex max-w-3xl flex-col items-center"
          >
            <h1 className="text-balance text-[1.625rem] font-bold leading-snug tracking-[-0.02em] text-white sm:text-5xl sm:leading-[1.2]">
              내 이력서에서 나올 면접 질문,{" "}
              <span className="block">먼저 답해보세요</span>
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-white/80 sm:text-lg">
              이력서를 올리면 예상 질문을 만들고, 답변마다 잘한 점과 보완할 점을 알려드립니다.
            </p>
            <Link
              href="/login"
              onClick={() => track("CTA_Start_Free_Click", { location: "hero" })}
              className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081426]"
            >
              무료로 시작하기
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
            </Link>
          </motion.div>

          <motion.div
            initial={initial}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.14, ease: "easeOut" }}
            className="mt-36 w-full max-w-4xl sm:mt-20"
          >
            <InterviewDemo />
          </motion.div>
        </section>

        <section className="border-y border-white/8 bg-[#071326]/36 px-5 sm:px-6" aria-labelledby="features-title">
          <div className="mx-auto max-w-6xl py-18 sm:py-24">
            <div className="max-w-2xl">
              <h2 id="features-title" className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
                질문 연습부터 지원 관리까지
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/60 sm:text-base">
                이력서에서 시작한 준비가 면접 연습과 기본기 학습, 지원 관리까지 자연스럽게 이어집니다.
              </p>
            </div>

            <div className="mt-12 hidden grid-cols-[1.08fr_0.92fr] gap-16 lg:grid">
              <div className="relative">
                <div className="sticky top-24 flex min-h-[calc(100vh-8rem)] items-center">
                  <div className="w-full">
                    <FeaturePreview feature={activeFeature} reducedMotion={prefersReducedMotion} />
                    <div className="mt-5 flex items-center gap-2" aria-hidden="true">
                      {FEATURES.map((feature, index) => (
                        <span
                          key={feature.id}
                          className={index === activeFeatureIndex ? "h-1 w-10 rounded-full bg-blue-300" : "h-1 w-5 rounded-full bg-white/12"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="py-[14vh]">
                {FEATURES.map((feature, index) => (
                  <motion.article
                    key={feature.id}
                    onViewportEnter={() => setActiveFeatureIndex(index)}
                    viewport={{ amount: 0.55 }}
                    className="flex min-h-[72vh] items-center border-b border-white/8 last:border-0"
                  >
                    <FeatureCopy feature={feature} />
                  </motion.article>
                ))}
              </div>
            </div>

            <div className="mt-12 space-y-16 lg:hidden">
              {FEATURES.map((feature, index) => (
                <motion.article
                  key={feature.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.48, delay: index === 0 ? 0 : 0.04, ease: "easeOut" }}
                >
                  <FeatureCopy feature={feature} />
                  <div className="mt-7">
                    <FeaturePreview feature={feature} reducedMotion={prefersReducedMotion} />
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section className="relative px-5 py-24 text-center sm:px-6 sm:py-32">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            onViewportEnter={() => setClosingSeen(true)}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative"
          >
            <div className="mx-auto size-16">
              {closingSeen && <SunMark level={1} delay={0.4} className="size-16 [&_path]:stroke-blue-400" />}
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.02em] sm:text-5xl">오늘의 준비를 시작해 보세요</h2>
            <p className="mt-5 text-sm text-white/60 sm:text-base">복잡한 설정 없이 로그인하고 바로 시작할 수 있어요.</p>
            <Link
              href="/login"
              onClick={() => track("CTA_Start_Free_Click", { location: "footer" })}
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-blue-600 px-6 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081426]"
            >
              무료로 시작하기
            </Link>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/8 px-5 py-7 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Image src="/logos/bluehour-wordmark-white.png" alt="BlueHour" width={96} height={24} className="opacity-50" />
          <p className="text-xs text-white/60">© {new Date().getFullYear()} BlueHour</p>
        </div>
      </footer>
    </div>
  );
}
