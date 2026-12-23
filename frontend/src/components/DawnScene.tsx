"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** 랜딩 배경: 창 하나가 먼저 켜지고 하늘이 밝아지며, 스크롤하면 해가 마저 떠오른다 */
const GROUND = "#081426";
const FAR = "#1d4170";
const NEAR = "#0d2140";

// [x, 너비, 높이]
const FAR_BUILDINGS = [
  [20, 70, 120], [150, 54, 150], [214, 54, 150], [330, 80, 104], [470, 50, 140], [530, 50, 140],
  [660, 90, 112], [800, 52, 156], [862, 52, 156], [990, 76, 116], [1300, 56, 146], [1364, 56, 146],
] as const;
const NEAR_BUILDINGS = [
  [-10, 104, 178], [106, 92, 214], [212, 118, 150], [350, 96, 92], [470, 130, 116], [630, 104, 84],
  [760, 124, 108], [908, 96, 88], [1026, 88, 126], [1130, 72, 92], [1266, 92, 196], [1368, 90, 164],
] as const;

const STARS = [
  [170, 120, 1.5], [420, 60, 1], [1010, 70, 1.5], [1270, 160, 1], [1360, 50, 1.5], [80, 260, 1],
] as const;

// 모바일은 장면의 왼쪽만 보여서 해도 그 안에서 뜬다
const SUNS = [
  { cx: 430, cy: 298, className: "sm:hidden" },
  { cx: 1216, cy: 258, className: "max-sm:hidden" },
];

const WIDTH = 1440;
const HEIGHT = 420;

// 건물 번호 → { "행-열": 켜지는 시각(초) }. 1번 건물의 창이 가장 먼저 켜진다.
const LIT_WINDOWS: Record<number, Record<string, number>> = {
  0: { "2-1": 4.4, "5-3": 6.2 },
  1: { "3-2": 0.7, "1-0": 5.2, "7-1": 3.6 },
  2: { "2-3": 3.1 },
  4: { "1-4": 4.0 },
  6: { "2-1": 5.6 },
  8: { "3-2": 4.8 },
  9: { "1-1": 3.4 },
  10: { "4-0": 2.7, "1-2": 5.0, "6-3": 5.9 },
  11: { "3-1": 3.9 },
};

function Windows({ x, width, height, lit }: { x: number; width: number; height: number; lit?: Record<string, number> }) {
  const columns = Math.floor((width - 16) / 18);
  const inset = (width - columns * 18 + 10) / 2;
  const rows = Math.floor((height - 24) / 20);

  return Array.from({ length: rows * columns }, (_, i) => {
    const row = Math.floor(i / columns);
    const column = i % columns;
    const cell = { x: x + inset + column * 18, y: HEIGHT - height + 16 + row * 20, width: 8, height: 10 };
    const delay = lit?.[`${row}-${column}`];
    return (
      <g key={i}>
        <rect {...cell} fill="#16305a" />
        {delay !== undefined && (
          <rect {...cell} fill="#f3c76b" className="dawn-window" style={{ animationDelay: `${delay}s` }} />
        )}
      </g>
    );
  });
}

export function DawnScene() {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const sunY = useTransform(scrollY, [0, 520], [0, -88]);
  const morning = useTransform(scrollY, [40, 560], [0, 1]);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-[600px] overflow-hidden sm:h-svh sm:min-h-[720px]"
      style={{ background: "linear-gradient(180deg, #060e1c 0%, #0a1a33 55%, #14305a 90%)" }}
      aria-hidden="true"
    >
      <div
        className="dawn-sky absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #081426 0%, #0b1d38 34%, #143460 60%, #2f629b 78%, #86a5bd 90%, #dcbf92 97%)",
        }}
      />
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: reducedMotion ? 0 : morning,
          background:
            "linear-gradient(180deg, #0b1d38 0%, #1d4a80 36%, #5b8fbd 60%, #e6c48f 76%, #f2b873 90%)",
        }}
      />
      <svg
        className="absolute inset-x-0 top-0 h-[420px] w-full opacity-50"
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMin slice"
      >
        {STARS.map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} fill="#fff" />)}
      </svg>
      <svg
        className="absolute -left-5 bottom-0 h-[340px] w-[1166px] max-w-none sm:left-0 sm:h-[420px] sm:w-full"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="dawn-near" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor={NEAR} />
            <stop offset="1" stopColor={GROUND} />
          </linearGradient>
          <radialGradient id="dawn-light">
            <stop offset="0" stopColor="#f0c987" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f0c987" stopOpacity="0" />
          </radialGradient>
        </defs>
        {SUNS.map(({ cx, cy, className }) => (
          <g key={cx} className={className}>
            <ellipse cx={cx} cy={cy + 22} rx="420" ry="150" fill="url(#dawn-light)" className="dawn-sky" />
            <motion.g style={{ y: reducedMotion ? 0 : sunY }}>
              <circle cx={cx} cy={cy} r="28" fill="#e9b65c" className="dawn-sun" />
            </motion.g>
          </g>
        ))}
        <path
          d="M0 420V276C90 236 150 226 250 262S430 300 540 268 720 226 830 262 1000 300 1090 280 1290 236 1440 268V420Z"
          fill="#2b558a"
        />
        {FAR_BUILDINGS.map(([x, width, height]) => (
          <rect key={x} x={x} y={HEIGHT - height} width={width} height={height} fill={FAR} />
        ))}
        {NEAR_BUILDINGS.map(([x, width, height], index) => (
          <g key={x}>
            <rect x={x + width * 0.3} y={HEIGHT - height - 10} width={width * 0.28} height="12" fill={NEAR} />
            <rect x={x} y={HEIGHT - height} width={width} height={height} fill="url(#dawn-near)" />
            <Windows x={x} width={width} height={height} lit={LIT_WINDOWS[index]} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-[#081426]" />
    </div>
  );
}
