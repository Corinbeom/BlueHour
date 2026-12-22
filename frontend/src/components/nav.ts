export type NavItem = {
  href: string;
  label: string;
  shortLabel?: string;
  description?: string;
  icon: string;
};

export const primaryNav: NavItem[] = [
  { href: "/dashboard", label: "오늘", icon: "dashboard" },
  { href: "/coach", label: "AI 코치", icon: "psychology" },
  { href: "/resume-analyzer", label: "면접 준비", icon: "record_voice_over" },
  { href: "/application-tracker", label: "지원 현황", icon: "work_history" },
];
