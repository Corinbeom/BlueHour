"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { track } from "@vercel/analytics/react";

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

const STARS = [
  { top: "9%", left: "12%", size: 2 },
  { top: "17%", left: "78%", size: 2 },
  { top: "7%", left: "91%", size: 1 },
  { top: "36%", left: "6%", size: 1 },
  { top: "52%", left: "88%", size: 2 },
  { top: "72%", left: "17%", size: 1 },
];

function OverviewPreview() {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d1b30]/95 shadow-[0_28px_90px_rgba(0,0,0,0.22)]">
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-3">
        <span className="text-xs font-semibold text-white/70">오늘의 다음 행동</span>
        <span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-[11px] font-medium text-blue-300">면접 준비</span>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-[1.35fr_0.65fr] sm:p-6">
        <div className="rounded-xl border border-white/10 bg-white/[0.035] p-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-blue-500/15 text-blue-300">
            <span className="material-symbols-outlined text-xl" aria-hidden="true">play_circle</span>
          </div>
          <p className="mt-5 text-lg font-semibold text-white">이력서 기반 면접 준비를 시작하세요</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-white/50">
            이력서를 분석해 예상 질문을 만들고, 답변 피드백을 한 흐름에서 이어갑니다.
          </p>
          <div className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-blue-500 px-4 text-sm font-semibold text-white">
            면접 준비 시작하기
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-1">
          {[["총 지원", "8"], ["면접 진행", "2"], ["면접 세션", "4"]].map(([label, value], index) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + index * 0.08 }}
              className="rounded-xl border border-white/10 bg-white/[0.035] p-4"
            >
              <p className="text-[11px] text-white/45">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InterviewPreview() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-blue-400/12 px-2.5 py-1 text-[11px] font-semibold text-blue-300">기술 심화</span>
        <span className="text-xs text-white/38">질문 2 / 5</span>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
        <p className="text-xs text-white/42">예상 질문</p>
        <p className="mt-2 text-sm font-medium leading-6 text-white/88 sm:text-base">
          트래픽이 급증했을 때 현재 시스템의 병목을 어떻게 찾고 개선하시겠어요?
        </p>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
        <p className="text-xs text-white/42">AI 피드백</p>
        <div className="mt-3 flex items-start gap-2.5">
          <span className="material-symbols-outlined text-lg text-emerald-400" aria-hidden="true">check_circle</span>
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
          {['OS', 'NETWORK', 'DB'].map((topic) => (
            <span key={topic} className="rounded-md bg-blue-400/10 px-2 py-1 text-[10px] font-semibold text-blue-300">{topic}</span>
          ))}
        </div>
        <span className="text-xs text-white/38">7 / 10</span>
      </div>
      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.035] p-4 sm:p-5">
        <p className="text-sm font-medium leading-6 text-white/88">TCP와 UDP의 차이로 올바른 설명은?</p>
        <div className="mt-4 space-y-2">
          {["TCP는 비연결형 프로토콜이다", "TCP는 신뢰성 있는 전송을 보장한다", "UDP는 흐름 제어를 지원한다"].map((choice, index) => (
            <div
              key={choice}
              className={index === 1
                ? "flex min-h-11 items-center rounded-lg border border-emerald-400/30 bg-emerald-400/8 px-3 text-xs text-emerald-300"
                : "flex min-h-11 items-center rounded-lg border border-white/8 bg-white/[0.02] px-3 text-xs text-white/52"}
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
    { company: "Blue Labs", role: "Backend Engineer", status: "면접 진행", color: "text-amber-300 bg-amber-300/10" },
    { company: "Orbit", role: "Platform Engineer", status: "서류 통과", color: "text-blue-300 bg-blue-300/10" },
    { company: "Daybreak", role: "Software Engineer", status: "지원 완료", color: "text-white/58 bg-white/6" },
  ];

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {[["전체", "8"], ["진행 중", "3"], ["면접", "2"]].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-white/8 bg-white/[0.025] p-3">
            <p className="text-[10px] text-white/38">{label}</p>
            <p className="mt-1 text-lg font-semibold text-white">{value}</p>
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
              <p className="truncate text-sm font-semibold text-white/82">{entry.company}</p>
              <p className="mt-0.5 truncate text-[11px] text-white/38">{entry.role}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${entry.color}`}>{entry.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeaturePreview({ feature, reducedMotion }: { feature: Feature; reducedMotion: boolean | null }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b192d]/95 shadow-[0_28px_90px_rgba(0,0,0,0.24)]">
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-blue-400" />
          <span className="text-xs font-semibold text-white/62">Bluehour workspace</span>
        </div>
        <span className="text-[11px] text-white/30">{feature.number} / 03</span>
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
        <span className="font-mono text-xs">{feature.number}</span>
        <span className="h-px w-8 bg-blue-300/45" />
        <span className="text-xs font-semibold">{feature.eyebrow}</span>
      </div>
      <h3 className="mt-5 text-3xl font-bold tracking-[-0.035em] text-white sm:text-4xl">{feature.title}</h3>
      <p className="mt-5 max-w-lg text-sm leading-7 text-white/58 sm:text-base">{feature.description}</p>
      <p className="mt-4 max-w-lg text-sm font-medium leading-6 text-white/82">{feature.outcome}</p>
      <ul className="mt-7 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
        {feature.points.map((point) => (
          <li key={point} className="flex items-center gap-2 text-sm text-white/58">
            <span className="material-symbols-outlined text-base text-blue-300" aria-hidden="true">check</span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const initial = prefersReducedMotion ? false : { opacity: 0, y: 16 };
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(heroProgress, [0, 1], [0, -48]);
  const heroOpacity = useTransform(heroProgress, [0, 0.78, 1], [1, 0.7, 0.18]);
  const previewScale = useTransform(heroProgress, [0, 0.7, 1], [0.97, 1, 0.985]);
  const activeFeature = FEATURES[activeFeatureIndex];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#081426] text-white">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[760px] bg-[radial-gradient(circle_at_50%_12%,rgba(82,143,228,0.2),transparent_56%)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 opacity-35" aria-hidden="true">
        {STARS.map((star, index) => (
          <span
            key={index}
            className="absolute rounded-full bg-white/45"
            style={{ top: star.top, left: star.left, width: star.size, height: star.size }}
          />
        ))}
      </div>

      <header className="relative z-20 border-b border-white/8 bg-[#081426]/55 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
          <Image src="/logos/bluehour-wordmark-white.png" alt="Bluehour" width={132} height={33} priority />
          <Link
            href="/login"
            onClick={() => track("CTA_Start_Free_Click", { location: "header" })}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/8 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            무료로 시작하기
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        <section ref={heroRef} className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col items-center justify-center px-5 pb-16 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24">
          <motion.div
            initial={initial}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={prefersReducedMotion ? undefined : { y: heroY, opacity: heroOpacity }}
            className="flex max-w-3xl flex-col items-center"
          >
            <p className="text-sm font-semibold text-blue-300">이력서에서 시작하는 면접 준비</p>
            <h1 className="mt-5 text-balance text-4xl font-bold tracking-[-0.04em] text-white sm:text-6xl sm:leading-[1.08]">
              다음 면접을 위한 준비를 한곳에서
            </h1>
            <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-white/58 sm:text-lg">
              맞춤 면접 연습부터 CS 학습, 지원 현황까지. 지금 필요한 다음 행동에 집중하세요.
            </p>
            <Link
              href="/login"
              onClick={() => track("CTA_Start_Free_Click", { location: "hero" })}
              className="mt-9 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081426]"
            >
              무료로 시작하기
              <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</span>
            </Link>
          </motion.div>

          <motion.div
            initial={initial}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.14, ease: "easeOut" }}
            style={prefersReducedMotion ? undefined : { scale: previewScale }}
            className="mt-14 w-full max-w-4xl sm:mt-18"
          >
            <OverviewPreview />
          </motion.div>
        </section>

        <section className="border-y border-white/8 bg-[#071326]/36 px-5 sm:px-6" aria-labelledby="features-title">
          <div className="mx-auto max-w-6xl py-18 sm:py-24">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-300">하나의 준비 흐름</p>
              <h2 id="features-title" className="mt-3 text-3xl font-bold tracking-[-0.035em] sm:text-4xl">
                스크롤하며 확인하는 BlueHour
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/52 sm:text-base">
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
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_70%,rgba(101,163,236,0.1),transparent_42%)]" aria-hidden="true" />
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative"
          >
            <p className="text-sm font-semibold text-blue-200">BEFORE YOUR SUNRISE</p>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.035em] sm:text-5xl">오늘의 준비를 시작해 보세요</h2>
            <p className="mt-5 text-sm text-white/58 sm:text-base">복잡한 설정 없이 로그인하고 바로 시작할 수 있어요.</p>
            <Link
              href="/login"
              onClick={() => track("CTA_Start_Free_Click", { location: "footer" })}
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-blue-500 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081426]"
            >
              무료로 시작하기
            </Link>
          </motion.div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/8 px-5 py-7 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Image src="/logos/bluehour-wordmark-white.png" alt="Bluehour" width={96} height={24} className="opacity-50" />
          <p className="text-xs text-white/32">© {new Date().getFullYear()} Bluehour</p>
        </div>
      </footer>
    </div>
  );
}
