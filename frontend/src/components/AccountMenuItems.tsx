"use client";

import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

/** 사이드바(데스크톱)와 헤더(모바일) 계정 메뉴가 함께 쓰는 항목 */
export function AccountMenuItems() {
  const { logout } = useAuth();

  return (
    <>
      <DropdownMenuItem
        onClick={() => (window.location.href = "/profile")}
        className="flex min-h-11 items-center gap-2 md:min-h-0"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">person</span>
        프로필 관리
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => (window.location.href = "/assistant")}
        className="flex min-h-11 items-center gap-2 md:min-h-0"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">support_agent</span>
        AI 비서
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={logout}
        className="min-h-11 text-destructive focus:text-destructive md:min-h-0"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
        로그아웃
      </DropdownMenuItem>
    </>
  );
}
