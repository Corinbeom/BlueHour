import type { CsQuizDifficulty, CsQuizTopic, TopicAccuracy } from "./api/types";

export const TOPICS: { id: CsQuizTopic; label: string; icon: string }[] = [
  { id: "OS", label: "운영체제", icon: "memory" },
  { id: "NETWORK", label: "네트워크", icon: "lan" },
  { id: "DB", label: "데이터베이스", icon: "database" },
  { id: "SPRING", label: "Spring", icon: "eco" },
  { id: "JAVA", label: "Java", icon: "coffee" },
  { id: "DATA_STRUCTURE", label: "자료구조", icon: "account_tree" },
  { id: "ALGORITHM", label: "알고리즘", icon: "functions" },
  { id: "ARCHITECTURE", label: "아키텍처 설계", icon: "architecture" },
  { id: "CLOUD", label: "클라우드 설계", icon: "cloud" },
];

export const DIFFICULTIES: { id: CsQuizDifficulty; label: string; color: string }[] = [
  { id: "LOW", label: "하", color: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
  { id: "MID", label: "중", color: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/30" },
  { id: "HIGH", label: "상", color: "text-red-700 dark:text-red-400 bg-red-500/10 border-red-500/30" },
];

export const TOPIC_LABEL: Record<string, string> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t.label])
);

export const DIFFICULTY_META: Record<string, { label: string; color: string }> = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.id, { label: d.label, color: d.color }])
);

/** 몇 번 안 푼 토픽의 정답률은 우연에 가까워 추천에 쓰지 않는다. */
const MIN_ATTEMPTS = 3;

/** 다시 풀면 좋은 토픽: 충분히 푼 토픽 중 정답률이 가장 낮은 것 */
export function findWeakestTopic(accuracies: TopicAccuracy[]): TopicAccuracy | null {
  const candidates = accuracies.filter((t) => t.totalAttempts >= MIN_ATTEMPTS && t.accuracy < 1);
  return candidates.reduce<TopicAccuracy | null>(
    (weakest, t) => (!weakest || t.accuracy < weakest.accuracy ? t : weakest),
    null
  );
}

/** 세션 목록에서 구분되도록 토픽으로 이름을 짓는다. */
export function quizTitle(topics: CsQuizTopic[]): string {
  const names = topics.slice(0, 2).map((t) => TOPIC_LABEL[t] ?? t).join(" · ");
  return topics.length > 2 ? `${names} 외 ${topics.length - 2}개` : names;
}
