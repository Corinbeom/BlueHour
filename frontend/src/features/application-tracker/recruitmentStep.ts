import type { RecruitmentStep } from "./api/types";

/** 전형 단계의 이름과 색. 화면마다 다르게 쓰지 않도록 여기서만 정한다. */
export const RECRUITMENT_STEPS: { value: RecruitmentStep; label: string; color: string }[] = [
  { value: "READY", label: "준비", color: "var(--muted-foreground)" },
  { value: "APPLIED", label: "지원", color: "var(--foreground)" },
  { value: "DOC_PASSED", label: "서류 합격", color: "var(--primary)" },
  { value: "TEST_PHASE", label: "테스트", color: "var(--primary)" },
  { value: "INTERVIEWING", label: "면접", color: "var(--chart-3)" },
  { value: "OFFERED", label: "최종 합격", color: "var(--teal)" },
  { value: "REJECTED", label: "불합격", color: "var(--destructive)" },
];

export function stepLabel(step: RecruitmentStep) {
  return RECRUITMENT_STEPS.find((s) => s.value === step)?.label ?? step;
}

export function stepColor(step: RecruitmentStep) {
  return RECRUITMENT_STEPS.find((s) => s.value === step)?.color ?? "var(--muted-foreground)";
}
