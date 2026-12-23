import type { ResumeSession } from "./api/types";

/** 질문이 준비됐고 아직 답하지 않은 질문이 남은 가장 최근 세션 */
export function findSessionInProgress(sessions: ResumeSession[]): ResumeSession | undefined {
  return sessions.find(
    (session) =>
      session.status === "QUESTIONS_READY" &&
      session.answeredQuestionCount < session.totalQuestionCount
  );
}
